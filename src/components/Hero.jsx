import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Float, Lightformer, useGLTF } from '@react-three/drei'
import { modelUrl } from '../config/models.js'
import SplitText from './SplitText.jsx'

function SneakerModel() {
  const { scene } = useGLTF(modelUrl)
  return <primitive object={scene} position={[0.9, -0.35, 0]} rotation={[0.25, -0.7, 0.05]} scale={0.9} />
}

/* Sphere shown behind while the GLB streams in */
function FallbackScene() {
  return (
    <mesh position={[0, -0.2, 0]}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial color="#7b5cff" roughness={0.2} metalness={0.4} />
    </mesh>
  )
}

export default function Hero() {
  return (
    <section className="hero section" id="hero">
      <div className="hero-copy container">
        <p className="hero-eyebrow">Fictional brand · Portfolio demo</p>
        <h1 className="display hero-title">
          <SplitText
            parts={[
              { text: 'Engineered' },
              { text: 'Motion', className: 'grad-text' },
            ]}
          />
        </h1>
        <p className="hero-sub">
          Sneakers computed for velocity. Scroll to feel the machine.
        </p>
        <a className="hero-cta" href="#showcase">
          Drop in
          <span className="cta-beam" aria-hidden="true" />
        </a>
      </div>
      <div className="hero-canvas">
        <Canvas
          camera={{ position: [0, 0, 4], fov: 42 }}
          dpr={[1, 1.5]} /* capped for low-end GPUs */
          gl={{ antialias: false, powerPreference: 'high-performance' }}
        >
          <Suspense fallback={<FallbackScene />}>
            <Float speed={2} rotationIntensity={0.4} floatIntensity={0.6}>
              <SneakerModel />
            </Float>
            <ambientLight intensity={0.4} />
            <Environment resolution={64}>
              <Lightformer intensity={2} color="#ff2e92" position={[2, 2, 2]} />
              <Lightformer intensity={2} color="#3ecfff" position={[-2, 1, -2]} />
              <Lightformer intensity={0.8} color="#7b5cff" position={[0, -2, 0]} />
            </Environment>
          </Suspense>
        </Canvas>
      </div>
    </section>
  )
}
