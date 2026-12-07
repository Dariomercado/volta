import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { modelUrl } from '../config/models.js'

import SplitText from './SplitText.jsx'

/* The sneaker rotates with vertical scroll progress */
function ScrollRotation() {
  const group = useRef()
  const { scene } = useGLTF(modelUrl)

  useFrame(() => {
    if (!group.current) return
    const el = document.getElementById('showcase')
    const rect = el.getBoundingClientRect()
    // -1 (below viewport) → 1 (above viewport); maps to a full turn
    const progress = Math.min(1, Math.max(0,
      (window.innerHeight - rect.top) / (window.innerHeight + rect.height)))
    group.current.rotation.y = progress * Math.PI * 2
    group.current.rotation.z = Math.sin(progress * Math.PI) * 0.15
  })

  return (
    <group ref={group}>
      <primitive object={scene} scale={1.15} position={[0, -0.2, 0]} />
    </group>
  )
}

export default function Showcase() {
  return (
    <section className="section showcase" id="showcase">
      <div className="container">
        <p className="kicker">The shoe</p>
        <h2 className="display showcase-title">
          <SplitText
            parts={[
              { text: 'One turn, ' },
              { text: 'every angle', className: 'grad-text' },
            ]}
          />
        </h2>
      </div>
      <div className="showcase-canvas">
        <Canvas
          camera={{ position: [0, 0, 3.4], fov: 40 }}
          dpr={[1, 1.5]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
        >
          <ScrollRotation />
          <ambientLight intensity={0.5} />
          <Environment resolution={64}>
            <Lightformer intensity={2} color="#ff2e92" position={[2, 2, 2]} />
            <Lightformer intensity={2} color="#3ecfff" position={[-2, 1, -2]} />
          </Environment>
        </Canvas>
      </div>
      <p className="container copy-sub showcase-note">
        Keep scrolling — the shoe turns a full lap per viewport.
      </p>
    </section>
  )
}
