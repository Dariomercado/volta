/* Splits text into word spans that rise with a stagger.
   parts: [{ text, className? }] — pass className "grad-text" per part if wanted. */
export default function SplitText({ parts, className = '' }) {
  let i = 0
  return (
    <span className={`split ${className}`}>
      {parts.map((part, p) =>
        part.text.split(' ').map((word) => {
          const idx = i++
          return (
            <span className="split-word" key={`${p}-${idx}`}>
              <span style={{ '--i': idx }} className={part.className || ''}>
                {word}
              </span>
            </span>
          )
        }),
      )}
    </span>
  )
}
