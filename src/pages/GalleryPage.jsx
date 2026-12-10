import { useState } from 'react';
import { Instagram, Facebook, Linkedin } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY } from '../data/company';
import { FIELD_REPORTS, VERTICAL_REELS, MEDIA_PHOTOS } from '../data/media';
import { FieldReportCard, FieldReportModal, VerticalReelCard } from '../components/VideoCards';
import { useLanguage } from '../context/LanguageContext';

export default function GalleryPage() {
  const { lang } = useLanguage();
  const [tab, setTab] = useState('all');
  const [activeReport, setActiveReport] = useState(null);

  return (
    <main>
      <SEO
        title="Media, Social Creatives & Video Gallery"
        description="Official Chitra Crop Science product posters, field visit photos, social media creatives, and farmer review reels."
        path="/gallery"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>
            {lang === 'hi' ? 'मीडिया और वीडियो लाइब्रेरी' : 'Visual Library'}
          </span>
          <h1>{lang === 'hi' ? 'मीडिया, रील्स और सोशल गैलरी' : 'Media, Reels & Social Gallery'}</h1>
          <p>
            {lang === 'hi'
              ? 'चित्रा क्रॉप साइंस के खेत दौरे, उत्पाद पोस्टर, सोशल क्रिएटिव्स और किसान रील्स देखें।'
              : 'Explore Chitra Crop Science field reports, vertical product & farmer reels, and official social media creatives.'}
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-filter-bar">
            <div className="ccs-pill-row">
              <button type="button" className={`ccs-pill ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
                {lang === 'hi' ? 'सभी मीडिया' : 'All Media'} ({FIELD_REPORTS.length + VERTICAL_REELS.length + MEDIA_PHOTOS.length})
              </button>
              <button type="button" className={`ccs-pill ${tab === 'reports' ? 'active' : ''}`} onClick={() => setTab('reports')}>
                {lang === 'hi' ? 'फील्ड रिपोर्ट (16:9)' : 'Field Reports (16:9)'} ({FIELD_REPORTS.length})
              </button>
              <button type="button" className={`ccs-pill ${tab === 'reels' ? 'active' : ''}`} onClick={() => setTab('reels')}>
                {lang === 'hi' ? 'वर्टिकल रील्स (9:16)' : 'Vertical Reels (9:16)'} ({VERTICAL_REELS.length})
              </button>
              <button type="button" className={`ccs-pill ${tab === 'photos' ? 'active' : ''}`} onClick={() => setTab('photos')}>
                {lang === 'hi' ? 'फ़ोटो और पोस्टर' : 'Photos & Posters'} ({MEDIA_PHOTOS.length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a href={COMPANY.socials.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Instagram size={14} /> Instagram
              </a>
              <a href={COMPANY.socials.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Facebook size={14} /> Facebook
              </a>
              <a href={COMPANY.socials.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Linkedin size={14} /> LinkedIn
              </a>
            </div>
          </div>

          {(tab === 'all' || tab === 'reports') && (
            <div style={{ marginBottom: 44 }}>
              <h2 className="ccs-sec-title" style={{ marginBottom: 18 }}>
                {lang === 'hi' ? 'किसान फील्ड रिपोर्ट (16:9)' : 'Farmer Field Reports (16:9)'}
              </h2>
              <div className="ccs-grid-2">
                {FIELD_REPORTS.map((rep) => (
                  <FieldReportCard key={rep.id} report={rep} onOpenReport={setActiveReport} />
                ))}
              </div>
            </div>
          )}

          {(tab === 'all' || tab === 'reels') && (
            <div style={{ marginBottom: 44 }}>
              <h2 className="ccs-sec-title" style={{ marginBottom: 18 }}>
                {lang === 'hi' ? 'वर्टिकल किसान और उत्पाद रील्स (9:16)' : 'Vertical Farmer & Product Reels (9:16)'}
              </h2>
              <div className="ccs-reels-grid">
                {VERTICAL_REELS.map((reel) => (
                  <VerticalReelCard key={reel.id} reel={reel} />
                ))}
              </div>
            </div>
          )}

          {(tab === 'all' || tab === 'photos') && (
            <div>
              <h2 className="ccs-sec-title" style={{ marginBottom: 18 }}>
                {lang === 'hi' ? 'खेत की तस्वीरें और सोशल पोस्टर' : 'Field Photos & Social Creatives'}
              </h2>
              <div className="ccs-grid-3">
                {MEDIA_PHOTOS.map((p) => (
                  <div key={p.id} className="ccs-media-card">
                    <img src={p.src} alt={p.title[lang] || p.title.en} width={400} height={240} loading="lazy" decoding="async" />
                    <div style={{ padding: 14 }}>
                      <span className="pill-tag soft" style={{ marginBottom: 6 }}>{p.category}</span>
                      <div style={{ fontWeight: 700, color: 'var(--forest)', fontSize: '0.92rem' }}>
                        {p.title[lang] || p.title.en}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <FieldReportModal report={activeReport} onClose={() => setActiveReport(null)} />
    </main>
  );
}
