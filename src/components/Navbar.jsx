import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MessageCircle } from 'lucide-react';
import { COMPANY, buildWhatsAppLink } from '../data/company';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/crop-solutions', label: 'Crop Finder' },
  { to: '/resources', label: 'Knowledge' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/testimonials', label: 'Reviews' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="nav-inner">
          <Link to="/" className="nav-logo" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src={COMPANY.logo} alt={`${COMPANY.name} Logo`} style={{ height: 48, width: 'auto', objectFit: 'contain' }} />
            <span style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '0.98rem', color: 'var(--forest)', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              CHITRA CROP SCIENCE
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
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
            <a
              href={COMPANY.contact.phoneHref}
              className="btn btn-outline btn-sm ccs-hide-tablet"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}
            >
              <Phone size={14} />
              <span>{COMPANY.contact.phoneFormatted}</span>
            </a>
            <a
              href={buildWhatsAppLink('Hello Chitra Crop Science, I would like to enquire about your products.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}
            >
              <MessageCircle size={14} />
              <span>WhatsApp</span>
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
            {NAV_ITEMS.map((item) => (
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
            <a href={COMPANY.contact.phoneHref} className="btn btn-outline btn-block">
              Call: {COMPANY.contact.phoneFormatted}
            </a>
            <a
              href={buildWhatsAppLink('Hello Chitra Crop Science, I have a product enquiry.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-block"
            >
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
