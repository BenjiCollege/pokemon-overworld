import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGameEngine } from '../hooks/useGameEngine.js'
import { useMagnetic } from '../hooks/useMagnetic.js'
import AbilitiesPanel from './AbilitiesPanel.jsx'

export default function PlayView({ state, dispatch, reducedMotion }) {
  const { canvasRef, ready, morph, setIntent } = useGameEngine({ dispatch, reducedMotion })
  const root = useRef(null)
  const ctaRef = useMagnetic(0.5, !reducedMotion)

  // Staggered entrance for the stage + ability cards.
  useEffect(() => {
    if (reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.from('.stage', { y: 26, opacity: 0, duration: 0.7, ease: 'power3.out' })
      gsap.from('.ability', { y: 18, opacity: 0, duration: 0.5, stagger: 0.07, delay: 0.15, ease: 'power3.out' })
      gsap.from('.controls', { y: 14, opacity: 0, duration: 0.5, delay: 0.3, ease: 'power3.out' })
    }, root)
    return () => ctx.revert()
  }, [reducedMotion])

  // Elastic press feedback on the morph stepper buttons.
  const press = (e) => {
    if (reducedMotion) return
    gsap.fromTo(e.currentTarget, { scale: 0.86 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' })
  }

  const character = state.character

  // Pick a random trainer different from the current one.
  const surprise = () => {
    let n = character
    while (n === character) n = Math.floor(Math.random() * 27)
    morph(n, 'shuffle')
  }

  // Hold-to-move bindings for the on-screen D-pad (mobile).
  const hold = (intent) => ({
    onPointerDown: (e) => { e.preventDefault(); setIntent(intent, true) },
    onPointerUp: () => setIntent(intent, false),
    onPointerLeave: () => setIntent(intent, false),
    onPointerCancel: () => setIntent(intent, false),
  })

  return (
    <div className="play" ref={root}>
      <div>
        <div className="stage">
          <div className="stage__inner">
            <canvas
              ref={canvasRef}
              tabIndex={0}
              role="application"
              aria-label="Overworld game. Move the trainer with the arrow keys or WASD, hold Shift to run."
            />
            {!ready && <div className="stage__loading">loading world…</div>}
            <div className="stage__hint" aria-hidden="true">
              <span className="kbd">↑↓←→</span>
              <span className="kbd">WASD</span>
              <span className="kbd">Shift = run</span>
            </div>
          </div>

          <div className="controls">
            <div className="morpher">
              <span className="morpher__label">Trainer</span>
              <button className="morph-btn" aria-label="Previous trainer" onClick={(e) => { press(e); morph(character - 1, 'prev') }}>‹</button>
              <span className="morph-readout" aria-live="polite">#{String(character).padStart(2, '0')}</span>
              <button className="morph-btn" aria-label="Next trainer" onClick={(e) => { press(e); morph(character + 1, 'next') }}>›</button>
            </div>
            <button
              ref={ctaRef}
              data-magnetic
              className="morph-cta"
              onClick={surprise}
            >
              ✦ Surprise morph
            </button>
          </div>

          <div className="dpad" aria-hidden="true">
            <button className="up" {...hold('up')}>▲</button>
            <button className="left" {...hold('left')}>◀</button>
            <button className="down" {...hold('down')}>▼</button>
            <button className="right" {...hold('right')}>▶</button>
          </div>
        </div>
      </div>

      <AbilitiesPanel state={state} reducedMotion={reducedMotion} />
    </div>
  )
}
