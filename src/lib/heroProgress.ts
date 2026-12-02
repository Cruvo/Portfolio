import { motionValue } from 'framer-motion'

// Scroll progress (0 → 1) through the hero. Module-level so the 3D scene and the HTML rendered on the
// monitor's screen (a separate React root inside drei's <Html>) can both read it without context.
export const heroProgress = motionValue(0)
