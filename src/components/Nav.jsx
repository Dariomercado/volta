import { useEffect, useState } from 'react'
import { useCart } from '../store/cart.jsx'
import { useAuth } from '../store/auth.jsx'

const SECTIONS = [
  { id: 'catalog', href: '#catalog' },
  { id: 'gallery', href: '#gallery' },
]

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
        <img src="/img/logo-mark.png" alt="VOLTA Shoes" className="nav-logo-img" />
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
          {user
            ? (user.user_metadata?.nombre || user.name || user.email.split('@')[0])
            : 'Ingresar'}
        </a>
      </nav>
    </header>
  )
}
