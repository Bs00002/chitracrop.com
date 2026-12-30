import SEO from '../components/SEO';
import { VERTICAL_REELS, MEDIA_PHOTOS } from '../data/media';
import { VerticalReelCard } from '../components/VideoCards';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';

const RATAN_GOLD_REEL = {
  id: 'reel-ratan-gold',
  video: '/videos/ratan-gold-spotlight.mp4',
  poster: '/gallery/poster-ratangold.webp',
  tag: { en: 'Ratan Gold', hi: 'रतन गोल्ड' },
  title: {
    en: 'Ratan Gold — Root & Crop Vigour Animation',
    hi: 'रतन गोल्ड — जड़ विकास और फसल ऊर्जा एनीमेशन',
  },
};

export default function GalleryPage() {
  const { lang } = useLanguage();
  const { photos: MEDIA_PHOTOS } = useSiteData();

  const galleryReels = [
    RATAN_GOLD_REEL,
    ...VERTICAL_REELS.filter(
      (r) => !r.id.startsWith('reel-farmer-') && !r.id.startsWith('reel-spotlight-')
    ),
  ];

  return (
    <main>
      <SEO
        title="Media, Product Reels & Social Gallery"
        description="Official Chitra Crop Science product animation videos, brand reels, field visit photos, and social media creatives."
        path="/gallery"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <h1>{lang === 'hi' ? 'मीडिया, उत्पाद रील्स और गैलरी' : 'Media, Product Reels & Gallery'}</h1>
          <p>
            {lang === 'hi'
              ? 'चित्रा क्रॉप साइंस के उत्पाद एनीमेशन वीडियो, ब्रांड रील्स, खेत तस्वीरें और सोशल क्रिएटिव्स देखें।'
              : 'Explore Chitra Crop Science product animation videos, brand reels, field photos, and official social creatives.'}
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-reels-grid" style={{ marginBottom: 40 }}>
            {galleryReels.map((reel) => (
              <VerticalReelCard key={reel.id} reel={reel} />
            ))}
          </div>

          <div className="ccs-grid-3">
            {MEDIA_PHOTOS.map((p) => (
              <div key={p.id} className="ccs-media-card">
                <img
                  src={p.src}
                  alt={p.title[lang] || p.title.en}
                  width={400}
                  height={240}
                  loading="lazy"
                  decoding="async"
                />
                <div style={{ padding: 14 }}>
                  <span className="pill-tag soft" style={{ marginBottom: 6 }}>
                    {p.category}
                  </span>
                  <div style={{ fontWeight: 700, color: 'var(--forest)', fontSize: '0.92rem' }}>
                    {p.title[lang] || p.title.en}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
