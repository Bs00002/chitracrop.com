import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  ShieldCheck,
  Bug,
  Droplets,
  Leaf,
  Award,
  ArrowRight,
  MessageCircle,
  Phone,
  Instagram,
  Facebook,
  Linkedin,
  PlayCircle,
  CheckCircle2,
} from 'lucide-react';
import SEO from '../components/SEO';
import HeroScene from '../components/HeroScene';
import ProductCard from '../components/ProductCard';
import { COMPANY, CATEGORIES, buildWhatsAppLink } from '../data/company';
import { PRODUCTS } from '../data/products';
import { CROP_SOLUTIONS } from '../data/crops';
import { ARTICLES } from '../data/articles';
import { MEDIA_PHOTOS } from '../data/media';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORY_HI } from '../data/translations';

const CAT_ICONS = {
  INSECTICIDE: Bug,
  FUNGICIDE: ShieldCheck,
  HERBICIDE: Leaf,
  PGR: Sprout,
  FERTILIZER: Droplets,
};

export default function HomePage({ onEnquire }) {
  const [selectedCrop, setSelectedCrop] = useState(CROP_SOLUTIONS[0]);
  const { lang, t } = useLanguage();

  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 8);

  const reviews = ARTICLES.filter((a) => a.category === 'review');
  const socialGallery = MEDIA_PHOTOS.slice(0, 6);

  const cropProducts = selectedCrop.recommendedSlugs
    .map((slug) => PRODUCTS.find((p) => p.slug === slug))
    .filter(Boolean);

  return (
    <main>
      <SEO
        title="Bio-Fertilizers, Biological Crop Defense & Plant Nutrition"
        description={COMPANY.aboutSummary}
        path="/"
      />

      {/* Agrumea-Style Editorial Hero with Curved SVG Arc Slider */}
      <HeroScene />

      {/* Company Introduction */}
      <section className="ccs-section">
        <div className="container">
          <div className="ccs-grid-2" style={{ alignItems: 'center', gap: 40 }}>
            <div>
              <div
                style={{
                  borderRadius: 24,
                  overflow: 'hidden',
                  border: '1px solid var(--line)',
                  boxShadow: 'var(--shadow)',
                  background: '#fff',
                }}
              >
                <img
                  src="/media/TEAM.png"
                  alt="Chitra Crop Science Team"
                  style={{ width: '100%', height: 360, objectFit: 'cover', display: 'block' }}
                />
              </div>
            </div>
            <div>
              <span className="ccs-kicker">{t.sections.aboutKicker}</span>
              <h2 className="ccs-sec-title">{t.sections.aboutTitle}</h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.7, margin: '14px 0 18px' }}>
                {COMPANY.story}
              </p>
              <div style={{ display: 'grid', gap: 10, marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 3 }} />
                  <span>
                    <strong>Our Mission:</strong> {COMPANY.mission}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 3 }} />
                  <span>
                    <strong>Our Vision:</strong> {COMPANY.vision}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/about" className="btn btn-primary">
                  {t.sections.readStory}
                </Link>
                <Link to="/contact" className="btn btn-outline">
                  {t.sections.dealerEnquiry}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="ccs-section ccs-section-alt">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{t.sections.catKicker}</span>
              <h2 className="ccs-sec-title">{t.sections.catTitle}</h2>
              <p className="ccs-sec-desc">{t.sections.catDesc}</p>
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
                      <Icon size={24} />
                    </div>
                    <span className="pill-tag soft">{cat.badge}</span>
                  </div>
                  <h3 style={{ margin: '4px 0 0', fontFamily: 'var(--font-head)', fontSize: '1.12rem', color: 'var(--forest)' }}>
                    {catTitle}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.55, flex: 1 }}>
                    {cat.description}
                  </p>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.88rem', color: 'var(--green)' }}>
                    <span>{catTitle}</span>
                    <ArrowRight size={15} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="ccs-section">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{t.sections.featKicker}</span>
              <h2 className="ccs-sec-title">{t.sections.featTitle}</h2>
              <p className="ccs-sec-desc">{t.sections.featDesc}</p>
            </div>
            <Link to="/products" className="btn btn-primary">
              {t.sections.browseAll}
            </Link>
          </div>

          <div className="ccs-prod-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onEnquire={onEnquire} />
            ))}
          </div>
        </div>
      </section>

      {/* Crop Solutions */}
      <section className="ccs-section ccs-section-alt">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{t.sections.cropKicker}</span>
              <h2 className="ccs-sec-title">{t.sections.cropTitle}</h2>
              <p className="ccs-sec-desc">{t.sections.cropDesc}</p>
            </div>
            <Link to="/crop-solutions" className="btn btn-outline">
              {t.sections.allCrops}
            </Link>
          </div>

          <div className="ccs-pill-row" style={{ marginBottom: 24 }}>
            {CROP_SOLUTIONS.map((crop) => (
              <button
                key={crop.id}
                type="button"
                className={`ccs-pill ${selectedCrop.id === crop.id ? 'active' : ''}`}
                onClick={() => setSelectedCrop(crop)}
              >
                {crop.name}
              </button>
            ))}
          </div>

          <div className="ccs-card" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, alignItems: 'center' }}>
              <div>
                <span className="pill-tag soft" style={{ marginBottom: 8 }}>{selectedCrop.season}</span>
                <h3 style={{ margin: '4px 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
                  {selectedCrop.name}
                </h3>
                <p style={{ margin: 0, color: 'var(--muted)' }}>{selectedCrop.focus}</p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {selectedCrop.challenges.map((ch) => (
                  <span key={ch} className="ccs-pill" style={{ background: 'var(--tint-100)', cursor: 'default' }}>
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="ccs-prod-grid">
            {cropProducts.map((product) => (
              <ProductCard key={product.id} product={product} onEnquire={onEnquire} />
            ))}
          </div>
        </div>
      </section>

      {/* Company Strengths */}
      <section className="ccs-section">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{t.sections.advKicker}</span>
              <h2 className="ccs-sec-title">{t.sections.advTitle}</h2>
            </div>
          </div>

          <div className="ccs-grid-3">
            {COMPANY.strengths.map((st, idx) => (
              <div key={st.title} className="ccs-card">
                <div className="ccs-cat-icon" style={{ marginBottom: 14 }}>
                  <Award size={22} />
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--green)', marginBottom: 4 }}>
                  0{idx + 1}
                </div>
                <h3 style={{ margin: '0 0 8px', fontFamily: 'var(--font-head)', fontSize: '1.08rem', color: 'var(--forest)' }}>
                  {st.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Genuine Farmer Reviews */}
      <section className="ccs-section ccs-section-alt">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{t.sections.revKicker}</span>
              <h2 className="ccs-sec-title">{t.sections.revTitle}</h2>
              <p className="ccs-sec-desc">{t.sections.revDesc}</p>
            </div>
            <Link to="/testimonials" className="btn btn-outline">
              {t.sections.allReviews}
            </Link>
          </div>

          <div className="ccs-grid-2">
            {reviews.map((rev) => (
              <article key={rev.id} className="ccs-media-card">
                {rev.videoUrl ? (
                  <video controls preload="metadata" poster={rev.posterUrl}>
                    <source src={rev.videoUrl} type="video/mp4" />
                  </video>
                ) : (
                  <img src={rev.posterUrl} alt={rev.title} loading="lazy" />
                )}
                <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <span className="pill-tag soft" style={{ alignSelf: 'flex-start' }}>
                    Verified Field Review
                  </span>
                  <h3 style={{ margin: 0, fontFamily: 'var(--font-head)', fontSize: '1.06rem', color: 'var(--forest)' }}>
                    {rev.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.55, flex: 1 }}>
                    {rev.excerpt}
                  </p>
                  <Link
                    to={`/resources/${rev.slug}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--green)', textDecoration: 'none' }}
                  >
                    <PlayCircle size={16} />
                    <span>Read Full Field Report</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Social Media & Creatives */}
      <section className="ccs-section">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{t.sections.socialKicker}</span>
              <h2 className="ccs-sec-title">{t.sections.socialTitle}</h2>
              <p className="ccs-sec-desc">
                Follow Chitra Crop Science on Instagram, Facebook, and LinkedIn for seasonal crop advisories, product launches, and farmer stories.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a
                href={COMPANY.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Instagram size={15} /> @chitracropscience
              </a>
              <a
                href={COMPANY.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Facebook size={15} /> Facebook
              </a>
              <a
                href={COMPANY.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Linkedin size={15} /> LinkedIn
              </a>
            </div>
          </div>

          <div className="ccs-grid-3">
            {socialGallery.map((item) => (
              <div key={item.id} className="ccs-media-card">
                <img src={item.src} alt={item.title} loading="lazy" />
                <div style={{ padding: 14 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--green)' }}>
                    {item.category}
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--forest)', fontSize: '0.92rem', marginTop: 2 }}>
                    {item.title}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 26 }}>
            <Link to="/gallery" className="btn btn-primary">
              {t.sections.fullGallery}
            </Link>
          </div>
        </div>
      </section>

      {/* Contact / Enquiry CTA */}
      <section className="ccs-section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div
            style={{
              background: 'linear-gradient(135deg, var(--forest), var(--deep))',
              borderRadius: 28,
              padding: '44px 36px',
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
              <h2 style={{ margin: '8px 0 10px', fontFamily: 'var(--font-head)', fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)', color: '#fff' }}>
                {t.sections.ctaTitle}
              </h2>
              <p style={{ margin: 0, color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
                {t.sections.ctaDesc}
              </p>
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
      </section>
    </main>
  );
}
