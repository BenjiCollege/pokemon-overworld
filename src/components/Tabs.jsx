import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

const TABS = [
  { id: 'play', label: 'Play' },
  { id: 'learn', label: 'Learn more' },
]

// A segmented control with a springy indicator that slides between tabs.
export default function Tabs({ active, onChange, reducedMotion }) {
  const wrap = useRef(null)
  const indicator = useRef(null)
  const btnRefs = useRef({})

  const place = (animate) => {
    const btn = btnRefs.current[active]
    const ind = indicator.current
    if (!btn || !ind) return
    const target = { x: btn.offsetLeft, width: btn.offsetWidth }
    if (animate && !reducedMotion) {
      gsap.to(ind, { ...target, duration: 0.6, ease: 'elastic.out(1, 0.55)' })
    } else {
      gsap.set(ind, target)
    }
  }

  useLayoutEffect(() => { place(false) }, [])
  useEffect(() => { place(true) }, [active]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onResize = () => place(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }) // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e) => {
    const i = TABS.findIndex((t) => t.id === active)
    if (e.key === 'ArrowRight') onChange(TABS[(i + 1) % TABS.length].id)
    if (e.key === 'ArrowLeft') onChange(TABS[(i - 1 + TABS.length) % TABS.length].id)
  }

  return (
    <div className="tabs" ref={wrap} role="tablist" aria-label="View switcher" onKeyDown={onKeyDown}>
      <span className="tabs__indicator" ref={indicator} aria-hidden="true" />
      {TABS.map((t) => (
        <button
          key={t.id}
          ref={(el) => (btnRefs.current[t.id] = el)}
          className="tab"
          role="tab"
          id={`tab-${t.id}`}
          aria-controls={`panel-${t.id}`}
          aria-selected={active === t.id}
          tabIndex={active === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
