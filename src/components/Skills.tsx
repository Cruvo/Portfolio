import { motion, useReducedMotion } from 'framer-motion'
import { skills } from '../data/profile'
import SectionHeading from './SectionHeading'

/** One screen, no pinning: the three disciplines swing into place side by side. */
export default function Skills() {
  const reduce = useReducedMotion()

  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-28">
      <SectionHeading title="How I build" blurb="Code, 3D art and everything that glues them together." className="mb-16" />
      <div className="grid gap-14 md:grid-cols-3 md:gap-10 [perspective:1200px]">
        {skills.map((g, i) => (
          <motion.div
            key={g.group}
            initial={reduce ? false : { opacity: 0.2, rotateY: -35, y: 30 }}
            whileInView={{ opacity: 1, rotateY: 0, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-line pt-6"
          >
            <h3 className="font-display text-2xl font-extrabold sm:text-3xl">{g.group}</h3>
            <p className="mt-3 text-sm leading-relaxed text-mute">{g.blurb}</p>
            <ul className="mt-6 space-y-3">
              {g.items.map((it) => (
                <li key={it} className="font-display text-lg font-semibold">
                  {it}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
