import { useEffect } from 'react';
import { X } from 'lucide-react';
import { COMPANY } from '../data/company';
import { useLanguage } from '../context/LanguageContext';

export default function BrochureModal({ open, onClose }) {
  const { lang } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="ccs-brochure-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'hi' ? 'चित्रा क्रॉप साइंस ब्रोशर' : 'Chitra Crop Science Interactive Brochure'}
      onClick={onClose}
    >
      <div className="ccs-brochure-topbar" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="ccs-brochure-close-float"
          onClick={onClose}
          aria-label="Close brochure"
          title="Close"
        >
          <X size={20} />
        </button>
      </div>

      <div className="ccs-brochure-frameless" onClick={(e) => e.stopPropagation()}>
        <iframe
          src={COMPANY.flipbookUrl}
          title="Chitra Crop Science Interactive Brochure"
          allowFullScreen
          allow="clipboard-write"
          loading="lazy"
          style={{ width: '100%', height: '100%', border: 'none', background: 'transparent' }}
        />
      </div>
    </div>
  );
}
