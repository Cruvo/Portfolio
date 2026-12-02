import { projects } from '../data/projects'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * Scroll progress (0 → 1) → number of turns the console has made. It rests on each game, then does one
 * full spin to the next; Math.round() of this is the game that should be on screen.
 */
export function spinTurns(p: number) {
  const n = projects.length
  const t = clamp(p) * (n - 1)
  const k = Math.min(Math.floor(t), n - 2)
  return k + smooth(clamp((t - k - 0.22) / 0.56))
}
