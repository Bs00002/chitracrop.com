import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import { CROP_SOLUTIONS } from '../data/crops';
import { PRODUCTS } from '../data/products';
import { buildGeneralWhatsAppLink } from '../utils/whatsapp';
import { useSiteData } from '../context/SiteDataContext';
import { MessageCircle } from 'lucide-react';

export default function CropSolutionsPage({ onEnquire }) {
  const { crops: CROP_SOLUTIONS, products: PRODUCTS } = useSiteData();
  return (
    <main>
      <SEO
        title="Crop Solutions & Stage-Wise Protection"
        description="Crop-specific nutrition and pest defense schedules for Pomegranate, Groundnut, Cotton, Jeera (Cumin), Wheat, and Vegetables."
        path="/crop-solutions"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>Agronomy &amp; Crop Care</span>
          <h1>Crop Solutions</h1>
          <p>
            Matched biological defense, plant nutrition, and crop protection recommendations for major Indian field and horticultural crops.
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container" style={{ display: 'grid', gap: 36 }}>
          {CROP_SOLUTIONS.map((crop) => {
            const matched = crop.recommendedSlugs
              .map((s) => PRODUCTS.find((p) => p.slug === s))
              .filter(Boolean);
            return (
              <div key={crop.id} className="ccs-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16, marginBottom: 22 }}>
                  <div>
                    <span className="pill-tag soft">{crop.season}</span>
                    <h2 style={{ margin: '8px 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
                      {crop.name}
                    </h2>
                    <p style={{ margin: 0, color: 'var(--muted)', maxWidth: 660 }}>{crop.focus}</p>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignSelf: 'flex-start' }}>
                    {crop.challenges.map((ch) => (
                      <span key={ch} className="ccs-pill" style={{ cursor: 'default' }}>{ch}</span>
                    ))}
                  </div>
                </div>

                <div className="ccs-prod-grid">
                  {matched.map((p) => (
                    <ProductCard key={p.id} product={p} onEnquire={onEnquire} />
                  ))}
                </div>
                <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
                  <a
                    href={buildGeneralWhatsAppLink({
                      crop: crop.name,
                      message: `Please recommend Chitra Crop Science inputs for ${crop.name}.`,
                      sourcePage: '/crop-solutions',
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <MessageCircle size={15} />
                    <span>Enquire for {crop.name} on WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
