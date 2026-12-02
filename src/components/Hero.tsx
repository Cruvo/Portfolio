import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'framer-motion'
import { heroProgress } from '../lib/heroProgress'
import { profile } from '../data/profile'
import { hideBoot } from '../lib/boot'

const HeroScene = lazy(() => import('./HeroScene'))

function canUse3D() {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Static hero for visitors without WebGL or who prefer reduced motion. */
function FlatHero() {
  useEffect(hideBoot, [])
  return (
    <section id="top" className="relative flex min-h-screen items-center pt-16">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 lg:grid-cols-2">
        <div>
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] sm:text-6xl">
            {profile.name} <span className="block text-mute">{profile.role}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-mute">
            I design and build games in Unity, handling everything from gameplay code to 3D art.
          </p>
          <a href="#projects" className="rounded-full mt-8 inline-block bg-accent px-6 py-3 font-display font-semibold text-ink">
            See the games
          </a>
        </div>
        <img src={`${import.meta.env.BASE_URL}mark.svg`} alt="Cruvo logo" className="mx-auto max-h-80" />
      </div>
    </section>
  )
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(true)
  const [done, setDone] = useState(false)
  const [moved, setMoved] = useState(false)
  const [enabled] = useState(canUse3D)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    heroProgress.set(v)
    setMoved(v > 0.12)
    // the canvas melts into the page background at the very end of the dive
    setDone(v > 0.955)
  })

  // Render only while the hero is on screen
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  if (!enabled) return <FlatHero />

  return (
    <section id="top" ref={ref} className="relative h-[230vh]">
      <div className="sticky top-0 h-screen overflow-hidden bg-ink">
        <div className={`absolute inset-0 transition-opacity duration-500 ${done ? 'opacity-0' : 'opacity-100'}`}>
          <Suspense fallback={null}>
            <HeroScene active={active} />
          </Suspense>
        </div>

        {/* phones: the monitor is too small to read, so the introduction is ordinary text below it */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-linear-to-t from-ink from-65% to-transparent px-6 pb-6 pt-16 transition-opacity duration-300 md:hidden ${
            moved ? 'pointer-events-none invisible opacity-0' : 'opacity-100'
          }`}
        >
          <h1 className="font-display text-3xl font-extrabold leading-tight">
            {profile.name} <span className="block text-mute">{profile.role}</span>
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            I design and build games in Unity, handling everything from gameplay code to 3D art.
          </p>
          <a href="#projects" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-display font-bold text-ink">
            See the games
          </a>
        </div>
      </div>
    </section>
  )
}
