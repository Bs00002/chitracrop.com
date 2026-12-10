import { useRef, useEffect, useState, useMemo, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { Link } from 'react-router-dom';
import { Sprout, ArrowDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function SoilAndRootScene({ scrollProgressRef }) {
  const plantGroup = useRef();
  const rootGroup = useRef();
  const rootMatRef = useRef();
  const microbeGroup = useRef();

  const rootBranches = useMemo(() => {
    const branches = [];
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2;
      const depth = -0.35 - (i % 4) * 0.42;
      const len = 0.75 + (i % 3) * 0.32;
      const tiltZ = 0.45 + (i % 3) * 0.18;
      branches.push({ angle, depth, len, tiltZ, radius: 0.032 - (i % 3) * 0.006 });
    }
    return branches;
  }, []);

  useFrame((state, delta) => {
    const p = scrollProgressRef.current; // 0 = canopy, 1 = root zone
    const targetY = THREE.MathUtils.lerp(1.55, -1.15, p);
    const targetZ = THREE.MathUtils.lerp(6.4, 4.5, p);
    const targetLookY = THREE.MathUtils.lerp(0.6, -1.0, p);

    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, Math.min(1, delta * 5));
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, Math.min(1, delta * 5));
    state.camera.lookAt(0, targetLookY, 0);

    if (plantGroup.current) {
      plantGroup.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.1) * 0.03;
    }
    if (rootGroup.current) {
      rootGroup.current.rotation.y += delta * 0.12;
    }
    if (microbeGroup.current) {
      microbeGroup.current.rotation.y -= delta * 0.18;
    }
    if (rootMatRef.current) {
      rootMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.25, 1.15, p);
    }
  });

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={1.35} color="#fff7d6" />
      <pointLight position={[0, -1.4, 2.2]} intensity={1.4} color="#a6d94a" distance={6} />

      {/* Above-ground Plant Stem & Leaves */}
      <group ref={plantGroup} position={[0, 0, 0]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.06, 0.1, 1.9, 12]} />
          <meshStandardMaterial color="#3b9a3f" roughness={0.55} />
        </mesh>
        {[
          { pos: [-0.42, 0.95, 0], rot: [0, 0, 0.65], scale: [0.55, 0.16, 0.28] },
          { pos: [0.42, 1.15, 0.08], rot: [0.1, 0.2, -0.65], scale: [0.58, 0.16, 0.28] },
          { pos: [-0.36, 1.48, -0.1], rot: [-0.1, -0.3, 0.55], scale: [0.48, 0.14, 0.24] },
          { pos: [0.35, 1.68, 0], rot: [0, 0.1, -0.5], scale: [0.46, 0.14, 0.22] },
          { pos: [0, 1.92, 0], rot: [0, 0, 0.1], scale: [0.22, 0.35, 0.22] },
        ].map((leaf, idx) => (
          <mesh key={idx} position={leaf.pos} rotation={leaf.rot} scale={leaf.scale}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color={idx === 4 ? '#a6d94a' : '#2f8f3a'} roughness={0.45} />
          </mesh>
        ))}
      </group>

      {/* Soil Cross-Section Block */}
      <group position={[0, -1.15, -0.35]}>
        {/* Topsoil Grass Rim */}
        <mesh position={[0, 1.12, 0]}>
          <boxGeometry args={[5.4, 0.14, 2.4]} />
          <meshStandardMaterial color="#2f8f3a" roughness={0.85} />
        </mesh>
        {/* Humic / Organic Carbon Rich Layer */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[5.4, 1.2, 2.4]} />
          <meshStandardMaterial color="#2a1c11" roughness={0.95} transparent opacity={0.78} />
        </mesh>
        {/* Deep Subsoil Layer */}
        <mesh position={[0, -0.65, 0]}>
          <boxGeometry args={[5.4, 1.0, 2.4]} />
          <meshStandardMaterial color="#1a110a" roughness={0.95} transparent opacity={0.85} />
        </mesh>
      </group>

      {/* Underground Expanding Root Network */}
      <group ref={rootGroup} position={[0, -0.05, 0.3]}>
        <mesh position={[0, -0.95, 0]}>
          <cylinderGeometry args={[0.085, 0.02, 1.95, 10]} />
          <meshStandardMaterial
            ref={rootMatRef}
            color="#d9f0c4"
            emissive="#7cbf2f"
            emissiveIntensity={0.4}
            roughness={0.5}
          />
        </mesh>
        {rootBranches.map((b, idx) => (
          <group key={idx} rotation={[0, b.angle, 0]} position={[0, b.depth, 0]}>
            <mesh position={[b.len * 0.42, -0.22, 0]} rotation={[0, 0, b.tiltZ]}>
              <cylinderGeometry args={[b.radius, b.radius * 0.35, b.len, 8]} />
              <meshStandardMaterial
                color="#e5f7d3"
                emissive="#a6d94a"
                emissiveIntensity={0.45}
                roughness={0.5}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Glowing Bio-Microbe Particles */}
      <group ref={microbeGroup} position={[0, -1.1, 0.45]}>
        <Sparkles count={65} scale={[4.2, 2.1, 1.6]} size={3.2} speed={0.45} color="#a6d94a" />
        <Sparkles count={35} scale={[3.4, 1.8, 1.2]} size={2.4} speed={0.35} color="#f5a524" />
      </group>
    </>
  );
}

