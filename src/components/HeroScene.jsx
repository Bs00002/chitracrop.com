import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, MessageCircle, ArrowDown, ArrowRight } from 'lucide-react';
import { buildWhatsAppLink } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORY_HI, HERO_ARC_TRANSLATIONS, HERO_PRODUCT_HI, translateCropList, translateApplicationMethod } from '../data/translations';

export default function HeroScene() {
  const { lang, t } = useLanguage();
  const arcText = HERO_ARC_TRANSLATIONS[lang] || HERO_ARC_TRANSLATIONS.en;

  const items = PRODUCTS.filter((p) => Boolean(p.image));

  const defaultIdx = Math.max(0, items.findIndex((p) => p.slug === 'azotech'));
  const [activeIdx, setActiveIdx] = useState(defaultIdx);
  const [showBgVideo, setShowBgVideo] = useState(false);
  const dragStartX = useRef(null);
  const wheelLock = useRef(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      const id = setTimeout(() => setShowBgVideo(true), 900);
      return () => clearTimeout(id);
    }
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
      {/* Layer 1: Rich Olive-Green (#4A5D31) Looping Macro Sprout/Leaf Video Background */}
      <div className="agr-hero-bg" aria-hidden="true">
        {showBgVideo && (
          <video
            className="agr-hero-video"
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            poster="/gallery/field-visit.webp"
          >
            <source src="/videos/ccs-brand-mascot-reel.mp4" type="video/mp4" />
          </video>
        )}
        <div className="agr-hero-olive-overlay" />
      </div>

      {/* Layer 2: Foreground Editorial Content & Curved SVG Arc Slider */}
      <div className="agr-hero-fg">
        <div className="container">
          <div className="agr-hero-top">
            <div className="agr-hero-head">
              <h1 className="agr-hero-title">
                {t.hero.titleLine1}{' '}
                <span className="agr-hero-accent">{t.hero.titleAccent}</span>{' '}
                {t.hero.titleLine3}
              </h1>
              <p className="agr-hero-sub">{t.hero.subtitle}</p>
            </div>

            <div className="agr-stamp-area">
              <motion.div
                className="agr-stamp"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, ease: 'linear', duration: 20 }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 140 140" width="132" height="132">
                  <defs>
                    <path
                      id="agrStampPath"
                      d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
                    />
                  </defs>
                  <circle cx="70" cy="70" r="64" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
                  <text
                    fill="#f4f8ed"
                    fontSize="9.3"
                    fontWeight="700"
                    letterSpacing="1.6"
                    fontFamily="var(--font-head)"
                  >
                    <textPath href="#agrStampPath" startOffset="0%">
                      {arcText.stampText}
                    </textPath>
                  </text>
                </svg>
                <div className="agr-stamp-center">
                  <ArrowDown size={18} />
                </div>
              </motion.div>
              <span className="agr-scroll-cue">{arcText.scrollCue}</span>
            </div>
          </div>
        </div>

        {/* Curved SVG Arc Product Slider */}
        <div
          className="agr-arc-stage"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <svg
            className="agr-arc-svg"
            viewBox="0 0 1440 340"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M -40,260 Q 720,40 1480,260"
              fill="none"
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth="2"
              strokeDasharray="6 8"
            />
            <path
              d="M -40,286 Q 720,68 1480,286"
              fill="none"
              stroke="rgba(217, 240, 196, 0.36)"
              strokeWidth="1.5"
            />
          </svg>

          <div className="agr-arc-track">
            {items.map((item, idx) => {
              const offset = getOffset(idx);
              const abs = Math.abs(offset);
              if (abs > 4) return null;

              const isCenter = offset === 0;
              const isNoBg = item.image?.includes('_nobg.');
              const x = offset * 175;
              const y = offset * offset * 15 - (isCenter ? 16 : 0);
              const rotate = offset * 7.5;
              const scale = isCenter ? 1.2 : Math.max(0.68, 0.96 - abs * 0.1);
              const opacity = isCenter ? 1 : Math.max(0.36, 0.94 - abs * 0.16);
              const zIndex = 20 - abs;

              return (
                <motion.div
                  key={item.id}
                  className={`agr-bottle-item ${isCenter ? 'is-center' : ''} ${isNoBg ? 'is-nobg' : 'is-card'}`}
                  animate={{ x, y, rotate, scale, opacity }}
                  transition={{ type: 'spring', stiffness: 220, damping: 25, mass: 0.9 }}
                  style={{ zIndex }}
                  onClick={() => {
                    if (!isCenter) setActiveIdx(idx);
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
