const ITEMS = [
  'Engineered motion',
  'Drop 001',
  'Zero-gravity foam',
  'Built to demo',
  'WebGL craft',
]

export default function Marquee() {
  const track = [...ITEMS, ...ITEMS, ...ITEMS]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track display">
        {track.map((text, i) => (
          <span key={i}>
            {text} <em>✦</em>
          </span>
        ))}
      </div>
    </div>
  )
}
