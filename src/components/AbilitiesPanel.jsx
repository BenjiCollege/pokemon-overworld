import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { IconMove, IconRun, IconCollide, IconMorph, IconCamera } from './icons.jsx'

// Each card maps to one or more real engine action types. When the reducer
// records a matching action (tick bumps), the card lights up and pulses.
const ABILITIES = [
  { id: 'move', name: 'Tile movement', desc: 'Arrow keys / WASD', color: 'var(--primary)', Icon: IconMove, matches: ['move'] },
  { id: 'run', name: 'Sprint', desc: 'Hold Shift to run', color: 'var(--accent)', Icon: IconRun, matches: ['run'] },
  { id: 'collide', name: 'Collision', desc: 'Solid tiles block you', color: 'var(--danger)', Icon: IconCollide, matches: ['collide'] },
  { id: 'morph', name: 'Morph', desc: 'Swap 27 trainers', color: 'var(--info)', Icon: IconMorph, matches: ['morph'] },
  { id: 'camera', name: 'Camera follow', desc: 'Viewport tracks you', color: 'var(--primary-2)', Icon: IconCamera, matches: ['move', 'turn'] },
]

export default function AbilitiesPanel({ state, reducedMotion }) {
  const { tick, lastAction, stats } = state
  const refs = useRef({})
  const timers = useRef({})

  useEffect(() => {
    if (tick === 0) return
    const active = ABILITIES.filter((a) => a.matches.includes(lastAction.type))
    active.forEach((a) => {
      const el = refs.current[a.id]
      if (!el) return
      el.dataset.active = 'true'
      if (!reducedMotion) {
        gsap.fromTo(
          el,
          { scale: 1 },
          { scale: 1.035, duration: 0.16, ease: 'power2.out', yoyo: true, repeat: 1 },
        )
      }
      clearTimeout(timers.current[a.id])
      timers.current[a.id] = setTimeout(() => {
        if (refs.current[a.id]) refs.current[a.id].dataset.active = 'false'
      }, 520)
    })
  }, [tick]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), [])

  const valueFor = (a) => {
    switch (a.id) {
      case 'move': return `${Math.round(stats.moves)}`
      case 'run': return stats.runs ? `${stats.runs}×` : 'ready'
      case 'collide': return `${stats.collisions}`
      case 'morph': return `#${state.character}`
      case 'camera': return lastAction.type === 'turn' || lastAction.type === 'move' ? lastAction.value : 'idle'
      default: return ''
    }
  }

  return (
    <aside className="abilities" aria-label="Live abilities">
      <div className="abilities__head">
        <span className="abilities__title">Live abilities</span>
        <span className="abilities__tick" aria-live="polite">tick {tick}</span>
      </div>
      {ABILITIES.map((a) => (
        <div
          key={a.id}
          className="ability"
          data-active="false"
          style={{ '--ac': a.color }}
          ref={(el) => (refs.current[a.id] = el)}
        >
          <span className="ability__icon"><a.Icon aria-hidden="true" /></span>
          <span className="ability__body">
            <span className="ability__name">{a.name}</span>
            <span className="ability__desc">{a.desc}</span>
          </span>
          <span className="ability__val">{valueFor(a)}</span>
        </div>
      ))}
    </aside>
  )
}
