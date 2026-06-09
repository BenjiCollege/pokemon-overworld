import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Footer from './Footer.jsx'
import {
  IconReact, IconSpark, IconKeyboard, IconAccessibility, IconLayers, IconGamepad,
} from './icons.jsx'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  { n: '01', t: 'Port the engine', d: 'The original blitted sprites by mutating innerHTML every frame. I rebuilt it as a delta-timed requestAnimationFrame loop drawing to a single <canvas>, preserving the exact sprite-sheet math.' },
  { n: '02', t: 'Drive UI from state', d: 'A useReducer holds the whole app. The canvas pushes real gameplay events (move, run, collide, morph) back into it, so the live-abilities panel reacts to what you actually do.' },
  { n: '03', t: 'Animate with intent', d: 'Every tween lives in a gsap.context() scoped to a component and reverts on unmount. Heavy choreography is gated behind prefers-reduced-motion.' },
]

const FEATURES = [
  { Icon: IconGamepad, t: 'Real overworld', d: 'Camera-follow scrolling, AABB collision against solid tiles, walk + sprint — the original game, intact.' },
  { Icon: IconSpark, t: '27 trainers', d: 'The signature character-changer, now a dramatic radial morph-flash centered on your sprite.' },
  { Icon: IconReact, t: 'React 18 + Vite', d: 'Component-driven, hand-written CSS tokens, zero UI frameworks. Builds from any subpath.' },
  { Icon: IconKeyboard, t: 'Full keyboard', d: 'Arrow keys and WASD, Shift to run, focusable canvas, ARIA-labelled controls and tablist.' },
  { Icon: IconAccessibility, t: 'Reduced motion', d: 'Honours prefers-reduced-motion everywhere — orbs, cursor glow and reveals all stand down.' },
  { Icon: IconLayers, t: 'GSAP everywhere', d: 'Drifting orbs, trailing cursor glow, magnetic hover, elastic presses, staggered reveals.' },
]

const CODE = `// The sprite-sheet math, ported from the 2013 original.
// 27 trainers (3×9); each a 4-direction × 3-step grid.
spriteSource() {
  const stepRow = this.moving
    ? STEP_CYCLE[(this.stepDistance / 7 | 0) % 4]
    : 0
  const col = this.character % 3
  const row = Math.floor(this.character / 3)
  const sx = col * 120 + this.facing * FRAME_W   // facing → column
  const sy = row * 90  + stepRow   * FRAME_H     // step   → row
  return { sx, sy }
}`

function highlight(src) {
  // Lightweight token coloring for display only.
  return src
    .replace(/(\/\/[^\n]*)/g, '<span class="c">$1</span>')
    .replace(/\b(const|this|return|new)\b/g, '<span class="k">$1</span>')
    .replace(/\b(spriteSource|Math|floor)\b/g, '<span class="f">$1</span>')
    .replace(/\b(\d+)\b/g, '<span class="n">$1</span>')
}

export default function LearnMore({ reducedMotion }) {
  const root = useRef(null)

  useEffect(() => {
    if (reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.reveal').forEach((el) => {
        gsap.from(el, {
          y: 40, opacity: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <div className="learn" ref={root}>
      <section className="hero reveal">
        <span className="eyebrow">THE REDESIGN STORY</span>
        <h1>A 2013 JavaScript game,<br /><span className="grad">rebuilt for 2026.</span></h1>
        <p>
          Loic Sharma's Pokémon-style overworld ran on Prototype.js, rewriting the DOM
          every frame. I kept what made it fun — walking a tiled world, bumping into
          houses, swapping trainer sprites — and rebuilt it on React 18, a canvas engine,
          and GSAP, then wrapped it in a portfolio-grade interface.
        </p>
      </section>

      <section className="section">
        <h2 className="section__title reveal">The approach</h2>
        <div className="approach">
          {STEPS.map((s) => (
            <div className="step reveal" key={s.n}>
              <div className="step__num">{s.n}</div>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section__title reveal">Inside the engine</h2>
        <div className="code reveal">
          <div className="code__bar">
            <span className="code__dot" style={{ background: '#ff5f56' }} />
            <span className="code__dot" style={{ background: '#ffbd2e' }} />
            <span className="code__dot" style={{ background: '#27c93f' }} />
            <span className="code__name">src/game/engine.js</span>
          </div>
          <pre><code dangerouslySetInnerHTML={{ __html: highlight(CODE) }} /></pre>
        </div>
      </section>

      <section className="section">
        <h2 className="section__title reveal">What's inside</h2>
        <div className="features">
          {FEATURES.map((f) => (
            <div className="feature reveal" key={f.t}>
              <div className="feature__icon"><f.Icon aria-hidden="true" /></div>
              <h3>{f.t}</h3>
              <p>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
