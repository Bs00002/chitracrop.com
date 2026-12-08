import { Link } from 'react-router-dom';
import { PlayCircle, MapPin } from 'lucide-react';
import SEO from '../components/SEO';
import { ARTICLES } from '../data/articles';

const VERIFIED_FARMER_LOCATIONS = {
  'review-ccs-303-bagoda': 'Bagoda, Rajasthan • Pomegranate Orchard',
  'review-karmiramji-pomegranate': 'Gudamalani (Barmer), Rajasthan • Pomegranate',
  'review-chenaramji-honeybee': 'Ramdev Agro Kendra • Pollination & Fruit Set',
  'review-subhashji-groundnut': 'Meghava • Groundnut Field',
};

export default function TestimonialsPage() {
  const reviews = ARTICLES.filter((a) => a.category === 'review');

  return (
    <main>
      <SEO
        title="Verified Farmer Reviews & Field Testimonials"
        description="Genuine documented farmer reviews and field video testimonials from Chitra Crop Science growers."
        path="/testimonials"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>Authentic Field Feedback</span>
          <h1>Farmer Reviews &amp; Testimonials</h1>
          <p>
            Documented field reviews and video testimonials from progressive farmers using CCS-303, Flower Plus, Welcome Honey Bee, and CCS-CARB ULTRA.
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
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
                <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: 'var(--green)' }}>
                    <MapPin size={15} />
                    <span>{VERIFIED_FARMER_LOCATIONS[rev.id] || 'Verified Field Review'}</span>
                  </div>
                  <h2 style={{ margin: 0, fontFamily: 'var(--font-head)', fontSize: '1.15rem', color: 'var(--forest)' }}>
                    {rev.title}
                  </h2>
                  <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.6, flex: 1 }}>
                    {rev.excerpt}
                  </p>
                  <Link
                    to={`/resources/${rev.slug}`}
                    className="btn btn-primary btn-sm"
                    style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <PlayCircle size={15} /> Read Full Field Report
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
