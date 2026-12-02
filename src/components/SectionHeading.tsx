export default function SectionHeading({
  title,
  blurb,
  className = '',
}: {
  title: string
  /** optional one-line intro under the title */
  blurb?: string
  className?: string
}) {
  return (
    <div className={className}>
      <h2 className="font-display text-4xl font-extrabold text-cream sm:text-6xl">{title}</h2>
      {blurb && <p className="mt-3 max-w-xl text-base leading-relaxed text-mute">{blurb}</p>}
    </div>
  )
}
