import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle, Check } from 'lucide-react';
import { PRODUCTS } from '../data/products';

const RING_SLUGS = [
  'ccs-303',
  'ccs-carb-ultra',
  'flower-plus',
  'welcome-honey-bee',
  'ccs-potash',
  'multi-power-55',
  'flo-avtar',
  'jorawar',
  'root-ratan',
  'aakraman',
];

export default function ProductRing3D({ onEnquire }) {
  const ringProducts = RING_SLUGS.map((s) => PRODUCTS.find((p) => p.slug === s)).filter(Boolean);
  const [activeIdx, setActiveIdx] = useState(1); // start with CCS-CARB ULTRA / CCS-303 centered
  const dragStartX = useRef(null);

  const total = ringProducts.length;
  const activeProduct = ringProducts[activeIdx];

  const prev = () => setActiveIdx((i) => (i - 1 + total) % total);
  const next = () => setActiveIdx((i) => (i + 1) % total);

  const getOffset = (idx) => {
    let diff = idx - activeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 35) prev();
    else if (dx < -35) next();
  };

  return (
    <section className="ccs-ring-section">
      <div className="container">
        <p className="ccs-ring-hint">
          Drag or swipe to turn the ring, or use the arrows. Tap the pack in front to see its details.
        </p>

        <div
          className="ccs-ring-stage"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          {ringProducts.map((prod, idx) => {
            const offset = getOffset(idx);
            const abs = Math.abs(offset);
            if (abs > 2) return null;

            const isCenter = offset === 0;
            const translateX = offset * 215;
            const translateZ = -abs * 110;
            const rotateY = offset * -24;
            const scale = isCenter ? 1.06 : abs === 1 ? 0.86 : 0.7;
            const opacity = isCenter ? 1 : abs === 1 ? 0.85 : 0.45;
            const zIndex = 10 - abs;

            return (
              <div
                key={prod.id}
                className={`ccs-ring-card ${isCenter ? 'is-center' : ''}`}
                style={{
                  transform: `translate(-50%, -50%) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                onClick={() => {
                  if (!isCenter) setActiveIdx(idx);
                }}
              >
                {isCenter ? (
                  <Link to={`/product/${prod.slug}`} className="ccs-ring-card-inner" title={`View ${prod.name}`}>
                    <div className="ccs-ring-img-wrap">
                      <img src={prod.image} alt={prod.name} draggable={false} />
                    </div>
                  </Link>
                ) : (
                  <div className="ccs-ring-card-inner">
                    <div className="ccs-ring-img-wrap">
                      <img src={prod.image} alt={prod.name} draggable={false} />
                    </div>
                  </div>
                )}
                <div className="ccs-ring-card-name">{prod.name}</div>
              </div>
            );
          })}
        </div>

        {/* Active Product Details & Controls */}
        {activeProduct && (
          <div className="ccs-ring-details">
            <button type="button" className="ccs-ring-arrow" onClick={prev} aria-label="Previous product">
              <ChevronLeft size={20} />
            </button>

            <div className="ccs-ring-info">
              <span className="ccs-ring-cat">{activeProduct.subcategory || activeProduct.category}</span>
              <h3>{activeProduct.name}</h3>
              <div className="ccs-ring-tech">
                {activeProduct.technicalName || activeProduct.activeIngredient}
              </div>
              <div className="ccs-ring-benefits">
                {(activeProduct.keyBenefits || []).slice(0, 2).map((b) => (
                  <div key={b} className="ccs-ring-benefit">
                    <Check size={15} />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', marginTop: 14 }}>
                <Link to={`/product/${activeProduct.slug}`} className="btn btn-primary btn-sm">
                  View Full Details
                </Link>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={() => onEnquire && onEnquire(activeProduct)}
                >
                  <MessageCircle size={14} /> Enquire Now
                </button>
              </div>
            </div>

            <button type="button" className="ccs-ring-arrow" onClick={next} aria-label="Next product">
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
