import { map, MAP_ROWS, MAP_COLS } from '../data/homeMap.js'

// ---------------------------------------------------------------------------
// Sprite-sheet geometry, ported from the original game/classes/player.js and
// tile.js. The character sheet packs 27 trainers (3 across x 9 down); each
// trainer is a 4-direction x 3-step grid. The tile sheet uses a 17px pitch
// with 16px tiles.
// ---------------------------------------------------------------------------
export const TILE = 16 // logical pixels per tile

const CHAR_BLOCK_W = 360 / 3 // 120 — width of one trainer block on the sheet
const CHAR_BLOCK_H = 810 / 9 // 90  — height of one trainer block
const FRAME_W = 349 / 12 // ~29.08 — one animation frame (4 cols of facing)
const FRAME_H = 798 / 27 // ~29.56 — one animation frame (3 rows of step)
const SPRITE_W = 18 // visible crop of the trainer
const SPRITE_H = 22

const TILE_PITCH = 17 // sheet spacing between tiles
const TILE_SRC = 16 // visible tile size on the sheet

export const TOTAL_CHARACTERS = 27

// Facing -> sprite column. Matches the original direction base values:
// down = 0, left = 1, up = 2, right = 3.
export const FACING = { down: 0, left: 1, up: 2, right: 3 }
const FACING_NAME = ['down', 'left', 'up', 'right']

// A natural walk cadence cycling through the three step rows.
const STEP_CYCLE = [0, 1, 2, 1]

const WALK_SPEED = 62 // logical px / second
const RUN_SPEED = 118

// Build the set of solid tile rectangles once (world-space AABBs).
function buildSolids() {
  const solids = []
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      if (map[y][x] && map[y][x].s) {
        solids.push({ x: x * TILE, y: y * TILE, w: TILE, h: TILE })
      }
    }
  }
  return solids
}

// Axis-aligned bounding-box overlap, mirroring the original Item.hit().
function overlaps(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  )
}

export class GameEngine {
  constructor({ canvas, sprites, keys, onEvent, reducedMotion }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.ctx.imageSmoothingEnabled = false
    this.sprites = sprites // { characters, tiles }
    this.keys = keys // ref to a Set of active intents
    this.onEvent = onEvent || (() => {})
    this.reducedMotion = reducedMotion

    // Player world state.
    this.character = 0
    this.facing = FACING.down
    this.x = 9 * TILE
    this.y = 9 * TILE
    this.stepDistance = 0 // accumulates to advance the walk cycle
    this.moving = false

    // Transition trackers so we only emit React events on real changes.
    this._wasMoving = false
    this._wasRunning = false
    this._wasColliding = false
    this._lastFacing = this.facing
    this.tilesWalked = 0
    this._morphFlash = 0 // 0..1 radial flash, driven by GSAP on morph

    // Pixel scale: computed from the canvas backing size each frame.
    this.scale = 3

    // Pre-render the static tile map to an offscreen buffer (drawn once).
    this._buildMapBuffer()
  }

  _buildMapBuffer() {
    const buf = document.createElement('canvas')
    buf.width = MAP_COLS * TILE
    buf.height = MAP_ROWS * TILE
    const bctx = buf.getContext('2d')
    bctx.imageSmoothingEnabled = false
    const sheet = this.sprites.tiles
    for (let y = 0; y < MAP_ROWS; y++) {
      for (let x = 0; x < MAP_COLS; x++) {
        const t = map[y][x]
        if (!t) continue
        const l = t.l || 0
        const top = t.t || 0
        // +1 skips the 1px grid gutter at the top-left of each sheet cell.
        bctx.drawImage(
          sheet,
          l * TILE_PITCH + 1, top * TILE_PITCH + 1, TILE_SRC, TILE_SRC,
          x * TILE, y * TILE, TILE, TILE,
        )
      }
    }
    this.mapBuffer = buf
  }

  setCharacter(index) {
    const n = ((index % TOTAL_CHARACTERS) + TOTAL_CHARACTERS) % TOTAL_CHARACTERS
    this.character = n
  }

  setMorphFlash(v) {
    this._morphFlash = v
  }

