import { useState } from 'react';
import SEO from '../components/SEO';
import { FIELD_REPORTS, VERTICAL_REELS, MEDIA_PHOTOS } from '../data/media';
import { FieldReportCard, FieldReportModal, VerticalReelCard } from '../components/VideoCards';
import { useLanguage } from '../context/LanguageContext';

export default function GalleryPage() {
  const { lang } = useLanguage();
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
          <div className="ccs-grid-2" style={{ marginBottom: 40 }}>
            {FIELD_REPORTS.map((rep) => (
              <FieldReportCard key={rep.id} report={rep} onOpenReport={setActiveReport} />
            ))}
          </div>

          <div className="ccs-reels-grid" style={{ marginBottom: 40 }}>
            {VERTICAL_REELS.map((reel) => (
              <VerticalReelCard key={reel.id} reel={reel} />
            ))}
          </div>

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
      </section>

      <FieldReportModal report={activeReport} onClose={() => setActiveReport(null)} />
    </main>
  );
}
