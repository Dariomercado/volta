import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Manifesto from './components/Manifesto'
import Showcase from './components/Showcase'
import Catalog from './components/Catalog'
import Gallery from './components/Gallery'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import CartPage from './components/CartPage'
import ProductPage from './components/ProductPage'
import AuthPage from './components/AuthPage'
import AccountPage from './components/AccountPage'
import CheckoutPage from './components/CheckoutPage'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import Divider from './components/Divider'
import { CartProvider } from './store/cart'
import { AuthProvider } from './store/auth'
import useLenis from './hooks/useLenis'
import useReveal from './hooks/useReveal'
import useSmoothAnchors from './hooks/useSmoothAnchors'

/* Ruta activa. Solo la de producto lleva id; el resto no tiene datos extra */
type Route =
  | { name: 'home' }
  | { name: 'cart' }
  | { name: 'auth' }
  | { name: 'account' }
  | { name: 'checkout' }
  | { name: 'product'; id: string }

/* Id de la ruta cuando lo tiene (producto); cadena vacía para el resto */
const routeId = (route: Route): string => (route.name === 'product' ? route.id : '')

/* Rutas por hash: #/carrito, #/producto/<id>; cualquier otra cosa es la home */
function parseRoute(hash: string): Route {
  if (hash === '#/carrito' || hash === '#/cart') return { name: 'cart' }
  if (hash === '#/ingresar' || hash === '#/login') return { name: 'auth' }
  if (hash === '#/cuenta') return { name: 'account' }
  if (hash === '#/checkout') return { name: 'checkout' }
  const m = hash.match(/^#\/producto\/([\w-]+)$/)
  if (m) return { name: 'product', id: m[1] }
  return { name: 'home' }
}

function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))

  useEffect(() => {
    const onChange = () => {
      const next = parseRoute(window.location.hash)
      setRoute((prev) => {
        // Solo una ruta distinta reinicia el scroll; los anchors no lo hacen
        if (prev.name !== next.name || routeId(prev) !== routeId(next)) window.scrollTo(0, 0)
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
  useReveal(`${route.name}-${routeId(route)}`)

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
