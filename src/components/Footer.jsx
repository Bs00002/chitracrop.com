import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Instagram, Facebook, Linkedin, ExternalLink } from 'lucide-react';
import { COMPANY, CATEGORIES } from '../data/company';

export default function Footer() {
  const year = new Date().getFullYear();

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
                style={{ height: 56, width: 'auto', background: '#fff', borderRadius: 12, padding: 5 }}
              />
              <div>
                <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.12rem', color: '#fff' }}>
                  {COMPANY.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--lime)' }}>{COMPANY.tagline}</div>
              </div>
            </Link>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.55, color: 'rgba(255,255,255,0.78)', margin: '0 0 16px' }}>
              Trusted Indian agri-input manufacturer since {COMPANY.foundedYear} — biological crop defense, plant nutrition &amp; crop protection.
            </p>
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
            </div>
          </div>

          <div>
            <h2 style={{ color: '#fff', fontFamily: 'var(--font-head)', margin: '0 0 14px', fontSize: '1rem' }}>Quick Links</h2>
            <ul>
              <li><Link to="/about">About Chitra Crop Science</Link></li>
              <li><Link to="/products">All Products (147)</Link></li>
              <li><Link to="/crop-solutions">Crop Finder</Link></li>
              <li><Link to="/gallery">Media &amp; Gallery</Link></li>
              <li><Link to="/testimonials">Farmer Reviews</Link></li>
              <li><Link to="/contact">Contact &amp; Enquiry</Link></li>
            </ul>
          </div>

          <div>
            <h2 style={{ color: '#fff', fontFamily: 'var(--font-head)', margin: '0 0 14px', fontSize: '1rem' }}>Product Divisions</h2>
            <ul>
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/products/${cat.slug}`}>{cat.shortName}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 style={{ color: '#fff', fontFamily: 'var(--font-head)', margin: '0 0 14px', fontSize: '1rem' }}>Head Office &amp; Contact</h2>
            <div style={{ display: 'grid', gap: 12, fontSize: '0.9rem', lineHeight: 1.55 }}>
              <a href={COMPANY.address.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: 'rgba(255,255,255,0.82)' }}>
                <MapPin size={17} style={{ color: 'var(--lime)', flexShrink: 0, marginTop: 3 }} />
                <span>{COMPANY.address.full}</span>
              </a>
              <a href={COMPANY.contact.phoneHref} style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'rgba(255,255,255,0.82)' }}>
                <Phone size={16} style={{ color: 'var(--lime)', flexShrink: 0 }} />
                <span>{COMPANY.contact.phoneFormatted}</span>
              </a>
              <a href={`mailto:${COMPANY.contact.email}`} style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'rgba(255,255,255,0.82)' }}>
                <Mail size={16} style={{ color: 'var(--lime)', flexShrink: 0 }} />
                <span>{COMPANY.contact.email}</span>
              </a>
              <a href={`mailto:${COMPANY.contact.secondaryEmail}`} style={{ display: 'flex', gap: 10, alignItems: 'center', color: 'rgba(255,255,255,0.82)' }}>
                <Mail size={16} style={{ color: 'var(--lime)', flexShrink: 0 }} />
                <span>{COMPANY.contact.secondaryEmail}</span>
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
