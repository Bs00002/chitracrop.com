import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, MessageCircle, BookOpen } from 'lucide-react';
import { COMPANY, buildWhatsAppLink } from '../data/company';
import { useLanguage } from '../context/LanguageContext';

export default function BrochureModal({ open, onClose }) {
  const { lang } = useLanguage();
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const pages = COMPANY.brochurePages || [];
  const total = pages.length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (!COMPANY.flipbookUrl && total > 0) {
        if (e.key === 'ArrowRight') setPageIdx((p) => Math.min(total - 1, p + 1));
        if (e.key === 'ArrowLeft') setPageIdx((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, total]);

  useEffect(() => {
    if (open) {
      setPageIdx(0);
      setZoom(1);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="ccs-brochure-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'hi' ? 'चित्रा क्रॉप साइंस ब्रोशर' : 'Chitra Crop Science Interactive Brochure'}
      onClick={onClose}
    >
      <div className="ccs-brochure-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header Bar */}
        <div className="ccs-brochure-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <BookOpen size={18} style={{ color: 'var(--lime)' }} />
            <strong style={{ fontFamily: 'var(--font-head)', color: '#fff', fontSize: '1rem' }}>
              {lang === 'hi' ? 'चित्रा क्रॉप साइंस — इंटरैक्टिव ब्रोशर' : 'Chitra Crop Science — Interactive Brochure'}
            </strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!COMPANY.flipbookUrl && (
              <button
                type="button"
                className="ccs-brochure-icon-btn"
                onClick={() => setZoom((z) => (z === 1 ? 1.45 : 1))}
                aria-label={zoom === 1 ? 'Zoom in' : 'Zoom out'}
                title={zoom === 1 ? 'Zoom in' : 'Reset zoom'}
              >
                {zoom === 1 ? <ZoomIn size={17} /> : <ZoomOut size={17} />}
              </button>
            )}
            <button
              type="button"
              className="ccs-brochure-icon-btn"
              onClick={onClose}
              aria-label="Close brochure"
              title="Close"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        {/* Flipbook Viewport */}
        <div className="ccs-brochure-body">
          {COMPANY.flipbookUrl ? (
            <iframe
              src={COMPANY.flipbookUrl}
              title="Chitra Crop Science Interactive Brochure"
              allowFullScreen
              allow="clipboard-write"
              loading="lazy"
              style={{ width: '100%', height: '100%', border: 'none', borderRadius: 12 }}
            />
          ) : (
            <div className="ccs-flipbook-stage">
              <button
                type="button"
                className="ccs-flip-arrow"
                disabled={pageIdx === 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={22} />
              </button>

              <div
                className="ccs-flip-viewport"
                onContextMenu={(e) => e.preventDefault()}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={pageIdx}
                    initial={{ opacity: 0, rotateY: -14, scale: 0.98 }}
                    animate={{ opacity: 1, rotateY: 0, scale: zoom }}
                    exit={{ opacity: 0, rotateY: 14, scale: 0.98 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                    className="ccs-flip-page"
                  >
                    <img
                      src={pages[pageIdx]}
                      alt={`Chitra Crop Science Brochure Page ${pageIdx + 1}`}
                      draggable={false}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                className="ccs-flip-arrow"
                disabled={pageIdx >= total - 1}
                onClick={() => setPageIdx((p) => Math.min(total - 1, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight size={22} />
              </button>
            </div>
          )}
        </div>

        {/* Footer CTA Bar */}
        <div className="ccs-brochure-foot">
          {!COMPANY.flipbookUrl && (
            <span style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.86rem', fontWeight: 600 }}>
              {lang === 'hi' ? `पेज ${pageIdx + 1} / ${total}` : `Page ${pageIdx + 1} of ${total}`}
            </span>
          )}
          <a
            href={buildWhatsAppLink('Hello Chitra Crop Science, I viewed the interactive brochure and would like to request the official price list.')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginLeft: 'auto' }}
          >
            <MessageCircle size={16} />
            <span>
              {lang === 'hi'
                ? 'व्हाट्सएप पर आधिकारिक मूल्य सूची मांगें'
                : 'Request Official Price List on WhatsApp'}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
