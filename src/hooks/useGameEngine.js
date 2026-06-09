import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { GameEngine, TOTAL_CHARACTERS } from '../game/engine.js'
import { loadSprites } from '../game/loadSprites.js'

// Fixed internal resolution (15 x 11 tiles at 3x). The canvas element is
// scaled responsively in CSS with pixelated rendering for crisp sprites.
const CANVAS_W = 720
const CANVAS_H = 528
const SCALE = 3

// Maps physical keys to gameplay intents. Arrow keys and WASD both work.
const KEY_INTENT = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'run', ShiftRight: 'run',
}

export function useGameEngine({ dispatch, reducedMotion }) {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const keysRef = useRef(new Set())
  const [ready, setReady] = useState(false)

  // Keep the latest dispatch/reducedMotion accessible from the engine without
  // re-creating the loop.
  const dispatchRef = useRef(dispatch)
  dispatchRef.current = dispatch
  const reducedRef = useRef(reducedMotion)
  reducedRef.current = reducedMotion

  useEffect(() => {
    let raf = 0
    let last = 0
    let disposed = false
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = CANVAS_W
    canvas.height = CANVAS_H

    loadSprites().then((sprites) => {
      if (disposed) return
      const engine = new GameEngine({
        canvas,
        sprites,
        keys: keysRef.current,
        reducedMotion: reducedRef.current,
        onEvent: (event) => dispatchRef.current({ type: 'ENGINE_EVENT', event }),
      })
      engine.scale = SCALE
      engineRef.current = engine
      setReady(true)

      const frame = (t) => {
        if (disposed) return
        engine.reducedMotion = reducedRef.current
        const dt = last ? Math.min((t - last) / 1000, 0.05) : 0
        last = t
        engine.update(dt)
        engine.render()
        raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
    })

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      engineRef.current = null
    }
  }, [])

  // Global keyboard handling for movement. We only intercept gameplay keys so
  // tabbing and shortcuts elsewhere still work.
  useEffect(() => {
    const onDown = (e) => {
      const intent = KEY_INTENT[e.code]
      if (!intent) return
      // Don't hijack keys while typing in a field.
      const el = document.activeElement
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault()
      }
      keysRef.current.add(intent)
    }
    const onUp = (e) => {
      const intent = KEY_INTENT[e.code]
      if (intent) keysRef.current.delete(intent)
    }
    const onBlur = () => keysRef.current.clear()
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  // Press a directional intent from an on-screen control (mobile D-pad).
  const setIntent = useCallback((intent, active) => {
    if (active) keysRef.current.add(intent)
    else keysRef.current.delete(intent)
  }, [])

  // The signature moment: morph to a new trainer with a dramatic radial flash.
  const morph = useCallback((index, source = 'ui') => {
    const engine = engineRef.current
    const target = ((index % TOTAL_CHARACTERS) + TOTAL_CHARACTERS) % TOTAL_CHARACTERS
    dispatch({ type: 'SET_CHARACTER', index: target, source })
    if (!engine) return
    engine.setCharacter(target)
    if (reducedRef.current) return
    // Bloom out, then settle.
    const flash = { v: 0 }
    gsap.timeline()
      .to(flash, { v: 1, duration: 0.18, ease: 'power2.out', onUpdate: () => engine.setMorphFlash(flash.v) })
      .to(flash, { v: 0, duration: 0.55, ease: 'power2.in', onUpdate: () => engine.setMorphFlash(flash.v) })
  }, [dispatch])

  return { canvasRef, ready, morph, setIntent, CANVAS_W, CANVAS_H }
}
