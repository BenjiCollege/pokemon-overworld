import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// Drifting gradient orbs + a subtle grid. The orbs animate continuously; the
// whole thing is purely decorative (aria-hidden) and goes still under
// prefers-reduced-motion (handled in CSS + the guard below).
export default function Backdrop({ reducedMotion }) {
  const root = useRef(null)

  useEffect(() => {
    if (reducedMotion) return
    const ctx = gsap.context(() => {
      gsap.to('.orb--1', { x: 80, y: 60, duration: 14, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      gsap.to('.orb--2', { x: -70, y: -50, duration: 18, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      gsap.to('.orb--3', { x: -50, y: 70, duration: 11, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      gsap.to('.backdrop__grid', { backgroundPosition: '44px 44px', duration: 8, repeat: -1, ease: 'none' })
    }, root)
    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <div className="backdrop" ref={root} aria-hidden="true">
      <div className="backdrop__grid" />
      <div className="orb orb--1" />
      <div className="orb orb--2" />
      <div className="orb orb--3" />
    </div>
  )
}
