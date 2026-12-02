import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { MediaItem } from '../lib/media'
import { lockScroll } from '../lib/useSmoothScroll'

export const youtubePoster = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

function Stage({ item, title }: { item: MediaItem; title: string }) {
  if (item.type === 'youtube') {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${item.id}?autoplay=1&rel=0`}
        title={`${title} trailer`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="aspect-video w-full max-w-[min(1200px,140vh)]"
      />
    )
  }
  if (item.type === 'video') {
    return <video src={item.src} controls autoPlay playsInline className="max-h-full max-w-full bg-black" />
  }
  return <img src={item.src} alt={`${title} screenshot`} className="max-h-full max-w-full object-contain" />
}

/** Full-screen gallery: trailer and screenshots, with arrows, thumbnails and keyboard control. */
export default function Theater({
  title,
  items,
  start,
  onClose,
}: {
  title: string
  items: MediaItem[]
  start: number
  onClose: () => void
}) {
  const [i, setI] = useState(start)
  const n = items.length
  const step = (d: number) => setI((v) => (v + d + n) % n)

  useEffect(() => {
    lockScroll(true)
    return () => lockScroll(false)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setI((v) => (v + 1) % n)
      if (e.key === 'ArrowLeft') setI((v) => (v - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n, onClose])

  const arrow = 'absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-ink-3 px-4 py-2 text-xl hover:text-accent'

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${title} gallery`} className="fixed inset-0 z-[100] flex flex-col gap-4 bg-ink/[0.97] p-4 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="font-display text-xl font-extrabold sm:text-2xl">
          {title}
          <span className="kicker ml-4 text-mute">
            {i + 1} / {n}
          </span>
        </p>
        <button type="button" autoFocus onClick={onClose} className="rounded-full bg-ink-3 px-4 py-2 text-sm font-semibold hover:text-accent">
          Close ✕
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        <Stage key={i} item={items[i]} title={title} />
        {n > 1 && (
          <>
            <button type="button" aria-label="Previous" onClick={() => step(-1)} className={`${arrow} left-0`}>
              ‹
            </button>
            <button type="button" aria-label="Next" onClick={() => step(1)} className={`${arrow} right-0`}>
              ›
            </button>
          </>
        )}
      </div>

      {n > 1 && (
        <div data-lenis-prevent className="flex shrink-0 justify-start gap-2 overflow-x-auto [scrollbar-width:thin] sm:justify-center">
          {items.map((m, k) => (
            <button
              key={k}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Show item ${k + 1}`}
              aria-pressed={k === i}
              className={`aspect-video w-24 shrink-0 overflow-hidden border-2 bg-ink-3 ${k === i ? 'border-accent' : 'border-transparent opacity-50 hover:opacity-100'}`}
            >
              {m.type === 'image' && <img src={m.src} alt="" className="h-full w-full object-cover" />}
              {m.type === 'youtube' && <img src={youtubePoster(m.id)} alt="" className="h-full w-full object-cover" />}
              {m.type === 'video' && <video src={m.src} muted preload="metadata" className="h-full w-full object-cover" />}
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  )
}
