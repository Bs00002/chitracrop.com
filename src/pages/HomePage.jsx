import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sprout,
  ShieldCheck,
  Bug,
  Droplets,
  Leaf,
  Award,
  FlaskConical,
  Headphones,
  ArrowRight,
  MessageCircle,
  Phone,
  Instagram,
  Facebook,
  Linkedin,
  BookOpen,
  Star,
} from 'lucide-react';
import SEO from '../components/SEO';
import HeroScene from '../components/HeroScene';
import ProductCard from '../components/ProductCard';
import { FieldReportCard, FieldReportModal, VerticalReelCard } from '../components/VideoCards';
import { COMPANY, CATEGORIES, buildWhatsAppLink } from '../data/company';
import { PRODUCTS } from '../data/products';
import { CROP_SOLUTIONS } from '../data/crops';
import { FIELD_REPORTS, VERTICAL_REELS } from '../data/media';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORY_HI, HOME_STREAMLINED } from '../data/translations';

const CAT_ICONS = {
  INSECTICIDE: Bug,
  FUNGICIDE: ShieldCheck,
  HERBICIDE: Leaf,
  PGR: Sprout,
  FERTILIZER: Droplets,
};

const ADV_ICONS = [Award, Sprout, FlaskConical, Headphones];

const CROP_PILLS = [
  { id: 'all', en: 'All Flagship', hi: 'सभी प्रमुख उत्पाद' },
  { id: 'pomegranate', en: 'Pomegranate', hi: 'अनार' },
  { id: 'groundnut', en: 'Groundnut', hi: 'मूंगफली' },
  { id: 'cotton', en: 'Cotton', hi: 'कपास' },
  { id: 'cumin', en: 'Jeera (Cumin)', hi: 'जीरा' },
  { id: 'vegetables', en: 'Vegetables', hi: 'सब्जियां' },
];

const revealProps = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 'some' },
  transition: { duration: 0.4, ease: 'easeOut' },
};

