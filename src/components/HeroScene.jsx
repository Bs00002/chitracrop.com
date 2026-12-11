import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MessageCircle, ArrowRight } from 'lucide-react';
import { buildWhatsAppLink } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORY_HI, HERO_ARC_TRANSLATIONS, HERO_PRODUCT_HI, translateCropList, translateApplicationMethod } from '../data/translations';

export default function HeroScene() {
  const { lang, t } = useLanguage();
  const arcText = HERO_ARC_TRANSLATIONS[lang] || HERO_ARC_TRANSLATIONS.en;

  const items = PRODUCTS.filter((p) => Boolean(p.image) && p.slug !== 'azotech');

  const defaultIdx = Math.max(0, items.findIndex((p) => p.slug === 'ccs-303'));
  const [activeIdx, setActiveIdx] = useState(defaultIdx);
  const [showBgVideo, setShowBgVideo] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );
  const dragStartX = useRef(null);
  const wheelLock = useRef(0);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', onResize, { passive: true });
    const id = setTimeout(() => setShowBgVideo(true), 150);
    return () => {
      clearTimeout(id);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const total = items.length;
  const activeItem = items[activeIdx];

  const stepPrev = () => setActiveIdx((i) => (i - 1 + total) % total);
  const stepNext = () => setActiveIdx((i) => (i + 1) % total);

  const getOffset = (idx) => {
    let diff = idx - activeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const handleWheel = (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 12) return;
    const now = Date.now();
    if (now - wheelLock.current < 260) return;
    wheelLock.current = now;
    if (delta > 0) stepNext();
    else stepPrev();
  };

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 36) stepPrev();
    else if (dx < -36) stepNext();
  };

  const activeName =
    lang === 'hi' && HERO_PRODUCT_HI[activeItem?.slug]
      ? HERO_PRODUCT_HI[activeItem.slug].name
      : activeItem?.name;
  const activeCat =
    lang === 'hi'
      ? CATEGORY_HI[activeItem?.category] || activeItem?.category
      : activeItem?.subcategory || activeItem?.category;
  const activeDose =
    lang === 'hi' && HERO_PRODUCT_HI[activeItem?.slug]
      ? HERO_PRODUCT_HI[activeItem.slug].dose
      : activeItem?.dose || translateApplicationMethod(activeItem?.applicationMethod, lang) || 'See product label';
  const activeCrops = translateCropList((activeItem?.targetCrops || []).slice(0, 4), lang).join(', ');

  return (
    <section className="agr-hero">
      {/* Layer 1: Full-Clarity Looping Hero Video Background */}
      <div className="agr-hero-bg" aria-hidden="true">
        <img
          src="/gallery/field-visit.webp"
          alt=""
          className="agr-hero-video"
          width={1280}
          height={720}
          style={{ position: 'absolute', inset: 0 }}
        />
        {showBgVideo && (
          <video
            className="agr-hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/gallery/field-visit.webp"
            style={{ position: 'relative', zIndex: 1 }}
          >
            <source src="/videos/home-showcase.mp4" type="video/mp4" />
          </video>
        )}
        <div className="agr-hero-bottom-scrim" style={{ zIndex: 2 }} />
      </div>

      {/* Layer 2: Foreground Curved SVG Arc Slider */}
      <div className="agr-hero-fg">
        <h1 className="ccs-sr-only">
          {t.hero.titleLine1} {t.hero.titleAccent} {t.hero.titleLine3}
        </h1>

        {/* Curved Product Slider */}
        <div
          className="agr-arc-stage"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <div className="agr-arc-track">
            {items.map((item, idx) => {
              const offset = getOffset(idx);
              const abs = Math.abs(offset);
              if (abs > 4) return null;

              const isCenter = offset === 0;
              const isNoBg = item.image?.includes('_nobg.');
              const stepX = isMobile ? 112 : 175;
              const x = offset * stepX;
              const y = isMobile
                ? offset * offset * 10 + (isCenter ? 4 : 8)
                : offset * offset * 15 - (isCenter ? 16 : 0);
              const rotate = offset * (isMobile ? 6 : 7.5);
              const scale = isCenter ? (isMobile ? 1.08 : 1.2) : Math.max(0.64, 0.94 - abs * 0.12);
              const opacity = isCenter ? 1 : Math.max(0.32, 0.94 - abs * 0.18);
              const zIndex = 20 - abs;

              return (
                <motion.div
                  key={item.id}
                  className={`agr-bottle-item ${isCenter ? 'is-center' : ''} ${isNoBg ? 'is-nobg' : 'is-card'}`}
                  animate={{ x, y, rotate, scale, opacity }}
                  transition={{ type: 'spring', stiffness: 220, damping: 25, mass: 0.9 }}
                  style={{ zIndex }}
                  role={!isCenter ? 'button' : undefined}
                  tabIndex={!isCenter ? 0 : undefined}
                  aria-label={!isCenter ? `View ${item.name}` : undefined}
                  onClick={() => {
                    if (!isCenter) setActiveIdx(idx);
                  }}
                  onKeyDown={(e) => {
                    if (!isCenter && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      setActiveIdx(idx);
                    }
                  }}
                >
                  <img
                    src={encodeURI(item.image)}
                    alt={item.name}
                    width={185}
                    height={265}
                    draggable={false}
                    loading={isCenter ? 'eager' : 'lazy'}
                    decoding={isCenter ? 'sync' : 'async'}
                    fetchPriority={isCenter ? 'high' : 'auto'}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Active Center Product Details Underneath Arc */}
        <div className="container">
          <div className="agr-active-bar">
            <button
              type="button"
              className="agr-arc-nav"
              onClick={stepPrev}
              aria-label="Previous product"
            >
              <ChevronLeft size={20} />
            </button>

            <AnimatePresence mode="wait">
              {activeItem && (
                <motion.div
                  key={`${activeItem.id}-${lang}`}
                  className="agr-active-info"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <span className="agr-cat-pill">{activeCat}</span>
                  <h2 className="agr-active-title">{activeName}</h2>
                  <p className="agr-active-dose">
                    <strong>{arcText.dosageLabel}:</strong> {activeDose}
                    {activeCrops ? (
                      <>
                        {' '}• <strong>{arcText.cropsLabel}:</strong> {activeCrops}
                      </>
                    ) : null}
                  </p>
                  <div className="agr-active-actions">
                    <a
                      href={buildWhatsAppLink(
                        `Hello Chitra Crop Science, I would like to enquire about ${activeItem.name}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                    >
                      <MessageCircle size={17} />
                      <span>{arcText.enquireBtn}</span>
                    </a>
                    <Link
                      to={`/product/${activeItem.slug}`}
                      className="btn btn-outline"
                      style={{
                        color: '#fff',
                        borderColor: 'rgba(255,255,255,0.45)',
                        background: 'rgba(255,255,255,0.1)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span>{arcText.detailsBtn}</span>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                  <div className="agr-drag-cue">
                    {activeIdx + 1} / {total} • {arcText.dragCue}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              className="agr-arc-nav"
              onClick={stepNext}
              aria-label="Next product"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
