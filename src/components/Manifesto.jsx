import useReveal from '../hooks/useReveal.js'

export default function Manifesto() {
  useReveal()
  return (
    <section className="section manifesto" id="manifesto">
      <div className="container">
        <p className="kicker reveal">Manifesto</p>
        <h2 className="display manifesto-line reveal">
          We don&rsquo;t design shoes.
          <br />
          We engineer <span className="grad-text">velocity</span>.
        </h2>
        <p className="copy-sub reveal">
          VOLTA is a fictional brand built as a portfolio piece &mdash; a study
          in motion, typography and WebGL craft. Every pixel is a demo.
        </p>
      </div>
    </section>
  )
}
