import { motion, useTransform } from 'framer-motion'
import { heroProgress } from '../lib/heroProgress'
import { profile } from '../data/profile'
import { projects } from '../data/projects'

// What is shown on the CRT. Rendered through drei's <Html transform>, so it is real, crisp, clickable DOM
// that is mapped onto the 3D screen. Two "pages" cross-fade as the camera dives in.
export default function ScreenContent() {
  const intro = useTransform(heroProgress, [0, 0.27, 0.36], [1, 1, 0])
  const menu = useTransform(heroProgress, [0.37, 0.48, 0.8, 0.9], [0, 1, 1, 0])
  const introEvents = useTransform(intro, (v) => (v > 0.5 ? 'auto' : 'none'))
  const bar = useTransform(heroProgress, [0.46, 0.82], ['0%', '100%'])

  return (
    <div className="crt relative h-[480px] w-[640px] overflow-hidden rounded-[26px] text-cream">
      <div className="crt-tube">

      {/* Page 1: intro */}
      <motion.div style={{ opacity: intro, pointerEvents: introEvents }} className="absolute inset-0 flex flex-col justify-center px-12">
        <p className="text-center font-display text-7xl font-extrabold leading-none md:hidden" aria-hidden>
          Cruvo
          <br />
          <span className="text-mute">Games</span>
        </p>
        <div className="max-md:hidden">
        <h1 className="font-display text-[50px] font-extrabold leading-[1.05]">
          {profile.name}
          <br />
          <span className="text-mute">{profile.role}</span>
        </h1>
        <p className="mt-4 max-w-[470px] text-[14px] leading-relaxed text-mute">
          I design and build games in Unity, handling everything from gameplay code to 3D art.
        </p>
        <div className="mt-6 flex gap-3">
          <a
            href="#projects"
            className="rounded-full bg-accent px-5 py-2.5 font-display text-[13px] font-semibold text-ink"
          >
            ▶ See the games
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-ink-3 px-5 py-2.5 font-display text-[13px] font-semibold"
          >
            GitHub
          </a>
        </div>
        </div>
      </motion.div>

      {/* Page 2: "loading" menu that appears as the camera closes in */}
      <motion.div style={{ opacity: menu }} className="absolute inset-0 flex flex-col justify-center px-12" aria-hidden>
        <p className="kicker mb-5 !text-[12px] text-accent">&gt; cruvo.exe / games</p>
        <ul className="space-y-1.5 font-display text-[22px] font-semibold">
          {projects.slice(0, 6).map((p, i) => (
            <li key={p.id} className={i === 0 ? 'text-accent' : 'text-cream/70'}>
              <span className="mr-3 text-mute">{String(i + 1).padStart(2, '0')}</span>
              {i === 0 && <span className="mr-2">▶</span>}
              {p.title}
            </li>
          ))}
        </ul>
        <div className="mt-6 h-1.5 w-full bg-ink-3">
          <motion.div style={{ width: bar }} className="h-full bg-accent" />
        </div>
        <p className="kicker mt-2 !text-[10px] text-mute">Loading the games…</p>
      </motion.div>
      </div>

      <div className="crt-scan" aria-hidden />
      <div className="crt-roll" aria-hidden />
      <div className="crt-noise" aria-hidden />
      <div className="crt-glass" aria-hidden />
    </div>
  )
}
