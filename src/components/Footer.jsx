import { Link } from 'react-router-dom';
import { Phone, Mail, Instagram, Facebook, Linkedin, ExternalLink, ShieldCheck, Star, MessageCircle } from 'lucide-react';
import { COMPANY, CATEGORIES } from '../data/company';
import { buildGeneralWhatsAppLink } from '../utils/whatsapp';
import { useLanguage } from '../context/LanguageContext';

export default function Footer({ onOpenBrochure }) {
  const year = new Date().getFullYear();
  const { lang } = useLanguage();

  return (
    <footer className="footer" style={{ position: 'relative', background: 'var(--night)', color: 'rgba(255,255,255,0.85)', paddingTop: 92, paddingBottom: 32, marginTop: 64 }}>
      <svg className="footer-wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,30 C320,80 620,0 960,40 C1200,68 1340,22 1440,34 L1440,0 L0,0 Z" fill="var(--bg)" />
      </svg>

      <div className="container">
        <div className="ccs-footer-grid">
          <div>
            <Link to="/" className="footer-logo" style={{ display: 'inline-flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
              <img
                src={COMPANY.logo}
                alt={COMPANY.name}
                width={56}
                height={56}
                style={{ height: 56, width: 'auto', background: '#fff', borderRadius: 12, padding: 5 }}
              />
              <div>
                <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.12rem', color: '#fff' }}>
                  {COMPANY.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--lime)' }}>{COMPANY.tagline}</div>
              </div>
            </Link>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.55, color: 'rgba(255,255,255,0.78)', margin: '0 0 14px' }}>
              {lang === 'hi'
                ? `${COMPANY.foundedYear} से विश्वसनीय भारतीय कृषि-इनपुट निर्माता — जैविक सुरक्षा, पौध पोषण और फसल संरक्षण।`
                : `Trusted Indian agri-input manufacturer since ${COMPANY.foundedYear} — biological crop defense, plant nutrition & crop protection.`}
            </p>

            {/* Verified Corporate & Manufacturing Credentials */}
            <div
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(166,217,74,0.32)',
                borderRadius: 14,
                padding: '10px 12px',
                marginBottom: 16,
                fontSize: '0.78rem',
                lineHeight: 1.55,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--lime)', fontWeight: 700, marginBottom: 4 }}>
                <ShieldCheck size={14} />
                <span>
                  {lang === 'hi' ? 'प्रमाणित कॉर्पोरेट और विनिर्माण विवरण' : 'Verified Corporate & Manufacturing Credentials'}
                </span>
              </div>
              <div>GSTIN: <strong>{COMPANY.credentials.gstin}</strong></div>
              <div>Udyam MSME: <strong>{COMPANY.credentials.udyam}</strong></div>
              <div>{COMPANY.credentials.iso}</div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a href={COMPANY.socials.instagram} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.18)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Instagram size={14} /> Instagram
              </a>
              <a href={COMPANY.socials.facebook} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.18)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Facebook size={14} /> Facebook
              </a>
              <a href={COMPANY.socials.linkedin} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.18)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Linkedin size={14} /> LinkedIn
              </a>
              <a href={COMPANY.socials.indiamart} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ background: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.18)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ExternalLink size={14} /> IndiaMART
              </a>
              <a href={COMPANY.socials.googleReview} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ background: 'rgba(245,158,11,0.2)', borderColor: 'rgba(245,158,11,0.55)', color: '#fde68a', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Star size={14} fill="currentColor" /> {lang === 'hi' ? 'Google रिव्यू दें' : 'Google Review'}
              </a>
              <a
                href={buildGeneralWhatsAppLink({ sourcePage: '/footer' })}
                target="_blank"
                rel="noopener noreferrer"
                className="ccs-pill"
                style={{ background: 'rgba(34,197,94,0.2)', borderColor: 'rgba(34,197,94,0.55)', color: '#bbf7d0', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h2 style={{ color: '#fff', fontFamily: 'var(--font-head)', margin: '0 0 14px', fontSize: '1rem' }}>
              {lang === 'hi' ? 'त्वरित लिंक' : 'Quick Links'}
            </h2>
            <ul>
              <li><Link to="/about">{lang === 'hi' ? 'हमारे बारे में' : 'About Us'}</Link></li>
              <li><Link to="/products">{lang === 'hi' ? 'सभी उत्पाद' : 'Products'}</Link></li>
              <li><Link to="/crop-solutions">{lang === 'hi' ? 'फसल समाधान' : 'Crop Finder'}</Link></li>
              <li><Link to="/gallery">{lang === 'hi' ? 'मीडिया और गैलरी' : 'Gallery'}</Link></li>
              <li><Link to="/testimonials">{lang === 'hi' ? 'किसान समीक्षाएं' : 'Farmer Reviews'}</Link></li>
              <li><Link to="/contact">{lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}</Link></li>
              <li>
                <button
                  type="button"
                  onClick={onOpenBrochure}
                  style={{ background: 'none', border: 'none', padding: 0, color: 'var(--lime)', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}
                >
                  {lang === 'hi' ? 'ब्रोशर' : 'Brochure'}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h2 style={{ color: '#fff', fontFamily: 'var(--font-head)', margin: '0 0 14px', fontSize: '1rem' }}>
              {lang === 'hi' ? 'उत्पाद श्रेणियां' : 'Product Divisions'}
            </h2>
            <ul>
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/products/${cat.slug}`}>{cat.shortName}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 style={{ color: '#fff', fontFamily: 'var(--font-head)', margin: '0 0 14px', fontSize: '1rem' }}>
              {lang === 'hi' ? 'संपर्क' : 'Contact'}
            </h2>
            <div style={{ display: 'grid', gap: 12, fontSize: '0.86rem', lineHeight: 1.55 }}>
              <a href={COMPANY.contact.phoneHref} style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#fff', fontWeight: 700, textDecoration: 'none' }}>
                <Phone size={15} style={{ color: 'var(--lime)', flexShrink: 0 }} />
                <span>{COMPANY.contact.phoneFormatted}</span>
              </a>
              <a href={`mailto:${COMPANY.contact.email}`} style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#fff', textDecoration: 'none' }}>
                <Mail size={15} style={{ color: 'var(--lime)', flexShrink: 0 }} />
                <span>{COMPANY.contact.email}</span>
              </a>
              <div style={{ marginTop: 6, borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(166,217,74,0.32)' }}>
                <iframe
                  title="Chitra Crop Science Location Map"
                  src="https://maps.google.com/maps?q=Titanium%20Square%2C%20Thaltej%20Cross%20Road%2C%20Ahmedabad%2C%20Gujarat%20380054&t=&z=14&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="150"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                href={COMPANY.address.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '0.8rem', color: 'var(--lime)', fontWeight: 700, textDecoration: 'none' }}
              >
                {lang === 'hi' ? 'Google Maps में खोलें →' : 'Open in Google Maps →'}
              </a>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 38,
            paddingTop: 20,
            borderTop: '1px solid rgba(255,255,255,0.12)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            fontSize: '0.84rem',
            color: 'rgba(255,255,255,0.68)',
          }}
        >
          <span>© {year} {COMPANY.name}. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 18 }}>
            <Link to="/privacy-policy" style={{ color: 'rgba(255,255,255,0.75)' }}>Privacy Policy</Link>
            <Link to="/terms" style={{ color: 'rgba(255,255,255,0.75)' }}>Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
