# Overworld — a Pokémon-style engine, reimagined

A polished, heavily-animated single-page reimagining of a 2013 vanilla-JavaScript
Pokémon-style overworld game. Walk a trainer across a tile-mapped world with real
collision, sprinting, and **27 swappable sprites** — rebuilt on **React 18**, a
**canvas engine**, and **GSAP 3**, then wrapped in a portfolio-grade interface.

> Built by **[Gerardo Colegio](https://gerardocolegio.dev)** ·
> [github.com/BenjiCollege](https://github.com/BenjiCollege)

---

## The redesign story

The original game — by Loic Sharma — is a charming little tile engine that ran on
the **Prototype.js** framework. It worked by rewriting `innerHTML` on every frame:
each tile and the player were separate DOM nodes re-rendered in a `setInterval`
loop. Its own README admitted the tile system was "really buggy," there was no
event handling, and the character changer was a bare `<input>` floating at
`top: 300px`.

The goal of this redesign was simple: **keep what made it fun, lose everything
that made it fragile.**

What stayed:

- Walking a tiled overworld with the original `home` map.
- Collision against solid tiles (you can't walk through the house).
- Hold-to-run.
- The signature **character changer** — all 27 trainer sprites.

What changed:

- The DOM-mutation render loop became a single **`<canvas>`** drawn from a
  delta-timed `requestAnimationFrame` loop, with a **camera that follows the
  player** (classic Pokémon scrolling) instead of a fixed screen.
- Prototype.js is gone; the sprite-sheet math was ported verbatim into a small
  `GameEngine` class.
- State lives in a predictable **`useReducer`**; the canvas reports gameplay
  events back into it so the UI can react in real time.
- A second **"Learn more"** tab tells this story, with reveal-on-scroll, a real
  code snippet, and a feature grid.
- Everything is wrapped in an animated backdrop, a trailing cursor glow, magnetic
  controls, and a dramatic **morph-flash** when you change trainers.

The untouched original is preserved under [`/legacy`](./legacy) so the
before/after is part of the repo.

---

## Stack

| Layer        | Choice                                                          |
| ------------ | -------------------------------------------------------------- |
| Framework    | React 18 + Vite                                                |
| Styling      | Hand-written CSS with custom-property design tokens — no UI kit |
| Animation    | GSAP 3 (+ ScrollTrigger for the Learn more tab)                |
| State        | `useReducer` with explicit, predictable transitions            |
| Rendering    | Canvas 2D, sprite-sheet blitting, camera-follow                |

---

## Run it

```bash
npm install
npm run dev      # start the Vite dev server
npm run build    # production build to dist/
npm run preview  # preview the production build
```

The build sets Vite `base: './'`, so `dist/` works equally well from a domain
root or a subpath (e.g. GitHub Pages).

### Controls

| Action          | Keys                          |
| --------------- | ----------------------------- |
| Move            | Arrow keys **or** `W A S D`   |
| Run             | Hold `Shift`                  |
| Change trainer  | `‹` / `›` or **Surprise morph** |

On touch devices an on-screen D-pad appears.

---

## Project structure

```
.
├── index.html                 # title, meta, Open Graph, fonts
├── vite.config.js             # base: './'
├── legacy/                    # the original 2013 game, untouched
│   ├── game.html
│   ├── game.js
│   ├── game/classes/…         # Prototype.js classes
│   └── assets/…
└── src/
    ├── main.jsx               # React entry
    ├── App.jsx                # shell: backdrop, cursor, tabs, views
    ├── styles.css             # design tokens + all styling
    ├── state/
    │   └── gameReducer.js     # the single source of truth
    ├── data/
    │   └── homeMap.js         # the tile map, ported from the original
    ├── game/
    │   ├── engine.js          # GameEngine: update + render + collision
    │   └── loadSprites.js     # async sprite-sheet loader
    ├── hooks/
    │   ├── useGameEngine.js   # mounts the canvas + rAF loop + input
    │   ├── useMagnetic.js     # magnetic hover
    │   └── useReducedMotion.js
    ├── components/
    │   ├── Backdrop.jsx        # drifting orbs + grid
    │   ├── CursorGlow.jsx      # trailing cursor glow
    │   ├── TopBar.jsx          # wordmark + portfolio/GitHub links
    │   ├── Tabs.jsx            # springy sliding indicator
    │   ├── PlayView.jsx        # the game stage + controls
    │   ├── AbilitiesPanel.jsx  # live cards driven by the reducer
    │   ├── LearnMore.jsx       # the redesign story
    │   ├── Footer.jsx
    │   └── icons.jsx
    └── assets/sprites/        # characters.png, tiles.png
```

---

## How the animation is wired

Every tween is created inside a **`gsap.context()`** within a `useEffect`, scoped
to its component's root ref, and torn down with `ctx.revert()` on unmount — so
nothing leaks between mounts or tab switches.

- **Backdrop** — three gradient orbs drift on infinite `sine.inOut` yoyos; the
  grid pans slowly.
- **Cursor glow** — a screen-blended radial follows the pointer via
  `gsap.quickTo` and scales up over interactive elements.
- **Magnetic controls** — `useMagnetic` pulls an element toward the cursor and
  springs it back with `elastic.out`.
- **Tabs** — the indicator slides between tabs on an `elastic.out` ease.
- **Entrances** — the stage and ability cards stagger in on mount.
- **Morph flash** — changing trainers runs a GSAP timeline that blooms a radial
  gradient out from the sprite on the canvas, then settles. This is the
  signature moment.

### Real-time UI from the engine

The canvas loop never touches React state directly. Instead, the `GameEngine`
emits semantic events on state transitions:

```js
onEvent({ type: 'collide', value: 'up', source: 'solid-tile' })
```

These dispatch into the reducer, which bumps a `tick` and records the last
action. The **live-abilities panel** watches `tick` and lights up / pulses the
matching card — so the "Collision" card flashes exactly when you bump the house,
and "Sprint" pulses the moment you hold `Shift`.

### Accessibility

The whole experience respects **`prefers-reduced-motion`**: orbs and the cursor
glow are removed, reveals resolve instantly, and the morph flash is skipped. The
canvas is focusable with an `application` role and descriptive label, the tabs
are a proper ARIA `tablist` with arrow-key navigation, and every control is
labelled.

---

## Credits

- **Redesign, engine rewrite & interface:** [Gerardo Colegio](https://gerardocolegio.dev)
- **Original game:** Loic Sharma (preserved under [`/legacy`](./legacy))

Licensed under the [MIT License](./LICENSE).
