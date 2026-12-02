import Nav from './components/Nav'
import Hero from './components/Hero'
import Projects from './components/Projects'
import Skills from './components/Skills'
import About from './components/About'
import Contact from './components/Contact'
import { useSmoothScroll } from './lib/useSmoothScroll'

export default function App() {
  useSmoothScroll()
  return (
    <>
      <a
        href="#projects"
        className="sr-only z-[60] rounded-full bg-accent px-5 py-3 font-bold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to the games
      </a>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <Skills />
        <About />
        <Contact />
      </main>
      <div className="film" aria-hidden />
      <div className="vignette" aria-hidden />
    </>
  )
}
