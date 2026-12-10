import { useState, useEffect, useRef, Suspense, Component } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { Link } from 'react-router-dom';
import { MessageCircle, RotateCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translateCropList, translateApplicationMethod } from '../data/translations';

class ViewerErrorBoundary extends Component {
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

function detectShape(product) {
  const txt = `${product.formulation || ''} ${(product.packSizes || []).join(' ')}`.toLowerCase();
  if (/\b(kg|gm|g|sg|wp|wdg|granule|powder)\b/.test(txt) && !/\b(ml|l|ec|sc|sl)\b/.test(txt)) {
    return 'pouch';
  }
  return 'bottle';
}

function BottleOrPouchMesh({ product, shape, activePin, onTogglePin, lang, t }) {
  const groupRef = useRef();
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    if (!product?.image) {
      setTexture(null);
      return;
    }
    let mounted = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      encodeURI(product.image),
      (tex) => {
        if (!mounted) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        setTexture(tex);
      },
      undefined,
      () => {
        if (mounted) setTexture(null);
      }
    );
    return () => {
      mounted = false;
    };
  }, [product?.image]);

  useFrame((_, delta) => {
    if (groupRef.current && !activePin) {
      groupRef.current.rotation.y += delta * 0.28;
    }
  });

  const cropsList = translateCropList((product.targetCrops || []).slice(0, 5), lang).join(', ');
  const appMethod = translateApplicationMethod(product.applicationMethod, lang);

  const hotspots = [
    {
      id: 'dosage',
      pos: shape === 'pouch' ? [0.78, 0.45, 0.24] : [0.68, 0.42, 0.25],
      title: t.bottle3d.hotspotDosage,
      body: [product.dose || 'As per label recommendation', appMethod].filter(Boolean).join(' • '),
    },
    {
      id: 'crops',
      pos: shape === 'pouch' ? [-0.78, 0.02, 0.24] : [-0.68, -0.05, 0.25],
      title: t.bottle3d.hotspotCrops,
      body: cropsList || 'Cotton, Groundnut, Vegetables, Fruits',
    },
    {
      id: 'benefits',
      pos: shape === 'pouch' ? [0.74, -0.58, 0.24] : [0.65, -0.58, 0.25],
      title: t.bottle3d.hotspotBenefits,
      body: (product.keyBenefits || []).slice(0, 2).join(' • ') || product.overview,
    },
  ];

  return (
    <group ref={groupRef} position={[0, -0.05, 0]}>
      {shape === 'pouch' ? (
        <group>
          {/* Stand-up Pouch Body */}
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.45, 2.05, 0.36]} />
            <meshStandardMaterial color="#f1f5ef" roughness={0.35} metalness={0.08} />
          </mesh>
          {/* Front Label */}
          <mesh position={[0, 0, 0.185]}>
            <planeGeometry args={[1.34, 1.88]} />
            <meshStandardMaterial
              map={texture}
              color={texture ? '#ffffff' : '#d9f0c4'}
              roughness={0.32}
            />
          </mesh>
          {/* Back Label */}
          <mesh position={[0, 0, -0.185]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.34, 1.88]} />
            <meshStandardMaterial
              map={texture}
              color={texture ? '#ffffff' : '#d9f0c4'}
              roughness={0.35}
            />
          </mesh>
          {/* Top Seal Strip */}
          <mesh position={[0, 1.07, 0]}>
            <boxGeometry args={[1.45, 0.1, 0.14]} />
            <meshStandardMaterial color="#0d4a28" roughness={0.4} metalness={0.2} />
          </mesh>
        </group>
      ) : (
        <group>
          {/* Bottle Main Body */}
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.64, 0.64, 1.65, 36]} />
            <meshStandardMaterial color="#f5f7f4" roughness={0.28} metalness={0.05} />
          </mesh>
          {/* Wrapped Product Label */}
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.648, 0.648, 1.38, 40, 1, true]} />
            <meshStandardMaterial
              map={texture}
              color={texture ? '#ffffff' : '#d9f0c4'}
              roughness={0.32}
            />
          </mesh>
          {/* Bottle Shoulder */}
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.28, 0.64, 0.28, 36]} />
            <meshStandardMaterial color="#eef2ed" roughness={0.3} />
          </mesh>
          {/* Bottle Neck */}
          <mesh position={[0, 0.99, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.14, 28]} />
            <meshStandardMaterial color="#e5ebe3" roughness={0.35} />
          </mesh>
          {/* Screw Cap */}
          <mesh position={[0, 1.14, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.22, 28]} />
            <meshStandardMaterial color="#0d4a28" roughness={0.35} metalness={0.15} />
          </mesh>
        </group>
      )}

      {/* Floating + Hotspot Pins */}
      {hotspots.map((pin) => {
        const isOpen = activePin === pin.id;
        return (
          <Html key={pin.id} position={pin.pos} center distanceFactor={6}>
            <div className="ccs-3d-hotspot-wrap">
              <button
                type="button"
                className={`ccs-3d-pin ${isOpen ? 'open' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onTogglePin(isOpen ? null : pin.id);
                }}
                aria-label={pin.title}
              >
                {isOpen ? '×' : '+'}
              </button>
              {isOpen && (
                <div className="ccs-3d-popover" onClick={(e) => e.stopPropagation()}>
                  <strong>{pin.title}</strong>
                  <p>{pin.body}</p>
                </div>
              )}
            </div>
          </Html>
        );
      })}
    </group>
  );
}

export default function ProductBottle3D({ product, shape, onEnquire, height = 380 }) {
  const { lang, t } = useLanguage();
  const [activePin, setActivePin] = useState(null);
  const [canWebGL, setCanWebGL] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl') && !c.getContext('experimental-webgl')) setCanWebGL(false);
    } catch {
      setCanWebGL(false);
    }
  }, []);

  if (!product) return null;
  const resolvedShape = shape || detectShape(product);

  const fallback = (
    <div style={{ textAlign: 'center', padding: 24 }}>
      {product.image && (
        <img
          src={product.image}
          alt={product.name}
          style={{ maxHeight: height - 90, objectFit: 'contain', borderRadius: 14 }}
        />
      )}
    </div>
  );

  return (
    <div className="ccs-bottle3d-card">
      <div className="ccs-bottle3d-stage" style={{ height }}>
        <div className="ccs-bottle3d-badge">
          <RotateCw size={13} />
          <span>{t.bottle3d.dragHint}</span>
        </div>

        {canWebGL ? (
          <ViewerErrorBoundary fallback={fallback}>
            <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.25, 4.1], fov: 40 }}>
              <ambientLight intensity={0.95} />
              <directionalLight position={[4, 5, 5]} intensity={1.25} />
              <directionalLight position={[-4, 2, -4]} intensity={0.5} color="#d9f0c4" />
              <Suspense fallback={null}>
                <BottleOrPouchMesh
                  product={product}
                  shape={resolvedShape}
                  activePin={activePin}
                  onTogglePin={setActivePin}
                  lang={lang}
                  t={t}
                />
                <ContactShadows position={[0, -1.12, 0]} opacity={0.35} scale={5} blur={2.2} far={2} />
              </Suspense>
              <OrbitControls
                enablePan={false}
                minDistance={2.8}
                maxDistance={6.2}
                minPolarAngle={Math.PI / 5}
                maxPolarAngle={Math.PI / 1.75}
              />
            </Canvas>
          </ViewerErrorBoundary>
        ) : (
          fallback
        )}
      </div>

      <div className="ccs-bottle3d-foot">
        <div>
          <span className="pill-tag soft" style={{ marginBottom: 4 }}>{product.category}</span>
          <h3 style={{ margin: '2px 0', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.08rem' }}>
            {product.name}
          </h3>
          <div style={{ fontSize: '0.82rem', color: 'var(--green)', fontWeight: 600 }}>
            {product.technicalName || product.activeIngredient}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <Link to={`/product/${product.slug}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
            {t.bottle3d.viewDetails}
          </Link>
          {onEnquire && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
              onClick={() => onEnquire(product)}
            >
              <MessageCircle size={14} /> {t.bottle3d.enquireNow}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
