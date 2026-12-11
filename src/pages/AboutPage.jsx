import { Link } from 'react-router-dom';
import { Award, CheckCircle2, MapPin, Phone, Mail, ShieldCheck, Building2, FileDown } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY } from '../data/company';
import { useLanguage } from '../context/LanguageContext';

export default function AboutPage() {
  const { lang } = useLanguage();

  return (
    <main>
      <SEO
        title="About Us | Trusted Indian Agribusiness Since 2008"
        description={`Learn about Chitra Crop Science, founded in 2008 by ${COMPANY.founder} in Ahmedabad, Gujarat. ISO 9001:2015 certified, GSTIN 24AARFC8181B1ZF, Udyam MSME UDYAM-GJ-01-0276517.`}
        path="/about"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>
            {lang === 'hi' ? `${COMPANY.foundedYear} से विश्वसनीय` : `Since ${COMPANY.foundedYear}`}
          </span>
          <h1>{lang === 'hi' ? 'चित्रा क्रॉप साइंस के बारे में' : `About ${COMPANY.name}`}</h1>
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
                  width={560}
                  height={360}
                  style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 16, display: 'block' }}
                />
                <div style={{ padding: '14px 8px 4px', textAlign: 'center' }}>
                  <strong style={{ fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.08rem' }}>
                    {COMPANY.name}
                  </strong>
                  <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                    {lang === 'hi'
                      ? `नेतृत्व: ${COMPANY.founder} • ${COMPANY.foundedYear} से विश्वसनीय`
                      : `Led by ${COMPANY.founder} • Trusted Since ${COMPANY.foundedYear}`}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <span className="ccs-kicker">{lang === 'hi' ? 'हमारी कहानी' : 'Our Story'}</span>
              <h2 className="ccs-sec-title">
                {lang === 'hi' ? 'विश्वास की जड़ें, भारतीय कृषि की प्रगति' : 'Rooted in Trust, Growing Indian Agriculture'}
              </h2>
              <p style={{ color: 'var(--muted)', lineHeight: 1.75, marginTop: 14 }}>{COMPANY.story}</p>
              <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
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
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
                <a
                  href={COMPANY.brochurePdf}
                  download="Chitra-Crop-Science-Catalogue.pdf"
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <FileDown size={17} />
                  <span>{lang === 'hi' ? 'उत्पाद कैटलॉग डाउनलोड करें (PDF)' : 'Download Product Brochure (PDF)'}</span>
                </a>
                <Link to="/products" className="btn btn-outline">
                  {lang === 'hi' ? 'सभी उत्पाद देखें' : 'Explore Products'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verified Corporate & Manufacturing Credentials */}
      <section className="ccs-section ccs-section-alt">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto 30px' }}>
            <span className="ccs-kicker">
              {lang === 'hi' ? 'आधिकारिक पंजीकरण और गुणवत्ता' : 'Compliance & Quality Assurance'}
            </span>
            <h2 className="ccs-sec-title">
              {lang === 'hi' ? 'प्रमाणित कॉर्पोरेट और विनिर्माण विवरण' : 'Verified Corporate & Manufacturing Credentials'}
            </h2>
          </div>

          <div className="ccs-grid-3" style={{ marginBottom: 28 }}>
            <div className="ccs-card">
              <div className="ccs-cat-icon" style={{ marginBottom: 12 }}>
                <ShieldCheck size={22} />
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--green)', textTransform: 'uppercase' }}>
                GSTIN
              </div>
              <h3 style={{ margin: '4px 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.15rem' }}>
                {COMPANY.credentials.gstin}
              </h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                {COMPANY.credentials.gstinNote[lang] || COMPANY.credentials.gstinNote.en}
              </p>
            </div>

            <div className="ccs-card">
              <div className="ccs-cat-icon" style={{ marginBottom: 12 }}>
                <Building2 size={22} />
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--green)', textTransform: 'uppercase' }}>
                {lang === 'hi' ? 'उद्यम MSME क्रमांक' : 'Udyam MSME No.'}
              </div>
              <h3 style={{ margin: '4px 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.15rem' }}>
                {COMPANY.credentials.udyam}
              </h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                {COMPANY.credentials.udyamNote[lang] || COMPANY.credentials.udyamNote.en}
              </p>
            </div>

            <div className="ccs-card">
              <div className="ccs-cat-icon" style={{ marginBottom: 12 }}>
                <Award size={22} />
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--green)', textTransform: 'uppercase' }}>
                {lang === 'hi' ? 'गुणवत्ता मानक' : 'Quality Standard'}
              </div>
              <h3 style={{ margin: '4px 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.15rem' }}>
                {COMPANY.credentials.iso}
              </h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                {COMPANY.credentials.isoNote[lang] || COMPANY.credentials.isoNote.en}
              </p>
            </div>
          </div>

          <div className="ccs-grid-3">
            {COMPANY.locations.map((loc) => (
              <div key={loc.id} className="ccs-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <MapPin size={18} style={{ color: 'var(--green)', flexShrink: 0 }} />
                  <strong style={{ fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '0.98rem' }}>
                    {loc.label[lang] || loc.label.en}
                  </strong>
                </div>
                <p style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: '0.88rem', lineHeight: 1.55 }}>
                  {loc.address}
                </p>
                <a
                  href={loc.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--green)' }}
                >
                  {lang === 'hi' ? 'मैप पर देखें →' : 'View on Maps →'}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto 30px' }}>
            <span className="ccs-kicker">{lang === 'hi' ? 'मार्गदर्शक सिद्धांत' : 'Guiding Principles'}</span>
            <h2 className="ccs-sec-title">{lang === 'hi' ? 'मिशन, विज़न और मूल्य' : 'Mission, Vision & Values'}</h2>
          </div>

          <div className="ccs-grid-3">
            <div className="ccs-card">
              <h3 style={{ margin: '0 0 10px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
                {lang === 'hi' ? 'हमारा मिशन' : 'Our Mission'}
              </h3>
              <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.65 }}>{COMPANY.mission}</p>
            </div>
            <div className="ccs-card">
              <h3 style={{ margin: '0 0 10px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
                {lang === 'hi' ? 'हमारा विज़न' : 'Our Vision'}
              </h3>
              <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.65 }}>{COMPANY.vision}</p>
            </div>
            <div className="ccs-card">
              <h3 style={{ margin: '0 0 10px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
                {lang === 'hi' ? 'हमारे मूल्य' : 'Our Values'}
              </h3>
              <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.65 }}>{COMPANY.values}</p>
            </div>
          </div>

          <div className="ccs-card" style={{ marginTop: 32, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <CheckCircle2 size={24} style={{ color: 'var(--green)' }} />
              <div>
                <strong style={{ color: 'var(--forest)' }}>
                  {lang === 'hi' ? 'डीलरशिप या थोक आपूर्ति के लिए संपर्क करें' : 'Interested in Dealership or Bulk Supply?'}
                </strong>
                <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                  {lang === 'hi'
                    ? 'अधिकृत डिस्ट्रीब्यूटर साझेदारी के लिए हमारे अहमदाबाद कार्यालय से जुड़ें।'
                    : 'Reach out to our Ahmedabad corporate office for authorized distributor partnerships.'}
                </div>
              </div>
            </div>
            <Link to="/contact" className="btn btn-primary">
              {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
