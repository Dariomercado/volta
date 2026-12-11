import useReveal from '../hooks/useReveal'
import SplitText from './SplitText'

export default function Manifesto() {
  useReveal()
  return (
    <section className="section manifesto" id="manifesto">
      <div className="container manifesto-inner">
        <div className="manifesto-copy">
          <p className="kicker reveal">Manifiesto</p>
          <h2 className="display manifesto-line">
            <SplitText parts={[{ text: 'No hacemos zapatillas nuevas.' }]} />
            <br />
            <SplitText
              parts={[
                { text: 'Elegimos las que ya son ' },
                { text: 'historia', className: 'grad-text' },
                { text: '.' },
              ]}
            />
          </h2>
          <p className="copy-sub reveal">
            VOLTA es una tienda ficticia creada como pieza de portfolio. Tres
            siluetas clásicas, stock de demo y un checkout sin pagos reales:
            el catálogo, el carrito y cada animación son parte de la demo.
          </p>
        </div>
        <img
          className="manifesto-shoe reveal"
          src="/img/manifesto-shoe.png"
          alt=""
          aria-hidden="true"
          width="480"
          height="217"
        />
      </div>
    </section>
  )
}
