import { useEffect, useState } from 'react'
import { useCart } from '../store/cart'
import { useAuth, type AuthUser } from '../store/auth'

/* Secciones que se resaltan en el nav según el scroll */
interface NavSection {
  id: string
  href: string
}

const SECTIONS: NavSection[] = [
  { id: 'catalog', href: '#catalog' },
  { id: 'gallery', href: '#gallery' },
]

/* Nombre visible: metadata de la sesión, alias local o parte local del email */
const displayName = (user: AuthUser): string =>
  (user.user_metadata as { nombre?: string } | undefined)?.nombre ||
  user.name ||
  user.email.split('@')[0]

export default function Nav() {
  const [active, setActive] = useState('')
  const { count, openCart } = useCart()
  const { user } = useAuth()

  /* Highlight the link of the section currently on screen */
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`)
        })
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  return (
    <header className="nav">
      <a href="/" className="nav-logo-link" aria-label="VOLTA home">
        <img src="/img/logo-mark.png" alt="VOLTA Shoes" className="nav-logo-img" width="1330" height="660" />
      </a>
      <nav className="nav-links">
        <a href="#manifesto" className={active === '#manifesto' ? 'is-active' : ''}>Manifiesto</a>
        <a href="#catalog" className={active === '#catalog' ? 'is-active' : ''}>Producto</a>
        <a href="#gallery" className={active === '#gallery' ? 'is-active' : ''}>Galería</a>
        <button type="button" className="nav-cart" onClick={openCart}>
          Carrito
          {count > 0 && <span className="cart-badge">{count}</span>}
        </button>
        <a href={user ? '#/cuenta' : '#/ingresar'} className="nav-account">
          {user ? displayName(user) : 'Ingresar'}
        </a>
      </nav>
    </header>
  )
}
