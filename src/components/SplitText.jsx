/* Splits text into word spans that rise with a stagger.
   A part with `block: true` starts its own line; the rest flow inline.
   parts: [{ text, className?, block? }] — className "grad-text" tints a part. */
export default function SplitText({ parts, className = '' }) {
  let i = 0
  return (
    <span className={`split ${className}`}>
      {parts.map((part, p) => {
        const words = part.text.split(' ').map((word) => {
          const idx = i++
          return (
            <span className="split-word" key={`${p}-${idx}`}>
              <span style={{ '--i': idx }} className={part.className || ''}>
                {word}
              </span>
            </span>
          )
        })
        return part.block ? (
          <span className="split-line" key={p}>
            {words}
          </span>
        ) : (
          <span className="split-flow" key={p}>
            {words}
          </span>
        )
      })}
    </span>
  )
}
