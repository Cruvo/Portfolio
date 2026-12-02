import { useEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { languages, profile, timeline } from '../data/profile'
import { projects } from '../data/projects'
import SectionHeading from './SectionHeading'

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity }} className="mr-[0.28em] inline-block">
      {children}
    </motion.span>
  )
}

/** Big statement whose words light up one by one as you scroll through it. */
function WordReveal({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.45'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className="font-display text-3xl font-bold leading-[1.15] sm:text-5xl lg:text-6xl">
      {words.map((w, i) =>
        reduce ? (
          <span key={i} className="mr-[0.28em] inline-block">
            {w}
          </span>
        ) : (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 1) / words.length + 0.05)]}>
            {w}
          </Word>
        ),
      )}
    </p>
  )
}

function Stat({ value, suffix = '', label }: { value: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, value, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, value])
  return (
    <div ref={ref}>
      <p className="font-display text-5xl font-extrabold text-cream sm:text-6xl">
        {n}
        <span className="text-accent">{suffix}</span>
      </p>
      <p className="mt-1 text-sm text-mute">{label}</p>
    </div>
  )
}

/** Timeline entries stack like a deck: each card sinks back in 3D as the next one slides over it. */
function TimelineCard({
  t,
  i,
  n,
  progress,
}: {
  t: (typeof timeline)[number]
  i: number
  n: number
  progress: MotionValue<number>
}) {
  const reduce = useReducedMotion()
  const start = i / n
  const scale = useTransform(progress, [start, 1], [1, 1 - (n - 1 - i) * 0.06 - 0.02 * Math.min(1, n - 1 - i)])
  const rotateX = useTransform(progress, [start, Math.min(1, start + 0.34)], [0, i === n - 1 ? 0 : 4])
  const dim = useTransform(progress, [start, Math.min(1, start + 0.34)], [0, i === n - 1 ? 0 : 0.55])

  return (
    <div style={{ top: 112 + i * 18 }} className={`sticky ${i === n - 1 ? '' : 'mb-[8vh]'}`}>
      <motion.div
        style={reduce ? undefined : { scale, rotateX, transformPerspective: 1200, transformOrigin: '50% 0%' }}
        className="relative overflow-hidden rounded-2xl bg-ink-2 p-8 sm:p-10"
      >
        <div className="grid items-center gap-4 sm:grid-cols-[220px_1fr] sm:gap-8">
          <p className="whitespace-nowrap font-display text-4xl font-extrabold text-accent">{t.when}</p>
          <div>
            <h3 className="font-display text-2xl font-bold sm:text-3xl">{t.title}</h3>
            <p className="mt-1 text-sm text-mute">{t.where}</p>
            <p className="mt-3 max-w-xl text-cream/80">{t.detail}</p>
          </div>
        </div>
        {!reduce && <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />}
      </motion.div>
    </div>
  )
}

export default function About() {
  const stack = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: stack, offset: ['start 0.6', 'end 0.7'] })
  const inDev = projects.filter((p) => p.status === 'In development').length

  return (
    <section id="about" className="mx-auto max-w-6xl px-6 py-28">
      <SectionHeading title="About me" className="mb-12" />
      <WordReveal text={profile.summary} />

      <div className="mt-20 grid grid-cols-3 gap-x-6 gap-y-10">
        <Stat value={3} suffix="+" label="Years in Unity" />
        <Stat value={projects.length} label="Projects" />
        <Stat value={inDev} label="In the works" />
      </div>
      <p className="mt-6 text-sm text-mute">
        Based in {profile.location}. I speak {languages.join(', ')}.
      </p>

      <h3 className="mb-8 mt-28 font-display text-2xl font-bold">Where I&rsquo;ve been</h3>
      <div ref={stack}>
        {timeline.map((t, i) => (
          <TimelineCard key={t.title} t={t} i={i} n={timeline.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  )
}
