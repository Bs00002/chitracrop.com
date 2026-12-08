import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { COMPANY, buildWhatsAppLink } from '../data/company';
import { PRODUCTS } from '../data/products';

export default function HeroScene() {
  const heroSlugs = ['ccs-303', 'ccs-carb-ultra', 'flower-plus'];
  const heroPacks = heroSlugs
    .map((s) => PRODUCTS.find((p) => p.slug === s))
    .filter(Boolean);

  return (
    <section className="hero">
      {/* Animated Sunrise & Rolling Hills Scene */}
      <div className="hero-scene" aria-hidden="true">
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <defs>
            <radialGradient id="ccsSunGlow" cx="74%" cy="62%" r="48%">
              <stop offset="0%" stopColor="#f5a524" stopOpacity="0.42" />
              <stop offset="45%" stopColor="#5e9c4a" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#03200f" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ccsSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#03200f" />
              <stop offset="55%" stopColor="#0d4a28" />
              <stop offset="100%" stopColor="#1f6b35" />
            </linearGradient>
          </defs>
          <rect width="1440" height="820" fill="url(#ccsSky)" />
          <rect width="1440" height="820" fill="url(#ccsSunGlow)" />

          {/* Sunburst Dotted Rings & Rays */}
          <g transform="translate(1065, 515)" opacity="0.34">
            <circle r="155" fill="none" stroke="#f5a524" strokeWidth="1.5" strokeDasharray="4 10" />
            <circle r="235" fill="none" stroke="#a6d94a" strokeWidth="1.2" strokeDasharray="3 12" />
            <circle r="315" fill="none" stroke="#f5a524" strokeWidth="1" strokeDasharray="2 16" />
            {Array.from({ length: 16 }).map((_, i) => {
              const ang = (i * 360) / 16;
              return (
                <line
                  key={i}
                  x1="0"
                  y1="-175"
                  x2="0"
                  y2="-340"
                  stroke="#f1dc8a"
                  strokeWidth="1.4"
                  strokeOpacity="0.22"
                  transform={`rotate(${ang})`}
                />
              );
            })}
          </g>

          {/* Twinkling Particles */}
          <g fill="#f1dc8a" opacity="0.65">
            <circle cx="220" cy="180" r="2.2" className="art-twinkle" />
            <circle cx="510" cy="145" r="1.8" className="art-twinkle" />
            <circle cx="670" cy="240" r="2.6" className="art-twinkle" />
            <circle cx="890" cy="175" r="2" className="art-twinkle" />
            <circle cx="1230" cy="210" r="2.4" className="art-twinkle" />
            <circle cx="1340" cy="340" r="1.8" className="art-twinkle" />
          </g>

          {/* Rolling Hills */}
          <path
            d="M0,610 C280,540 520,660 860,590 C1120,535 1290,585 1440,560 L1440,820 L0,820 Z"
            fill="#0e4a27"
          />
          <path
            d="M0,670 C360,610 680,710 1050,650 C1240,620 1360,655 1440,640 L1440,820 L0,820 Z"
            fill="#1f6b35"
            opacity="0.88"
          />
          <path
            d="M0,730 C420,690 880,760 1440,705 L1440,820 L0,820 Z"
            fill="#0b3f22"
          />

          {/* Windmill Silhouette */}
          <g transform="translate(1335, 575)" fill="#ffffff" opacity="0.82">
            <rect x="-2" y="0" width="4" height="95" rx="2" />
            <g transform="translate(0, 4)">
              <path d="M0,0 L-5,-44 L3,-44 Z" />
              <path d="M0,0 L38,24 L33,31 Z" />
              <path d="M0,0 L-36,26 L-41,19 Z" />
              <circle r="4" />
            </g>
          </g>
        </svg>
      </div>

      <div className="hero-overlay" />

      <div className="container">
        <div className="hero-grid">
          <div className="hero-copy">
            <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(2.3rem, 4.7vw, 3.85rem)', lineHeight: 1.05, fontWeight: 800, margin: '0 0 18px', letterSpacing: '-0.025em', color: '#fff' }}>
              Rooted in Trust,
              <br />
              <span style={{ color: 'var(--sun-2)' }}>Growing Indian</span>
              <br />
              Agriculture
            </h1>

            <p className="hero-sub" style={{ fontSize: '1.08rem', lineHeight: 1.65, color: 'rgba(255,255,255,0.88)', maxWidth: 540, margin: '0 0 28px' }}>
              Biological crop defense (<strong>CCS-303</strong>), organic soil carbon (<strong>CCS-CARB ULTRA</strong>),
              bio-stimulants, insecticides, fungicides, herbicides, and fertilizers — field-tested across Gujarat, Rajasthan, and India.
            </p>

            <div className="hero-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/products" className="btn btn-primary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span>Explore 147 Products</span>
                <ArrowRight size={18} />
              </Link>
              <a
                href={buildWhatsAppLink('Hello Chitra Crop Science, I would like crop guidance and product details.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-lg"
                style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.38)', background: 'rgba(255,255,255,0.08)', display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <MessageCircle size={18} />
                <span>WhatsApp Agronomist</span>
              </a>
            </div>

            <div className="hero-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 16, marginTop: 32, paddingTop: 22, borderTop: '1px solid rgba(255,255,255,0.16)' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--lime)' }}>147+</div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.78)' }}>Verified Products</div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--lime)' }}>Since 2008</div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.78)' }}>Ahmedabad, Gujarat</div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--lime)' }}>5 Divisions</div>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.78)' }}>Complete Crop Care</div>
              </div>
            </div>
          </div>

          {/* 3 Floating Glassmorphic Product Cards (matching reference hero right side) */}
          <div className="hero-visual ccs-hero-packs">
            {heroPacks.map((pack, idx) => (
              <Link
                key={pack.id}
                to={`/product/${pack.slug}`}
                className={`ccs-hero-pack ccs-hero-pack-${idx}`}
                title={pack.name}
              >
                <img src={pack.image} alt={pack.name} />
                <span className="ccs-hero-pack-label">{pack.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Wave */}
      <svg
        className="hero-wave"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{ position: 'absolute', bottom: -1, left: 0, width: '100%', height: 72, zIndex: 3 }}
      >
        <path d="M0,45 C360,95 1080,0 1440,52 L1440,90 L0,90 Z" fill="var(--bg)" />
      </svg>
    </section>
  );
}
