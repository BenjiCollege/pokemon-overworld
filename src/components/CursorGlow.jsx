import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// A glow that trails the cursor and grows when hovering interactive elements.
// Disabled entirely under reduced-motion or on touch / coarse pointers.
export default function CursorGlow({ reducedMotion }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion) return
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })
    let shown = false

    const onMove = (e) => {
      if (!shown) {
        shown = true
        gsap.to(el, { opacity: 1, duration: 0.4 })
      }
      xTo(e.clientX)
      yTo(e.clientY)
      const interactive = e.target.closest('a, button, canvas, [data-magnetic]')
      gsap.to(el, { scale: interactive ? 1.5 : 1, duration: 0.4, ease: 'power2.out' })
    }
    const onLeave = () => {
      shown = false
      gsap.to(el, { opacity: 0, duration: 0.3 })
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerout', (e) => { if (!e.relatedTarget) onLeave() })
    return () => {
      window.removeEventListener('pointermove', onMove)
    }
  }, [reducedMotion])

  return <div className="cursor-glow" ref={ref} aria-hidden="true" />
}
