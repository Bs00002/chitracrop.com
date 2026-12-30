import { Link } from 'react-router-dom';
import { MessageCircle, ArrowRight } from 'lucide-react';
import { COMPANY } from '../data/company';
import { buildProductWhatsAppLink } from '../utils/whatsapp';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORY_HI } from '../data/translations';

export default function ProductCard({ product, onEnquire }) {
  const { lang, t } = useLanguage();
  const catLabel = lang === 'hi' ? CATEGORY_HI[product.category] || product.category : product.category;

  return (
    <article className="ccs-prod-card">
      <Link to={`/product/${product.slug}`} className="ccs-prod-media" style={{ textDecoration: 'none' }}>
        <span className="ccs-prod-badge">{catLabel}</span>
        {product.image ? (
          <img src={product.image} alt={`${product.name} - Chitra Crop Science`} width={220} height={200} loading="lazy" decoding="async" />
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 16,
              gap: 10,
            }}
          >
            <img src={COMPANY.logo} alt={COMPANY.name} width={64} height={64} loading="lazy" decoding="async" style={{ height: 64, width: 'auto', opacity: 0.9 }} />
            <span style={{ fontWeight: 700, color: 'var(--forest)', fontSize: '0.9rem' }}>
              {product.name}
            </span>
          </div>
        )}
      </Link>

      <div className="ccs-prod-body">
        <Link to={`/product/${product.slug}`} style={{ textDecoration: 'none' }}>
          <h3 className="ccs-prod-title">{product.name}</h3>
        </Link>
        <div className="ccs-prod-tech">
          {product.technicalName || product.activeIngredient || product.subcategory}
        </div>
        {product.overview && (
          <p
            style={{
              margin: '4px 0 0',
              fontSize: '0.8rem',
              color: 'var(--muted)',
              lineHeight: 1.45,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.overview}
          </p>
        )}

        <div className="ccs-prod-actions">
          <Link
            to={`/product/${product.slug}`}
            className="btn btn-outline btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
          >
            <span>{lang === 'hi' ? 'उत्पाद देखें' : 'View Product'}</span>
            <ArrowRight size={14} />
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onEnquire && onEnquire(product)}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
          >
            <MessageCircle size={14} />
            <span>{t.product.enquire}</span>
          </button>
          <a
            href={buildProductWhatsAppLink({
              product,
              sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/products',
            })}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
            title={`WhatsApp enquiry for ${product.name}`}
            aria-label={`WhatsApp enquiry for ${product.name}`}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 10px' }}
          >
            <MessageCircle size={14} />
          </a>
        </div>
      </div>
    </article>
  );
}
