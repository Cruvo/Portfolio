export type Status = 'In development' | 'Live' | 'Completed' | 'Game jam' | 'Coming Soon'

export interface Project {
  id: string
  title: string
  tagline: string
  description: string
  /** optional: shown only when set */
  platform?: string
  tech?: string[]
  status?: Status
  /** YouTube link (plays on the page), direct .mp4 link, or any other video URL (opens in a new tab) */
  trailer?: string
  link?: { label: string; href: string }
}

// Trailers: paste a link into `trailer`. Screenshots: drop files into src/assets/projects/<id>/
// Add `link` (play / store page) per project as URLs become available.
export const projects: Project[] = [
  {
    id: 'last-call',
    title: 'Karaoke Bar Sim',
    tagline: "Run a karaoke bar",
    description: "A management sim where the karaoke bar is yours to run. Game is on its testing stage, headed for Steam under Cruvo Games.",
    platform: 'PC',
    tech: ['Unity', 'C#', 'Steam'],
    status: 'Coming Soon',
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
    title: 'Non-League',
    tagline: "A Football manager game",
    description: "Football manager game where you manage your football club via different tactics to reach its goals.",
    platform: 'PC',
    tech: ['Unity', 'C#', 'Procedural generation', 'UI'],
    status: 'Live',
    trailer: '', // paste trailer link here
    link: { label: 'Play now', href: 'https://sportle.fun' }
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
    link: { label: 'Play now', href: 'https://cruvo.itch.io/non-league' },
  },
  {
    id: 'ev-charger-idle',
    title: 'PeakLoad',
    tagline: "One charger to a whole network",
    description: "An idle tycoon where you manage an EV charging station and expand it into a network.",
    platform: 'Mobile',
    tech: ['Unity', 'C#', 'Idle systems'],
    status: 'In development',
    trailer: '', // paste trailer link here
  },
  {
    id: 'gaming-cafe-idle',
    title: 'LAN Empire',
    tagline: "Gaming cafe tycoon",
    description: "Start a gaming cafe with a single pc to later expand into a large shop.",
    platform: 'Mobile',
    tech: ['Unity', 'C#', 'Idle systems'],
    status: 'In development',
    trailer: '', // paste trailer link here
  },
  {
    id: 'wishing-well',
    title: 'I Wish Well',
    tagline: "Made for a game jam",
    description: "A game jam entry, taken from first idea to playable against the clock.",
    platform: 'PC',
    tech: ['Unity', 'C#'],
    status: 'Game jam',
    trailer: '', // paste trailer link here
    link: { label: 'Play now', href: 'https://cruvo.itch.io/i-wish-well' },
  },
  // Platform, status and tech are left out on purpose until they are confirmed.
  {
    id: 'wanderwood',
    title: 'Wanderwood',
    tagline: 'A cozy game',
    description: 'A game just about walking around a world so calm to relax with some side quests.',
    platform: 'Mobile',
    tech: ['Unity', 'C#'],
    status: 'Coming Soon',
    trailer: '', // paste trailer link here
  },
  {
    id: 'packitup',
    title: 'PackItUp',
    tagline: 'A puzzle game',
    description: 'A puzzle game from Cruvo Games.',
    platform: 'Mobile',
    tech: ['Unity', 'C#'],
    status: 'Coming Soon',
    trailer: '', // paste trailer link here
  },
]
