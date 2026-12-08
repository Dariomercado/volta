import { waLink } from '../config/site.js'
import { WhatsAppIcon } from './Icons.jsx'

/* Botón flotante de WhatsApp: circular, con el glifo de WhatsApp */
export default function FloatingWhatsApp() {
  return (
    <a
      className="wa-float"
      href={waLink('Hola VOLTA! Quiero hacer una consulta.')}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribinos por WhatsApp"
      title="Escribinos por WhatsApp"
    >
      <span className="wa-float-ring" aria-hidden="true" />
      <WhatsAppIcon />
    </a>
  )
}