  // Advance simulation by dt seconds.
  update(dt) {
    const keys = this.keys
    const running = keys.has('run')
    const speed = (running ? RUN_SPEED : WALK_SPEED) * dt

    let dx = 0
    let dy = 0
    let facing = this.facing
    if (keys.has('up')) { dy = -1; facing = FACING.up }
    else if (keys.has('down')) { dy = 1; facing = FACING.down }
    else if (keys.has('left')) { dx = -1; facing = FACING.left }
    else if (keys.has('right')) { dx = 1; facing = FACING.right }

    const moving = dx !== 0 || dy !== 0
    this.moving = moving
    this.facing = facing

    let collided = false
    if (moving) {
      const next = {
        x: this.x + dx * speed,
        y: this.y + dy * speed,
        w: SPRITE_W,
        h: SPRITE_H,
      }
      // Collision: keep the axis move only if it doesn't hit a solid tile
      // or leave the map. Mirrors Player.moveX guarding against solids.
      const blocked = this.solids.some((s) => overlaps(next, s))
      const outOfBounds =
        next.x < 0 ||
        next.y < 0 ||
        next.x + SPRITE_W > MAP_COLS * TILE ||
        next.y + SPRITE_H > MAP_ROWS * TILE
      if (blocked || outOfBounds) {
        collided = true
      } else {
        this.x = next.x
        this.y = next.y
        this.stepDistance += speed
        this.tilesWalked += speed / TILE
      }
    }

    this._emitEvents({ moving, running, facing, collided })
  }

  _emitEvents({ moving, running, facing, collided }) {
    if (facing !== this._lastFacing) {
      this._lastFacing = facing
      this.onEvent({ type: 'turn', value: FACING_NAME[facing], source: 'keyboard' })
    }
    if (moving && !this._wasMoving) {
      this.onEvent({ type: 'move', value: FACING_NAME[facing], source: 'keyboard' })
    }
    if (moving && running && !this._wasRunning) {
      this.onEvent({ type: 'run', value: 'on', source: 'shift' })
    }
    if (this._wasRunning && !(moving && running)) {
      // running stopped — silent, no event needed
    }
    // Edge-triggered: only fire when a fresh bump begins, so the reducer
    // isn't spammed every frame the player holds into a wall.
    if (collided && !this._wasColliding) {
      this.onEvent({ type: 'collide', value: FACING_NAME[facing], source: 'solid-tile' })
    }
    this._wasColliding = collided
    this._wasMoving = moving
    this._wasRunning = moving && running
  }

  // Current sprite source rectangle on the character sheet.
  _spriteSource() {
    const stepRow = this.moving
      ? STEP_CYCLE[Math.floor(this.stepDistance / 7) % STEP_CYCLE.length]
      : 0
    const col = this.character % 3
    const row = Math.floor(this.character / 3)
    const sx = col * CHAR_BLOCK_W + this.facing * FRAME_W
    const sy = row * CHAR_BLOCK_H + stepRow * FRAME_H
    return { sx, sy }
  }

  render() {
    const ctx = this.ctx
    const cw = this.canvas.width
    const ch = this.canvas.height
    // Logical viewport derived from the chosen pixel scale.
    const scale = this.scale
    const vpW = cw / scale
    const vpH = ch / scale
    const mapW = MAP_COLS * TILE
    const mapH = MAP_ROWS * TILE

    // Camera centers on the player, clamped to map bounds.
    let camX = this.x + SPRITE_W / 2 - vpW / 2
    let camY = this.y + SPRITE_H / 2 - vpH / 2
    camX = Math.max(0, Math.min(camX, Math.max(0, mapW - vpW)))
    camY = Math.max(0, Math.min(camY, Math.max(0, mapH - vpH)))

    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, cw, ch)

    ctx.save()
    ctx.scale(scale, scale)
    ctx.translate(-camX, -camY)

    // Static tiles.
    ctx.drawImage(this.mapBuffer, 0, 0)

    // Soft shadow under the trainer.
    ctx.fillStyle = 'rgba(0,0,0,0.22)'
    ctx.beginPath()
    ctx.ellipse(this.x + SPRITE_W / 2, this.y + SPRITE_H - 1, 7, 3, 0, 0, Math.PI * 2)
    ctx.fill()

    // Trainer sprite.
    const { sx, sy } = this._spriteSource()
    ctx.drawImage(
      this.sprites.characters,
      sx, sy, SPRITE_W, SPRITE_H,
      this.x, this.y, SPRITE_W, SPRITE_H,
    )

    ctx.restore()

    // Morph flash — a radial bloom centered on the trainer (skipped when
    // reduced motion is requested).
    if (this._morphFlash > 0 && !this.reducedMotion) {
      const px = (this.x + SPRITE_W / 2 - camX) * scale
      const py = (this.y + SPRITE_H / 2 - camY) * scale
      const r = this._morphFlash * Math.max(cw, ch) * 0.7
      const g = ctx.createRadialGradient(px, py, 0, px, py, Math.max(1, r))
      const a = this._morphFlash
      g.addColorStop(0, `rgba(45,212,191,${0.55 * a})`)
      g.addColorStop(0.5, `rgba(251,191,36,${0.25 * a})`)
      g.addColorStop(1, 'rgba(45,212,191,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, cw, ch)
    }
  }
}

GameEngine.prototype.solids = buildSolids()
