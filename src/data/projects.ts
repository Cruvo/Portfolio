export type Status = 'In development' | 'Live' | 'Completed' | 'Game jam'

export interface Project {
  id: string
  title: string
  tagline: string
  description: string
  platform: string
  tech: string[]
  status: Status
  /** YouTube link (plays on the page), direct .mp4 link, or any other video URL (opens in a new tab) */
  trailer?: string
  link?: { label: string; href: string }
}

// Trailers: paste a link into `trailer`. Screenshots: drop files into src/assets/projects/<id>/
// Add `link` (play / store page) per project as URLs become available.
export const projects: Project[] = [
  {
    id: 'last-call',
    title: 'Last Call',
    tagline: "Run a karaoke bar",
    description: "A management sim where the karaoke bar is yours to run. I'm building it solo in Unity, headed for Steam under Cruvo Games.",
    platform: 'PC',
    tech: ['Unity', 'C#', 'Steam'],
    status: 'In development',
    trailer: '', // paste trailer link here
  },
  {
    id: 'tethered',
    title: 'Tethered',
    tagline: "Climb together or not at all",
    description: "A 3D co-op climber for mobile. A rope chains the players together, so your partner's bad step is your problem too.",
    platform: 'Mobile',
    tech: ['Unity', 'C#', 'Multiplayer', 'Physics'],
    status: 'In development',
    trailer: '', // paste trailer link here
  },
  {
    id: 'pack-mules',
    title: 'Pack Mules',
    tagline: "Get the cargo up the trail",
    description: "A 3D mobile physics game about hauling cargo on a hike. The load is heavy, and gravity would like it back.",
    platform: 'Mobile',
    tech: ['Unity', 'C#', 'Physics'],
    status: 'In development',
    trailer: '', // paste trailer link here
  },
  {
    id: 'football-manager',
    title: 'Football Manager',
    tagline: "Climb the league pyramid",
    description: "A football management game played through its menus, set in a procedurally generated league pyramid.",
    platform: 'PC',
    tech: ['Unity', 'C#', 'Procedural generation', 'UI'],
    status: 'Completed',
    trailer: '', // paste trailer link here
  },
  {
    id: 'sportle',
    title: 'Sportle.fun',
    tagline: "Guess the player",
    description: "A web game about naming the sports player. Built with Next.js, and it's live right now.",
    platform: 'Web',
    tech: ['Next.js', 'TypeScript'],
    status: 'Live',
    trailer: '', // paste trailer link here
    link: { label: 'Play now', href: 'https://sportle.fun' },
  },
  {
    id: 'ev-charger-idle',
    title: 'EV Charger Idle',
    tagline: "One charger to a whole network",
    description: "An idle tycoon that starts with a single EV charger. Keep reinvesting until it is a network of stations.",
    platform: 'Mobile',
    tech: ['Unity', 'C#', 'Idle systems'],
    status: 'Completed',
    trailer: '', // paste trailer link here
  },
  {
    id: 'gaming-cafe-idle',
    title: 'Gaming Cafe Idle',
    tagline: "Keep every seat busy",
    description: "A tycoon where customers pay to play. Turn their money into a bigger, busier gaming cafe.",
    platform: 'Mobile',
    tech: ['Unity', 'C#', 'Idle systems'],
    status: 'Completed',
    trailer: '', // paste trailer link here
  },
  {
    id: 'wishing-well',
    title: 'The Wishing Well Department',
    tagline: "Made for a game jam",
    description: "A game jam entry, taken from first idea to playable against the clock.",
    platform: 'PC',
    tech: ['Unity', 'C#'],
    status: 'Game jam',
    trailer: '', // paste trailer link here
  },
]
