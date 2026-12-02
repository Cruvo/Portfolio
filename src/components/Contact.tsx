import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useScroll } from 'framer-motion'
import { profile } from '../data/profile'
import Reveal from './Reveal'

const LogoScene = lazy(() => import('./LogoScene'))

export default function Contact() {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyEmail = () => {
    navigator.clipboard?.writeText(profile.email).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }
  const [enabled] = useState(
    () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  // the Cruvo "C" comes back at the end and turns as you scroll down to it
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })

  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '200px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <section id="contact" ref={ref} className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-20 text-center">
        {enabled && (
          <div className="mx-auto h-[320px] w-full max-w-md">
            <Suspense fallback={null}>
              <LogoScene active={active} progress={scrollYProgress} />
            </Suspense>
          </div>
        )}
        <Reveal>
          <h2 className="mx-auto max-w-3xl font-display text-5xl font-extrabold leading-[1.02] sm:text-7xl">
            Got a game in your head? <span className="text-mute">Let&rsquo;s talk.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-mute">
            Team up for a jam, work on something together, or just talk games. My inbox is open.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-10 inline-block break-all font-display text-2xl font-bold underline decoration-accent decoration-2 underline-offset-8 transition-colors hover:text-accent sm:text-4xl"
          >
            {profile.email}
          </a>
          <div className="mt-8 flex flex-wrap justify-center gap-8 text-sm font-semibold text-mute">
            <button type="button" onClick={copyEmail} className="hover:text-cream">
              {copied ? 'Copied ✓' : 'Copy email'}
            </button>
            <a href={profile.github} target="_blank" rel="noreferrer" className="hover:text-cream">
              GitHub
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="hover:text-cream">
              LinkedIn
            </a>
          </div>
        </Reveal>
      </div>
      <footer className="relative py-8 text-center text-sm text-mute">
        © {new Date().getFullYear()} {profile.name} · Cruvo Games
      </footer>
    </section>
  )
}