export default function HomePage({ onEnquire, onOpenBrochure }) {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [activeReport, setActiveReport] = useState(null);
  const { lang, t } = useLanguage();
  const hs = HOME_STREAMLINED[lang] || HOME_STREAMLINED.en;

  const displayedProducts =
    selectedFilter === 'all'
      ? PRODUCTS.filter((p) => p.featured).slice(0, 4)
      : (CROP_SOLUTIONS.find((c) => c.id === selectedFilter)?.recommendedSlugs || [])
          .map((slug) => PRODUCTS.find((p) => p.slug === slug))
          .filter(Boolean)
          .slice(0, 4);

  const selectedCropObj = CROP_SOLUTIONS.find((c) => c.id === selectedFilter);
  const topReports = FIELD_REPORTS.slice(0, 2);
  const topReels = VERTICAL_REELS.slice(0, 4);

  return (
    <main>
      <SEO
        title="Bio-Fertilizers, Biological Crop Defense & Plant Nutrition"
        description={COMPANY.aboutSummary}
        path="/"
      />

      {/* Two-Layer Olive-Green Macro Video Hero + Curved SVG Arc Slider */}
      <HeroScene />

      {/* Sleek 4-Column Advantage Highlight Bar */}
      <motion.section className="ccs-adv-strip" aria-label="Chitra Crop Science Advantages" {...revealProps}>
        <div className="container">
          <h2 className="ccs-sr-only">{t.sections.advTitle}</h2>
          <div className="ccs-grid-4">
            {hs.advBar.map((item, idx) => {
              const Icon = ADV_ICONS[idx] || Award;
              return (
                <div key={item.title} className="ccs-adv-item">
                  <div className="ccs-cat-icon" style={{ flexShrink: 0 }}>
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 style={{ margin: '0 0 4px', fontFamily: 'var(--font-head)', fontSize: '0.98rem', color: 'var(--forest)' }}>
                      {item.title}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Unified Crop Solutions & Flagship Formulations */}
      <motion.section className="ccs-section" {...revealProps}>
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{hs.unifiedKicker}</span>
              <h2 className="ccs-sec-title">{hs.unifiedTitle}</h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                onClick={onOpenBrochure}
                className="btn btn-outline"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <BookOpen size={16} />
                <span>{lang === 'hi' ? 'ब्रोशर' : 'Brochure'}</span>
              </button>
              <Link
                to="/products"
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <span>{hs.exploreCatalogue}</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="ccs-pill-row" style={{ marginBottom: 22 }}>
            {CROP_PILLS.map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`ccs-pill ${selectedFilter === pill.id ? 'active' : ''}`}
                onClick={() => setSelectedFilter(pill.id)}
              >
                {lang === 'hi' ? `${pill.hi} (${pill.en})` : `${pill.en} / ${pill.hi}`}
              </button>
            ))}
          </div>

          {selectedCropObj && (
            <div className="ccs-card" style={{ marginBottom: 22, padding: '16px 22px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                <div>
                  <strong style={{ color: 'var(--forest)', fontFamily: 'var(--font-head)' }}>
                    {selectedCropObj.name}
                  </strong>
                  <span style={{ color: 'var(--muted)', marginLeft: 10, fontSize: '0.9rem' }}>
                    {selectedCropObj.focus}
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedCropObj.challenges.map((ch) => (
                    <span key={ch} className="pill-tag soft">{ch}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="ccs-grid-4">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} onEnquire={onEnquire} />
            ))}
          </div>
        </div>
      </motion.section>

      {/* Product Divisions */}
      <motion.section className="ccs-section ccs-section-alt" {...revealProps}>
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{t.sections.catKicker}</span>
              <h2 className="ccs-sec-title">{t.sections.catTitle}</h2>
            </div>
            <Link to="/products" className="btn btn-outline">
              {t.sections.viewAllCats}
            </Link>
          </div>

          <div className="ccs-cat-grid">
            {CATEGORIES.map((cat) => {
              const Icon = CAT_ICONS[cat.id] || Sprout;
              const catTitle = lang === 'hi' ? CATEGORY_HI[cat.id] || cat.shortName : cat.shortName;
              return (
                <Link key={cat.id} to={`/products/${cat.slug}`} className="ccs-cat-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div className="ccs-cat-icon">
                      <Icon size={22} />
                    </div>
                    <span className="pill-tag soft">{cat.badge}</span>
                  </div>
                  <h3 style={{ margin: '4px 0 0', fontFamily: 'var(--font-head)', fontSize: '1.08rem', color: 'var(--forest)' }}>
                    {catTitle}
                  </h3>
                </Link>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Field Proof & Farmer Results (3 Clean Real Field/Team Photos + Video Reviews) */}
      <motion.section className="ccs-section" {...revealProps}>
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{hs.fieldProofKicker}</span>
              <h2 className="ccs-sec-title">{hs.fieldProofTitle}</h2>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a
                href={COMPANY.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Instagram size={14} /> @chitracropscience
              </a>
              <a
                href={COMPANY.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Facebook size={14} /> Facebook
              </a>
              <a
                href={COMPANY.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Linkedin size={14} /> LinkedIn
              </a>
            </div>
          </div>

          <div className="ccs-grid-3" style={{ marginBottom: 28 }}>
            {hs.fieldCards.map((card) => (
              <div key={card.src} className="ccs-media-card">
                <img src={card.src} alt={card.title} width={400} height={240} loading="lazy" decoding="async" />
                <div style={{ padding: 16 }}>
                  <span className="pill-tag soft" style={{ marginBottom: 6 }}>{card.tag}</span>
                  <div style={{ fontWeight: 700, color: 'var(--forest)', fontSize: '0.95rem', marginTop: 4 }}>
                    {card.title}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="ccs-grid-2" style={{ marginBottom: 32 }}>
            {topReports.map((rep) => (
              <FieldReportCard key={rep.id} report={rep} onOpenReport={setActiveReport} />
            ))}
          </div>

          <div className="ccs-sec-head" style={{ marginBottom: 18 }}>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.35rem' }}>
              {lang === 'hi' ? 'किसान और उत्पाद रील्स (9:16)' : 'Featured Farmer & Product Reels'}
            </h3>
            <Link to="/gallery" className="btn btn-outline btn-sm">
              {lang === 'hi' ? 'सभी रील्स देखें' : 'View All Reels'}
            </Link>
          </div>

          <div className="ccs-reels-grid">
            {topReels.map((reel) => (
              <VerticalReelCard key={reel.id} reel={reel} />
            ))}
          </div>

          {/* Prominent Google Review Ask Banner */}
          <div
            className="ccs-card"
            style={{
              marginTop: 32,
              background: 'linear-gradient(135deg, #fffbeb 0%, #f4f9ec 100%)',
              border: '1px solid #d9e8c3',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <div style={{ maxWidth: 640 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#f59e0b', marginBottom: 6 }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={18} fill="#f59e0b" stroke="#f59e0b" />
                ))}
                <span style={{ marginLeft: 6, fontSize: '0.82rem', fontWeight: 800, color: 'var(--forest)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {lang === 'hi' ? 'Google पर रेटिंग दें' : 'Share Your Experience on Google'}
                </span>
              </div>
              <h3 style={{ margin: '2px 0 6px', fontFamily: 'var(--font-head)', fontSize: '1.25rem', color: 'var(--forest)' }}>
                {lang === 'hi'
                  ? 'क्या आपने चित्रा क्रॉप साइंस के उत्पाद उपयोग किए हैं? अपना Google रिव्यू दें!'
                  : 'Used Chitra Crop Science Products? Leave Us a Google Review!'}
              </h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem' }}>
                {lang === 'hi'
                  ? 'आपका एक 5-स्टार रिव्यू अन्य किसानों को भरोसेमंद फसल समाधान चुनने में मदद करता है।'
                  : 'Your 5-star review helps fellow farmers across India choose trusted crop solutions.'}
              </p>
            </div>
            <a
              href={COMPANY.socials.googleReview}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-lg"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Star size={18} fill="currentColor" />
              <span>{lang === 'hi' ? 'Google रिव्यू लिखें' : 'Write a Google Review'}</span>
            </a>
          </div>
        </div>
      </motion.section>

      <FieldReportModal report={activeReport} onClose={() => setActiveReport(null)} />

      {/* Contact / Enquiry CTA */}
      <motion.section className="ccs-section" style={{ paddingTop: 10 }} {...revealProps}>
        <div className="container">
          <div
            style={{
              background: 'linear-gradient(135deg, var(--forest), var(--deep))',
              borderRadius: 28,
              padding: '42px 34px',
              color: '#fff',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <div style={{ maxWidth: 620 }}>
              <span style={{ color: 'var(--lime)', fontWeight: 700, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                {t.sections.ctaKicker}
              </span>
              <h2 style={{ margin: '8px 0 0', fontFamily: 'var(--font-head)', fontSize: 'clamp(1.45rem, 2.7vw, 2.1rem)', color: '#fff' }}>
                {t.sections.ctaTitle}
              </h2>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a
                href={buildWhatsAppLink('Hello Chitra Crop Science, I would like to enquire about your products / dealership.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-lg"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <MessageCircle size={18} /> {t.sections.whatsappNow}
              </a>
              <a
                href={COMPANY.contact.phoneHref}
                className="btn btn-outline btn-lg"
                style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.35)', display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Phone size={18} /> {COMPANY.contact.phoneFormatted}
              </a>
            </div>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
