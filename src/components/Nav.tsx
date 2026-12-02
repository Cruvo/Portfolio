import { useEffect, useState } from 'react'

const links = [
  { href: '#projects', label: 'Games' },
  { href: '#skills', label: 'Skills' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? 'border-b border-line bg-ink/85 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#top" className="flex items-center gap-3 font-display text-lg font-extrabold tracking-wide">
          <img src={`${import.meta.env.BASE_URL}mark.svg`} alt="" className="h-8 w-8" />
          CRUVO
        </a>
        <ul className="flex gap-4 text-xs font-medium text-mute sm:gap-8 sm:text-sm">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="inline-block py-3 transition-colors hover:text-cream">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
