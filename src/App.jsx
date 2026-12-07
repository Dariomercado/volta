import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Manifesto from './components/Manifesto.jsx'
import Showcase from './components/Showcase.jsx'
import Gallery from './components/Gallery.jsx'
import useLenis from './hooks/useLenis.js'

export default function App() {
  useLenis()
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Manifesto />
        <Showcase />
        <Gallery />
      </main>
    </>
  )
}