function SoilFallback({ t }) {
  return (
    <div className="ccs-soil-fallback">
      <div className="ccs-soil-fallback-badge">CCS-CARB ULTRA</div>
      <h3>{t.soilHero.stageRoot}</h3>
      <p>{t.soilHero.stageRootDesc}</p>
    </div>
  );
}

export default function SoilHero3D() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [canWebGL, setCanWebGL] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setCanWebGL(false);
    } catch {
      setCanWebGL(false);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight * 0.55);
      const raw = (-rect.top + window.innerHeight * 0.2) / total;
      const clamped = Math.max(0, Math.min(1, raw));
      scrollProgressRef.current = clamped;
      setStage(clamped > 0.45 ? 1 : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section ref={sectionRef} className="ccs-soil-section">
      <div className="container">
        <div className="ccs-soil-grid">
          <div className="ccs-soil-copy">
            <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>
              <Sprout size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {t.soilHero.kicker}
            </span>
            <h2 className="ccs-sec-title" style={{ color: '#fff', marginBottom: 12 }}>
              {t.soilHero.title}
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.84)', lineHeight: 1.65, margin: '0 0 22px' }}>
              {t.soilHero.subtitle}
            </p>

            <div className="ccs-soil-stages">
              <div className={`ccs-soil-stage-card ${stage === 0 ? 'active' : ''}`}>
                <strong>{t.soilHero.stageCanopy}</strong>
                <span>{t.soilHero.stageCanopyDesc}</span>
              </div>
              <div className={`ccs-soil-stage-card ${stage === 1 ? 'active' : ''}`}>
                <strong>{t.soilHero.stageRoot}</strong>
                <span>{t.soilHero.stageRootDesc}</span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 22, flexWrap: 'wrap' }}>
              <Link to="/product/ccs-carb-ultra" className="btn btn-primary">
                CCS-CARB ULTRA
              </Link>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', color: 'var(--lime)' }}>
                <ArrowDown size={15} /> {t.soilHero.scrollHint}
              </span>
            </div>
          </div>

          <div className="ccs-soil-canvas-wrap">
            {canWebGL ? (
              <WebGLErrorBoundary fallback={<SoilFallback t={t} />}>
                <Canvas
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 1.55, 6.4], fov: 42 }}
                  gl={{ antialias: true, powerPreference: 'high-performance' }}
                >
                  <SoilAndRootScene scrollProgressRef={scrollProgressRef} />
                </Canvas>
              </WebGLErrorBoundary>
            ) : (
              <SoilFallback t={t} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
