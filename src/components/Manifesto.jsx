import useReveal from '../hooks/useReveal.js'
import SplitText from './SplitText.jsx'

export default function Manifesto() {
  useReveal()
  return (
    <section className="section manifesto" id="manifesto">
      <div className="container">
        <p className="kicker reveal">Manifesto</p>
        <h2 className="display manifesto-line">
          <SplitText parts={[{ text: "We don\u2019t design shoes." }]} />
          <br />
          <SplitText
            parts={[
              { text: 'We engineer ' },
              { text: 'velocity', className: 'grad-text' },
              { text: '.' },
            ]}
          />
        </h2>
        <p className="copy-sub reveal">
          VOLTA is a fictional brand built as a portfolio piece &mdash; a study
          in motion, typography and WebGL craft. Every pixel is a demo.
        </p>
      </div>
    </section>
  )
}
