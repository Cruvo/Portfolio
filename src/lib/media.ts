import type { Project } from '../data/projects'

// Local media lives in src/assets/projects/<project id>/ (any file names). See the README there.
const files = import.meta.glob('../assets/projects/*/*.{jpg,jpeg,png,webp,gif,mp4,webm,JPG,JPEG,PNG,WEBP,GIF,MP4,WEBM}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

export type MediaItem =
  | { type: 'youtube'; id: string }
  | { type: 'video'; src: string }
  | { type: 'image'; src: string }

const isVideo = (path: string) => /\.(mp4|webm)(\?.*)?$/i.test(path)

const youtubeId = (url: string) =>
  url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/)?.[1]

function localMedia(id: string): MediaItem[] {
  return Object.keys(files)
    .filter((path) => path.split('/').at(-2) === id)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((path) => ({ type: isVideo(path) ? 'video' : 'image', src: files[path] }))
}

/** Everything the viewer can show for a project: the trailer first, then local files. */
export function getMedia(p: Project): { items: MediaItem[]; externalTrailer?: string } {
  const items = localMedia(p.id)
  const url = p.trailer?.trim()
  if (!url) return { items }

  const yt = youtubeId(url)
  if (yt) return { items: [{ type: 'youtube', id: yt }, ...items] }
  if (isVideo(url)) return { items: [{ type: 'video', src: url }, ...items] }
  // only offer real web links as a button
  return { items, externalTrailer: /^https?:\/\//i.test(url) ? url : undefined }
}
