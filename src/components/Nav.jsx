import { useEffect, useState } from 'react'

const SECTIONS = [
  { id: 'manifesto', href: '#manifesto' },
  { id: 'showcase', href: '#showcase' },
  { id: 'gallery', href: '#gallery' },
]

export default function Nav() {
  const [active, setActive] = useState('')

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
      <a href="/" className="display nav-logo">VOLTA</a>
      <nav className="nav-links">
        <a href="#manifesto" className={active === '#manifesto' ? 'is-active' : ''}>Manifesto</a>
        <a href="#showcase" className={active === '#showcase' ? 'is-active' : ''}>Product</a>
        <a href="#gallery" className={active === '#gallery' ? 'is-active' : ''}>Gallery</a>
        <a href="#cart">Cart</a>
      </nav>
    </header>
  )
}
