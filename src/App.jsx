import { useEffect, useState } from 'react'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Manifesto from './components/Manifesto.jsx'
import Showcase from './components/Showcase.jsx'
import Catalog from './components/Catalog.jsx'
import Gallery from './components/Gallery.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import CartPage from './components/CartPage.jsx'
import ProductPage from './components/ProductPage.jsx'
import AuthPage from './components/AuthPage.jsx'
import AccountPage from './components/AccountPage.jsx'
import CheckoutPage from './components/CheckoutPage.jsx'
import FloatingWhatsApp from './components/FloatingWhatsApp.jsx'
import Divider from './components/Divider.jsx'
import { CartProvider } from './store/cart.jsx'
import { AuthProvider } from './store/auth.jsx'
import useLenis from './hooks/useLenis.js'
import useReveal from './hooks/useReveal.js'
import useSmoothAnchors from './hooks/useSmoothAnchors.js'

/* Rutas por hash: #/carrito, #/producto/<id>; cualquier otra cosa es la home */
function parseRoute(hash) {
  if (hash === '#/carrito' || hash === '#/cart') return { name: 'cart' }
  if (hash === '#/ingresar' || hash === '#/login') return { name: 'auth' }
  if (hash === '#/cuenta') return { name: 'account' }
  if (hash === '#/checkout') return { name: 'checkout' }
  const m = hash.match(/^#\/producto\/([\w-]+)$/)
  if (m) return { name: 'product', id: m[1] }
  return { name: 'home' }
}

function useHashRoute() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))

  useEffect(() => {
    const onChange = () => {
      const next = parseRoute(window.location.hash)
      setRoute((prev) => {
        // Solo una ruta distinta reinicia el scroll; los anchors no lo hacen
        if (prev.name !== next.name || prev.id !== next.id) window.scrollTo(0, 0)
        return next
      })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export default function App() {
  const route = useHashRoute()
  useLenis()
  useSmoothAnchors()
  useReveal(`${route.name}-${route.id || ''}`)

  return (
    <AuthProvider>
      <CartProvider>
        <Nav />
      {route.name === 'cart' && (
        <main><CartPage /></main>
      )}
      {route.name === 'product' && (
        <main><ProductPage id={route.id} /></main>
      )}
      {route.name === 'auth' && <main><AuthPage /></main>}
      {route.name === 'account' && <main><AccountPage /></main>}
      {route.name === 'checkout' && <main><CheckoutPage /></main>}
      {route.name === 'home' && (
        <main>
          <Hero />
          <Marquee />
          <Manifesto />
          <Divider />
          <Showcase />
          <Divider />
          <Catalog />
          <Divider />
          <Gallery />
        </main>
      )}
        <Footer />
        <CartDrawer />
        <FloatingWhatsApp />
      </CartProvider>
    </AuthProvider>
  )
}
