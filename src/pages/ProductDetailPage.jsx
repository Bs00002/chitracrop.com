import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MessageCircle,
  Phone,
  Mail,
  CheckCircle2,
  Package,
  Sprout,
  ShieldAlert,
} from 'lucide-react';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import { COMPANY, CATEGORIES, buildWhatsAppLink } from '../data/company';
import { PRODUCTS } from '../data/products';

export default function ProductDetailPage({ onEnquire }) {
  const { slug } = useParams();
  const product = PRODUCTS.find((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!product) {
    return (
      <main className="ccs-section">
        <div className="container" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <h1 style={{ fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>Product Not Found</h1>
          <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
            The requested product could not be found in the Chitra Crop Science catalogue.
          </p>
          <Link to="/products" className="btn btn-primary">
            Browse All Products
          </Link>
        </div>
      </main>
    );
  }

  const categoryObj = CATEGORIES.find((c) => c.id === product.category);
  const related = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  ).slice(0, 4);

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.overview || product.description,
    brand: {
      '@type': 'Brand',
      name: COMPANY.name,
    },
    category: product.category,
    ...(product.image ? { image: `${COMPANY.domain}${product.image}` } : {}),
  };

  return (
    <main>
      <SEO
        title={product.seoTitle || `${product.name} — ${product.category}`}
        description={product.seoDescription || product.overview || product.description}
        path={`/product/${product.slug}`}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      <section className="ccs-section" style={{ paddingTop: 'calc(var(--nav-h) + 34px)' }}>
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 22, fontSize: '0.88rem' }}>
            <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--green)', fontWeight: 700, textDecoration: 'none' }}>
              <ArrowLeft size={16} /> Back to Catalogue
            </Link>
            <span style={{ color: 'var(--muted)' }}>/</span>
            {categoryObj && (
              <>
                <Link to={`/products/${categoryObj.slug}`} style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>
                  {categoryObj.shortName}
                </Link>
                <span style={{ color: 'var(--muted)' }}>/</span>
              </>
            )}
            <span style={{ color: 'var(--forest)', fontWeight: 700 }}>{product.name}</span>
          </div>

          <div className="ccs-grid-2" style={{ gap: 36, alignItems: 'start' }}>
            {/* Product Image */}
            <div
              className="ccs-card"
              style={{
                background: 'linear-gradient(180deg, var(--tint-50), var(--tint-200))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 420,
                padding: 28,
              }}
            >
              {product.image ? (
                <img
                  src={product.image}
                  alt={`${product.name} - ${COMPANY.name}`}
                  style={{ maxWidth: '100%', maxHeight: 380, objectFit: 'contain' }}
                />
              ) : (
                <div style={{ textAlign: 'center', padding: 24 }}>
                  <img src={COMPANY.logo} alt={COMPANY.name} style={{ height: 96, marginBottom: 14 }} />
                  <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.3rem', color: 'var(--forest)' }}>
                    {product.name}
                  </div>
                  <div style={{ color: 'var(--green)', fontWeight: 600 }}>{product.category}</div>
                </div>
              )}
            </div>

            {/* Product Specifications & Enquiry */}
            <div>
              <span className="pill-tag soft" style={{ marginBottom: 10 }}>
                {product.subcategory || product.category}
              </span>
              <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', color: 'var(--forest)', margin: '6px 0 8px' }}>
                {product.name}
              </h1>
              {(product.technicalName || product.activeIngredient) && (
                <div style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--green)', marginBottom: 14 }}>
                  {product.technicalName || product.activeIngredient}
                </div>
              )}

              <p style={{ color: 'var(--muted)', lineHeight: 1.7, margin: '0 0 22px' }}>
                {product.description || product.overview}
              </p>

              {/* Spec Table */}
              <div className="ccs-card" style={{ padding: 18, marginBottom: 22, background: 'var(--tint-50)' }}>
                <div style={{ display: 'grid', gap: 10, fontSize: '0.92rem' }}>
                  {product.category && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
                      <strong style={{ color: 'var(--forest)' }}>Category</strong>
                      <span>{product.category}</span>
                    </div>
                  )}
                  {product.formulation && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
                      <strong style={{ color: 'var(--forest)' }}>Formulation</strong>
                      <span>{product.formulation}</span>
                    </div>
                  )}
                  {product.composition && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
                      <strong style={{ color: 'var(--forest)' }}>Composition</strong>
                      <span style={{ textAlign: 'right' }}>{product.composition}</span>
                    </div>
                  )}
                  {product.applicationMethod && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
                      <strong style={{ color: 'var(--forest)' }}>Application Method</strong>
                      <span>{product.applicationMethod}</span>
                    </div>
                  )}
                  {product.dose && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                      <strong style={{ color: 'var(--forest)' }}>Recommended Dosage</strong>
                      <span style={{ textAlign: 'right' }}>{product.dose}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Pack Sizes */}
              {product.packSizes?.length > 0 && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, color: 'var(--forest)', marginBottom: 8, fontSize: '0.92rem' }}>
                    <Package size={16} /> Available Pack Sizes
                  </div>
                  <div className="ccs-pill-row">
                    {product.packSizes.map((sz) => (
                      <span key={sz} className="ccs-pill" style={{ cursor: 'default' }}>
                        {sz}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Enquiry CTAs (No Prices Displayed) */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => onEnquire && onEnquire(product)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <MessageCircle size={18} />
                  <span>Enquire for {product.name}</span>
                </button>
                <a
                  href={buildWhatsAppLink(`Hello Chitra Crop Science, I would like information and availability for ${product.name}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-lg"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <MessageCircle size={18} /> WhatsApp Direct
                </a>
                <a
                  href={COMPANY.contact.phoneHref}
                  className="btn btn-outline btn-lg"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Phone size={18} /> Call
                </a>
                <a
                  href={`mailto:${COMPANY.contact.email}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}`}
                  className="btn btn-outline btn-lg"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Mail size={18} /> Email
                </a>
              </div>
            </div>
          </div>

          {/* Detailed Agronomic Sections */}
          <div className="ccs-grid-3" style={{ marginTop: 36 }}>
            {product.targetCrops?.length > 0 && (
              <div className="ccs-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.05rem' }}>
                  <Sprout size={18} style={{ color: 'var(--green)' }} /> Suitable Crops
                </h3>
                <div className="ccs-pill-row">
                  {product.targetCrops.map((crop) => (
                    <span key={crop} className="ccs-pill" style={{ cursor: 'default' }}>{crop}</span>
                  ))}
                </div>
              </div>
            )}

            {product.targetPests?.length > 0 && (
              <div className="ccs-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.05rem' }}>
                  <ShieldAlert size={18} style={{ color: 'var(--green)' }} /> Target Pests / Uses
                </h3>
                <div className="ccs-pill-row">
                  {product.targetPests.map((t) => (
                    <span key={t} className="ccs-pill" style={{ cursor: 'default' }}>{t}</span>
                  ))}
                </div>
              </div>
            )}

            {product.keyBenefits?.length > 0 && (
              <div className="ccs-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.05rem' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--green)' }} /> Key Benefits
                </h3>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 7, color: 'var(--muted)', fontSize: '0.9rem' }}>
                  {product.keyBenefits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* FAQs */}
          {product.faqs?.length > 0 && (
            <div className="ccs-card" style={{ marginTop: 28 }}>
              <h2 style={{ margin: '0 0 16px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.25rem' }}>
                Frequently Asked Questions
              </h2>
              <div style={{ display: 'grid', gap: 14 }}>
                {product.faqs.map((faq, idx) => (
                  <div key={idx} style={{ borderBottom: idx < product.faqs.length - 1 ? '1px solid var(--line)' : 'none', paddingBottom: 12 }}>
                    <strong style={{ display: 'block', color: 'var(--forest)', marginBottom: 4 }}>
                      {faq.question}
                    </strong>
                    <span style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{faq.answer}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Products */}
          {related.length > 0 && (
            <div style={{ marginTop: 48 }}>
              <h2 className="ccs-sec-title" style={{ marginBottom: 20 }}>
                Related {categoryObj?.shortName || product.category} Formulations
              </h2>
              <div className="ccs-prod-grid">
                {related.map((rel) => (
                  <ProductCard key={rel.id} product={rel} onEnquire={onEnquire} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
