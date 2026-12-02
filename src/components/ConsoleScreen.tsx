import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import * as THREE from 'three'
import type { MediaItem } from '../lib/media'
import { youtubePoster } from './Theater'

export interface ScreenData {
  title: string
  tagline: string
  items: MediaItem[]
  index: number
  externalTrailer?: string
  onOpen: () => void
  onStep: (d: number) => void
}

const W = 1280
const H = 720
const ACCENT = '#ffffff'
const CREAM = '#eeeeee'
const INK = '#0d0d0d'
const DISPLAY = '"Bricolage Grotesque", system-ui, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'
const EDGE = 0.12 // share of the width on each side that works as an arrow

type Source = HTMLImageElement | HTMLVideoElement

function cover(g: CanvasRenderingContext2D, src: Source) {
  const sw = src instanceof HTMLVideoElement ? src.videoWidth : src.naturalWidth
  const sh = src instanceof HTMLVideoElement ? src.videoHeight : src.naturalHeight
  if (!sw || !sh) return
  const k = Math.max(W / sw, H / sh)
  g.drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k)
}

function button(g: CanvasRenderingContext2D, label: string, y: number) {
  g.font = `700 40px ${DISPLAY}`
  const w = g.measureText(label).width + 80
  g.fillStyle = ACCENT
  g.fillRect((W - w) / 2, y - 44, w, 88)
  g.fillStyle = INK
  g.fillText(label, W / 2, y + 2)
}

/** Shrink the text until it fits the screen. */
function fitText(g: CanvasRenderingContext2D, text: string, weight: number, size: number, y: number) {
  let s = size
  do {
    g.font = `${weight} ${s}px ${DISPLAY}`
    s -= 4
  } while (g.measureText(text).width > W - 160 && s > 40)
  g.fillText(text, W / 2, y)
}

function paint(g: CanvasRenderingContext2D, d: ScreenData, src: Source | null) {
  const item = d.items[d.index]
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = INK
  g.fillRect(0, 0, W, H)

  if (!item) {
    const glow = g.createRadialGradient(W * 0.3, H * 0.3, 0, W * 0.3, H * 0.3, W * 0.65)
    glow.addColorStop(0, 'rgba(255,255,255,0.32)')
    glow.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = glow
    g.fillRect(0, 0, W, H)
    g.fillStyle = CREAM
    fitText(g, d.title, 800, 112, 270)
    g.fillStyle = '#a9a9a9'
    g.font = `500 32px ${MONO}`
    g.fillText(d.tagline.toUpperCase(), W / 2, 385, W - 160)
    if (d.externalTrailer) button(g, '▶ Watch trailer', 510)
    else {
      g.strokeStyle = '#414141'
      g.lineWidth = 2
      g.strokeRect(W / 2 - 210, 470, 420, 72)
      g.fillStyle = '#a9a9a9'
      g.font = `500 28px ${MONO}`
      g.fillText('MEDIA COMING SOON', W / 2, 508)
    }
    return
  }

  if (src) cover(g, src)
  if (item.type !== 'image') button(g, '▶ Watch trailer', H / 2)

  if (d.items.length > 1) {
    for (const [x, arrow] of [[60, '‹'], [W - 60, '›']] as const) {
      g.fillStyle = 'rgba(11,14,19,0.75)'
      g.fillRect(x - 40, H / 2 - 62, 80, 124)
      g.fillStyle = CREAM
      g.font = `600 72px ${DISPLAY}`
      g.fillText(arrow, x, H / 2 - 4)
    }
    const gap = 30
    const start = W / 2 - ((d.items.length - 1) * gap) / 2
    d.items.forEach((_, k) => {
      g.fillStyle = k === d.index ? ACCENT : 'rgba(238,238,238,0.6)'
      g.fillRect(start + k * gap - 8, H - 40, 16, 16)
    })
  }
}

/**
 * The console's screen, painted into a texture on the model itself so it can never drift from the bezel.
 * Left/right edges flip through the media; the middle opens the full-screen gallery.
 */
export default function ConsoleScreen({ data, width, height, z }: { data: ScreenData; width: number; height: number; z: number }) {
  const [hover, setHover] = useState(false)
  useCursor(hover)

  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return { canvas, texture }
  }, [])
  useEffect(() => () => texture.dispose(), [texture])

  const latest = useRef(data)
  latest.current = data
  const video = useRef<HTMLVideoElement | null>(null)

  const item = data.items[data.index]
  const key = `${data.title}|${data.index}|${data.items.length}|${data.externalTrailer ?? ''}`

  useEffect(() => {
    let cancelled = false
    const g = canvas.getContext('2d')!
    const draw = (src: Source | null) => {
      if (cancelled) return
      paint(g, latest.current, src)
      texture.needsUpdate = true
    }

    draw(null)
    // repaint once the web fonts are ready
    document.fonts
      .load(`800 100px ${DISPLAY}`)
      .then(() => document.fonts.load(`500 30px ${MONO}`))
      .then(() => {
        if (!item) draw(null)
      })

    if (item?.type === 'video') {
      const v = document.createElement('video')
      v.crossOrigin = 'anonymous'
      v.src = item.src
      v.muted = true
      v.loop = true
      v.playsInline = true
      v.play().catch(() => {})
      video.current = v
    } else if (item) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => draw(img)
      img.src = item.type === 'youtube' ? youtubePoster(item.id) : item.src
    }

    return () => {
      cancelled = true
      video.current?.pause()
      video.current = null
    }
  }, [key, canvas, texture])

  // keep a local video clip moving on the screen
  useFrame(() => {
    const v = video.current
    if (!v || v.readyState < 2) return
    paint(canvas.getContext('2d')!, latest.current, v)
    texture.needsUpdate = true
  })

  const clickable = data.items.length > 0 || !!data.externalTrailer

  return (
    <mesh
      position={[0, 0, z]}
      onPointerOver={() => setHover(clickable)}
      onPointerOut={() => setHover(false)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        const x = e.uv?.x ?? 0.5
        if (data.items.length > 1 && x < EDGE) data.onStep(-1)
        else if (data.items.length > 1 && x > 1 - EDGE) data.onStep(1)
        else data.onOpen()
      }}
    >
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}
