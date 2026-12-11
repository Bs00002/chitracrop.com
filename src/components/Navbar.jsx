import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MessageCircle, FileDown } from 'lucide-react';
import { COMPANY, buildWhatsAppLink } from '../data/company';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { lang, setLang, t } = useLanguage();

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/about', label: t.nav.about },
    { to: '/products', label: t.nav.products },
    { to: '/crop-solutions', label: t.nav.cropFinder },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/testimonials', label: t.nav.reviews },
    { to: '/contact', label: t.nav.contact },
  ];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const LangToggle = () => (
    <div className="ccs-lang-toggle" role="group" aria-label="Language switch">
      <button
        type="button"
        className={`ccs-lang-btn ${lang === 'en' ? 'active' : ''}`}
        aria-label="Switch to English"
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={`ccs-lang-btn ${lang === 'hi' ? 'active' : ''}`}
        aria-label="हिंदी में बदलें"
        aria-pressed={lang === 'hi'}
        onClick={() => setLang('hi')}
      >
        हिंदी
      </button>
    </div>
  );

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="nav-inner">
          <Link to="/" className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src={COMPANY.logo} alt={`${COMPANY.name} Logo`} width={48} height={48} style={{ height: 48, width: 'auto', objectFit: 'contain' }} />
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '0.96rem', color: 'var(--forest)', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              CHITRA CROP SCIENCE
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `ccs-nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <LangToggle />
            <a
              href={COMPANY.brochurePdf}
              download="Chitra-Crop-Science-Catalogue.pdf"
              className="btn btn-primary btn-sm ccs-hide-tablet"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}
              title={lang === 'hi' ? 'उत्पाद कैटलॉग डाउनलोड करें (PDF)' : 'Download Product Brochure (PDF)'}
            >
              <FileDown size={14} />
              <span>{lang === 'hi' ? 'कैटलॉग PDF' : 'Brochure PDF'}</span>
            </a>
            <a
              href={COMPANY.contact.phoneHref}
              className="btn btn-outline btn-sm ccs-hide-tablet"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}
            >
              <Phone size={14} />
              <span>{COMPANY.contact.phoneFormatted}</span>
            </a>
            <button
              type="button"
              className="ccs-mobile-toggle"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="ccs-mobile-drawer" onClick={() => setMobileOpen(false)}>
          <div className="ccs-mobile-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <strong style={{ fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
                Chitra Crop Science
              </strong>
              <button
                type="button"
                className="ccs-mobile-toggle"
                style={{ display: 'inline-flex' }}
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <div style={{ marginBottom: 8 }}>
              <LangToggle />
            </div>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `ccs-nav-link ${isActive ? 'active' : ''}`}
                style={{ padding: '12px 14px', borderRadius: 12 }}
              >
                {item.label}
              </NavLink>
            ))}
            <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '10px 0' }} />
            <a
              href={COMPANY.brochurePdf}
              download="Chitra-Crop-Science-Catalogue.pdf"
              className="btn btn-outline btn-block"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              <FileDown size={16} />
              <span>{lang === 'hi' ? 'उत्पाद कैटलॉग डाउनलोड करें (PDF)' : 'Download Product Brochure (PDF)'}</span>
            </a>
            <a href={COMPANY.contact.phoneHref} className="btn btn-outline btn-block">
              {t.nav.call}: {COMPANY.contact.phoneFormatted}
            </a>
            <a
              href={buildWhatsAppLink('Hello Chitra Crop Science, I have a product enquiry.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-block"
            >
              {t.nav.whatsapp}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
