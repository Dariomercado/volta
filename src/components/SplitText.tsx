import type { CSSProperties } from 'react'

/* Splits text into word spans that rise with a stagger.
   A part with `block: true` starts its own line; the rest flow inline.
   parts: [{ text, className?, block? }] — className "grad-text" tints a part. */

/* Una parte del texto: texto visible, clases extra y si abre su propia línea */
export interface SplitTextPart {
  text: string
  className?: string
  block?: boolean
}

/* Props: lista de partes y clases del contenedor */
export interface SplitTextProps {
  parts: SplitTextPart[]
  className?: string
}

export default function SplitText({ parts, className = '' }: SplitTextProps) {
  let i = 0
  return (
    <span className={`split ${className}`}>
      {parts.map((part, p) => {
        const words = part.text.split(' ').map((word) => {
          const idx = i++
          return (
            <span className="split-word" key={`${p}-${idx}`}>
              {/* El índice de la palabra alimenta el stagger vía --i */}
              <span style={{ '--i': idx } as CSSProperties} className={part.className || ''}>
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
