import { Link } from 'react-router-dom';
import { Award, CheckCircle2, MapPin, Phone, Mail } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY } from '../data/company';

export default function AboutPage() {
  return (
    <main>
      <SEO
        title="About Us | Trusted Indian Agribusiness Since 2008"
        description={`Learn about Chitra Crop Science, founded in 2008 by ${COMPANY.founder} in Ahmedabad, Gujarat.`}
        path="/about"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>Since {COMPANY.foundedYear}</span>
          <h1>About {COMPANY.name}</h1>
          <p>{COMPANY.aboutSummary}</p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-grid-2" style={{ alignItems: 'center', gap: 36 }}>
            <div>
              <div className="ccs-card" style={{ padding: 14 }}>
                <img
                  src="/gallery/team.webp"
                  alt={`${COMPANY.name} Team`}
                  style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 16, display: 'block' }}
                />
                <div style={{ padding: '14px 8px 4px', textAlign: 'center' }}>
                  <strong style={{ fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.08rem' }}>
                    {COMPANY.name}
                  </strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    Led by {COMPANY.founder} • Trusted Since {COMPANY.foundedYear}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <span className="ccs-kicker">Our Story</span>
              <h2 className="ccs-sec-title">Rooted in Trust, Growing Indian Agriculture</h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginTop: 14 }}>
                {COMPANY.story}
              </p>
              <p style={{ color: 'var(--muted)', lineHeight: 1.75 }}>
                From our headquarters at Titanium Square on S G Highway, Ahmedabad, we serve progressive farmers and agricultural dealers across Gujarat, Rajasthan, and India with biological crop defense, bio-fertilizers, organic soil carbon, insecticides, fungicides, herbicides, and plant growth regulators.
              </p>
              <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <MapPin size={18} style={{ color: 'var(--green)', flexShrink: 0 }} />
                  <span>{COMPANY.address.full}</span>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Phone size={18} style={{ color: 'var(--green)', flexShrink: 0 }} />
                  <a href={COMPANY.contact.phoneHref} style={{ color: 'var(--forest)', fontWeight: 700 }}>
                    {COMPANY.contact.phoneFormatted}
                  </a>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Mail size={18} style={{ color: 'var(--green)', flexShrink: 0 }} />
                  <a href={`mailto:${COMPANY.contact.email}`} style={{ color: 'var(--forest)', fontWeight: 700 }}>
                    {COMPANY.contact.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ccs-section ccs-section-alt">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 34px' }}>
            <span className="ccs-kicker">Guiding Principles</span>
            <h2 className="ccs-sec-title">Mission, Vision &amp; Values</h2>
          </div>

          <div className="ccs-grid-3">
            <div className="ccs-card">
              <h3 style={{ margin: '0 0 10px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>Our Mission</h3>
              <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.65 }}>{COMPANY.mission}</p>
            </div>
            <div className="ccs-card">
              <h3 style={{ margin: '0 0 10px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>Our Vision</h3>
              <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.65 }}>{COMPANY.vision}</p>
            </div>
            <div className="ccs-card">
              <h3 style={{ margin: '0 0 10px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>Our Values</h3>
              <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.65 }}>{COMPANY.values}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">Why Partner With Us</span>
              <h2 className="ccs-sec-title">6 Pillars of Chitra Crop Science</h2>
            </div>
            <Link to="/products" className="btn btn-primary">
              Explore Product Catalogue
            </Link>
          </div>
          <div className="ccs-grid-3">
            {COMPANY.strengths.map((s) => (
              <div key={s.title} className="ccs-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <Award size={20} style={{ color: 'var(--green)' }} />
                  <h3 style={{ margin: 0, fontFamily: 'var(--font-head)', fontSize: '1.05rem', color: 'var(--forest)' }}>
                    {s.title}
                  </h3>
                </div>
                <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.6, fontSize: '0.92rem' }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="ccs-card" style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CheckCircle2 size={24} style={{ color: 'var(--green)' }} />
              <div>
                <strong style={{ color: 'var(--forest)' }}>Interested in Dealership or Bulk Supply?</strong>
                <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                  Reach out to our Ahmedabad office for authorized distributor partnerships.
                </div>
              </div>
            </div>
            <Link to="/contact" className="btn btn-primary">Contact Us</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
