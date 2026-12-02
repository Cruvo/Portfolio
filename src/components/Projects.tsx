import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { projects, type Project } from '../data/projects'
import { getMedia } from '../lib/media'
import { spinTurns } from '../lib/spin'
import { scrollToY } from '../lib/useSmoothScroll'
import SectionHeading from './SectionHeading'
import Theater from './Theater'

const ConsoleScene = lazy(() => import('./ConsoleScene'))
const N = projects.length

function Info({ p, onOpen, hasMedia }: { p: Project; onOpen: () => void; hasMedia: boolean }) {
  const { externalTrailer } = getMedia(p)
  return (
    <div>
      {(p.platform || p.status) && (
        <p className="mb-2 text-sm text-mute">{[p.platform, p.status].filter(Boolean).join(' · ')}</p>
      )}
      <h3 className="font-display text-2xl font-extrabold leading-tight sm:text-4xl">{p.title}</h3>
      <p className="mt-1 font-medium text-accent">{p.tagline}</p>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mute lg:line-clamp-none lg:text-base">{p.description}</p>
      {p.tech && p.tech.length > 0 && <p className="mt-4 text-sm text-cream/70">{p.tech.join(' · ')}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        {hasMedia && (
          <button type="button" onClick={onOpen} className="min-h-11 rounded-full bg-accent px-5 py-2 text-sm font-bold text-ink hover:opacity-90">
            Screenshots &amp; trailer
          </button>
        )}
        {externalTrailer && (
          <a href={externalTrailer} target="_blank" rel="noreferrer" className="min-h-11 rounded-full bg-accent px-5 py-2 text-sm font-bold text-ink hover:opacity-90">
            ▶ Watch trailer
          </a>
        )}
        {p.link && (
          <a href={p.link.href} target="_blank" rel="noreferrer" className="py-2 text-sm font-semibold text-accent hover:underline">
            {p.link.label} →
          </a>
        )}
      </div>
    </div>
  )
}

/** For reduced motion or no WebGL: the same content as a plain grid. */
function FlatProjects() {
  const [open, setOpen] = useState<Project | null>(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <section id="projects" className="mx-auto max-w-6xl px-6 py-28">
      <SectionHeading title="The games" className="mb-12" />
      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p) => (
          <article key={p.id} className="rounded-2xl bg-ink-2 p-6">
            <Info p={p} hasMedia={getMedia(p).items.length > 0} onOpen={() => setOpen(p)} />
          </article>
        ))}
      </div>
      {open && <Theater title={open.title} items={getMedia(open).items} start={0} onClose={close} />}
    </section>
  )
}

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

function ConsoleProjects() {
  const ref = useRef<HTMLElement>(null)
  const [game, setGame] = useState(0)
  const [media, setMedia] = useState(0)
  const [theater, setTheater] = useState(false)
  const [near, setNear] = useState(false)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.round(spinTurns(v))
    if (next !== game) {
      setGame(next)
      setMedia(0)
    }
  })

  // only render the 3D scene while the section is around the viewport
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '300px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  const p = projects[game]
  const { items, externalTrailer } = getMedia(p)
  const index = Math.min(media, Math.max(items.length - 1, 0))

  // slideshow: move to the next screenshot every 3 seconds, starting over after any manual click.
  // Paused while the full-screen gallery is open, off-screen, or on a video clip.
  useEffect(() => {
    if (!near || theater || items.length < 2 || items[index]?.type === 'video') return
    const t = setTimeout(() => setMedia((index + 1) % items.length), 3000)
    return () => clearTimeout(t)
    // items is rebuilt every render, so depend on what actually changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, theater, game, index, items.length])

  const stepMedia = (d: number) => {
    if (items.length > 1) setMedia((index + d + items.length) % items.length)
  }
  const goTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    scrollToY(top + (el.offsetHeight - window.innerHeight) * (Math.min(N - 1, Math.max(0, i)) / (N - 1)))
  }
  const open = () => {
    if (items.length) setTheater(true)
    else if (externalTrailer) window.open(externalTrailer, '_blank', 'noopener,noreferrer')
  }
  const close = useCallback(() => setTheater(false), [])

  return (
    <section id="projects" ref={ref} style={{ height: `${N * 36 + 70}vh` }} className="relative">
      <div className="grid-bg sticky top-0 flex h-screen flex-col overflow-hidden">

        <div className="relative mx-auto flex w-full max-w-7xl items-end justify-between gap-4 px-6 pt-20">
          <SectionHeading title="The games" />
          <p aria-live="polite" className="pb-2 text-sm text-mute">
            <span className="sr-only">{p.title}, game </span>
            <span className="text-accent">{String(game + 1).padStart(2, '0')}</span> / {String(N).padStart(2, '0')}
          </p>
        </div>

        <div className="relative mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col lg:flex-row lg:items-center">
          <div className="order-2 px-6 lg:order-1 lg:w-[340px] lg:shrink-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.2 }}>
                <Info p={p} hasMedia={items.length > 0} onOpen={open} />
              </motion.div>
            </AnimatePresence>
            <div className="mt-3 flex gap-2">
              {[
                { label: 'Previous game', to: game - 1, off: game === 0 },
                { label: 'Next game', to: game + 1, off: game === N - 1 },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => goTo(b.to)}
                  aria-disabled={b.off}
                  className="min-h-11 rounded-full bg-ink-3 px-4 text-sm font-semibold transition-opacity hover:bg-line aria-disabled:opacity-35"
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative order-1 min-h-0 flex-1 lg:order-2 lg:h-full">
            <Suspense fallback={null}>
              <ConsoleScene
                active={near && !theater}
                progress={scrollYProgress}
                screen={{ title: p.title, tagline: p.tagline, items, index, externalTrailer, onOpen: open, onStep: stepMedia }}
                controls={{
                  prevMedia: () => stepMedia(-1),
                  nextMedia: () => stepMedia(1),
                  open,
                  prevGame: () => goTo(game - 1),
                  nextGame: () => goTo(game + 1),
                }}
              />
            </Suspense>
          </div>
        </div>

        {/* jump straight to any game */}
        <div className="relative mx-auto flex w-full max-w-7xl gap-2 px-6 pb-6 pt-3">
          {projects.map((item, i) => (
            <button key={item.id} type="button" onClick={() => goTo(i)} aria-label={`Show ${item.title}`} aria-current={i === game} className="group min-h-11 flex-1 py-3 text-left">
              <span className={`block h-1 transition-colors ${i === game ? 'bg-accent' : 'bg-line group-hover:bg-mute'}`} />
              <span className={`mt-2 hidden truncate text-xs lg:block ${i === game ? 'text-cream' : 'text-mute'}`}>{item.title}</span>
            </button>
          ))}
        </div>
      </div>

      {theater && items.length > 0 && <Theater title={p.title} items={items} start={index} onClose={close} />}
    </section>
  )
}

export default function Projects() {
  const reduce = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  return reduce || !webgl ? <FlatProjects /> : <ConsoleProjects />
}
