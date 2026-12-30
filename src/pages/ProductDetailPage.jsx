import { useEffect, useState, lazy, Suspense } from 'react';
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
  Box,
  Image as ImageIcon,
} from 'lucide-react';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
const ProductBottle3D = lazy(() => import('../components/ProductBottle3D'));
import { COMPANY, CATEGORIES, buildWhatsAppLink } from '../data/company';
import { buildProductWhatsAppLink } from '../utils/whatsapp';
import { PRODUCTS } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { CATEGORY_HI, translateCropList, translateApplicationMethod } from '../data/translations';

export default function ProductDetailPage({ onEnquire }) {
  const { slug } = useParams();
  const { lang, t } = useLanguage();
  const { products: PRODUCTS, categories: CATEGORIES, company: COMPANY } = useSiteData();
  const [viewMode, setViewMode] = useState('2d');
  const [activeImage, setActiveImage] = useState(null);
  const product = PRODUCTS.find((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImage(null);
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

  const cropsTranslated = translateCropList(product.targetCrops || [], lang);
  const appMethodTranslated = translateApplicationMethod(product.applicationMethod, lang);
  const catLabel = lang === 'hi' ? CATEGORY_HI[product.category] || product.category : product.category;

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(product.sku ? { sku: product.sku } : {}),
    description: product.overview || product.description,
    brand: {
      '@type': 'Brand',
      name: product.brand || COMPANY.name,
    },
    category: product.category,
    ...(product.image ? { image: product.image.startsWith('http') ? product.image : `${COMPANY.domain}${product.image}` } : {}),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${COMPANY.domain}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${COMPANY.domain}/products` },
      ...(categoryObj
        ? [{ '@type': 'ListItem', position: 3, name: categoryObj.shortName, item: `${COMPANY.domain}/products/${categoryObj.slug}` }]
        : []),
      { '@type': 'ListItem', position: categoryObj ? 4 : 3, name: product.name, item: `${COMPANY.domain}/product/${product.slug}` },
    ],
  };

  const allGalleryImages = [
    ...(product.image ? [{ url: product.image, alt: product.imageAlt || `${product.name} - ${COMPANY.name}` }] : []),
    ...(product.extraImages || []),
  ];
  const displayImg = activeImage || product.image;

  const visibleCustomSpecs = [...(product.customSpecs || [])]
    .filter((s) => s && s.visible !== false && (s.name || s.value))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const specRows = [
    { label: lang === 'hi' ? 'ब्रांड' : 'Brand', val: product.brand || COMPANY.name },
    { label: t.product.category, val: catLabel },
    product.subcategory && { label: lang === 'hi' ? 'उप-श्रेणी' : 'Subcategory', val: product.subcategory },
    product.sku && { label: 'SKU / Code', val: product.sku },
    product.formulation && { label: t.product.formulation, val: product.formulation },
    product.concentration && { label: lang === 'hi' ? 'सांद्रता' : 'Concentration', val: product.concentration },
    product.technicalGrade && { label: lang === 'hi' ? 'ग्रेड' : 'Technical Grade', val: product.technicalGrade },
    product.physicalAppearance && { label: lang === 'hi' ? 'रूप' : 'Physical Appearance', val: product.physicalAppearance },
    product.composition && { label: t.product.composition, val: product.composition },
    product.modeOfAction && { label: lang === 'hi' ? 'कार्य प्रणाली' : 'Mode of Action', val: product.modeOfAction },
    product.applicationMethod && { label: t.product.applicationMethod, val: appMethodTranslated },
    product.applicationFrequency && { label: lang === 'hi' ? 'छिड़काव अंतराल' : 'Application Frequency', val: product.applicationFrequency },
    { label: t.product.dosage, val: product.dose || (lang === 'hi' ? 'लेबल देखें / कृषि विशेषज्ञ से पुष्टि करें' : 'Follow approved product label') },
    product.packagingType && { label: lang === 'hi' ? 'पैकेजिंग प्रकार' : 'Packaging Type', val: product.packagingType },
    product.shelfLife && { label: lang === 'hi' ? 'शेल्फ लाइफ' : 'Shelf Life', val: product.shelfLife },
    product.compatibility && { label: lang === 'hi' ? 'संगतता' : 'Compatibility', val: product.compatibility },
    ...visibleCustomSpecs.map((cs) => ({ label: cs.name, val: cs.value })),
  ].filter(Boolean);

  return (
    <main>
      <SEO
        title={product.seoTitle || `${product.name} — ${product.category}`}
        description={product.seoDescription || product.overview || product.description}
        path={`/product/${product.slug}`}
        noindex={product.status === 'draft' || product.status === 'inactive' || product.is_active === false}
        ogTitle={product.ogTitle}
        ogDescription={product.ogDescription}
        image={product.image}
        canonicalUrl={product.canonicalUrl}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="ccs-section" style={{ paddingTop: 'calc(var(--nav-h) + 34px)' }}>
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 22, fontSize: '0.88rem' }}>
            <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--green)', fontWeight: 700, textDecoration: 'none' }}>
              <ArrowLeft size={16} /> {t.product.backToCatalogue}
            </Link>
            <span style={{ color: 'var(--muted)' }}>/</span>
            {categoryObj && (
              <>
                <Link to={`/products/${categoryObj.slug}`} style={{ color: 'var(--muted)', textDecoration: 'none', fontWeight: 600 }}>
                  {lang === 'hi' ? CATEGORY_HI[categoryObj.id] || categoryObj.shortName : categoryObj.shortName}
                </Link>
                <span style={{ color: 'var(--muted)' }}>/</span>
              </>
            )}
            <span style={{ color: 'var(--forest)', fontWeight: 700 }}>{product.name}</span>
          </div>

          <div className="ccs-grid-2" style={{ gap: 36, alignItems: 'start' }}>
            {/* Product Image / 3D Viewer Toggle */}
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <button
                  type="button"
                  className={`ccs-pill ${viewMode === '3d' ? 'active' : ''}`}
                  onClick={() => setViewMode('3d')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Box size={15} /> 360° 3D View
                </button>
                <button
                  type="button"
                  className={`ccs-pill ${viewMode === '2d' ? 'active' : ''}`}
                  onClick={() => setViewMode('2d')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <ImageIcon size={15} /> Pack Photo
                </button>
              </div>

              {viewMode === '3d' ? (
                <Suspense fallback={<div className="ccs-card" style={{ minHeight: 420 }} />}>
                  <ProductBottle3D product={product} height={430} />
                </Suspense>
              ) : (
                <div
                  className="ccs-card"
                  style={{
                    background: 'linear-gradient(180deg, var(--tint-50), var(--tint-200))',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 420,
                    padding: 28,
                    gap: 16,
                  }}
                >
                  {displayImg ? (
                    <img
                      src={displayImg}
                      alt={product.imageAlt || `${product.name} - ${COMPANY.name}`}
                      style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain' }}
                    />
                  ) : (
                    <div style={{ textAlign: 'center', padding: 24 }}>
                      <img src={COMPANY.logo} alt={COMPANY.name} style={{ height: 96, marginBottom: 14 }} />
                      <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.3rem', color: 'var(--forest)' }}>
                        {product.name}
                      </div>
                      <div style={{ color: 'var(--green)', fontWeight: 600 }}>{catLabel}</div>
                    </div>
                  )}
                  {allGalleryImages.length > 1 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                      {allGalleryImages.map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setActiveImage(img.url)}
                          style={{
                            width: 54,
                            height: 54,
                            padding: 4,
                            borderRadius: 10,
                            background: '#fff',
                            border: displayImg === img.url ? '2px solid var(--green)' : '1px solid var(--line)',
                            cursor: 'pointer',
                          }}
                        >
                          <img src={img.url} alt={img.alt} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Product Specifications & Enquiry */}
            <div>
              <span className="pill-tag soft" style={{ marginBottom: 10 }}>
                {catLabel}
              </span>
              <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', color: 'var(--forest)', margin: '6px 0 8px' }}>
                {product.name}
              </h1>
              {(product.technicalName || product.activeIngredient) && (
                <div style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--green)', marginBottom: 14 }}>
                  {product.technicalName || product.activeIngredient}
                </div>
              )}

              {product.overview && (
                <p style={{ color: 'var(--muted)', lineHeight: 1.7, margin: '0 0 18px', fontSize: '1.02rem' }}>
                  {product.overview}
                </p>
              )}

              {/* Technical Specifications Table */}
              <div className="ccs-card" style={{ padding: 18, marginBottom: 22, background: 'var(--tint-50)' }}>
                <div style={{ display: 'grid', gap: 10, fontSize: '0.92rem' }}>
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                        borderBottom: '1px solid var(--line)',
                        paddingBottom: 8,
                      }}
                    >
                      <strong style={{ color: 'var(--forest)' }}>{row.label}</strong>
                      <span style={{ textAlign: 'right' }}>{row.val}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <strong style={{ color: 'var(--forest)' }}>{lang === 'hi' ? 'मूल्य' : 'Pricing'}</strong>
                    <span style={{ textAlign: 'right', color: 'var(--green)', fontWeight: 700 }}>
                      {lang === 'hi' ? 'मूल्य के लिए हमसे संपर्क करें' : 'Contact us for product pricing'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pack Sizes */}
              {product.packSizes?.length > 0 && (
                <div style={{ marginBottom: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, color: 'var(--forest)', marginBottom: 8, fontSize: '0.92rem' }}>
                    <Package size={16} /> {t.product.packSizes}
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

              {/* Enquiry CTAs */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={() => onEnquire && onEnquire(product)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <MessageCircle size={18} />
                  <span>{t.product.enquire}: {product.name}</span>
                </button>
                <a
                  href={buildProductWhatsAppLink({
                    product,
                    sourcePage: `/product/${product.slug}`,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-lg"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <MessageCircle size={18} /> {t.product.whatsappDirect}
                </a>
                <a
                  href={COMPANY.contact.phoneHref}
                  className="btn btn-outline btn-lg"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Phone size={18} /> {t.product.call}
                </a>
                <a
                  href={`mailto:${COMPANY.contact.email}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}`}
                  className="btn btn-outline btn-lg"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <Mail size={18} /> {t.product.email}
                </a>
              </div>
            </div>
          </div>

          {/* Detailed Agronomic Sections */}
          <div className="ccs-grid-3" style={{ marginTop: 36 }}>
            {cropsTranslated.length > 0 && (
              <div className="ccs-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.05rem' }}>
                  <Sprout size={18} style={{ color: 'var(--green)' }} /> {t.product.suitableCrops}
                </h3>
                <div className="ccs-pill-row">
                  {cropsTranslated.map((crop) => (
                    <span key={crop} className="ccs-pill" style={{ cursor: 'default' }}>{crop}</span>
                  ))}
                </div>
              </div>
            )}

            {product.targetPests?.length > 0 && (
              <div className="ccs-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.05rem' }}>
                  <ShieldAlert size={18} style={{ color: 'var(--green)' }} /> {t.product.targetPests}
                </h3>
                <div className="ccs-pill-row">
                  {product.targetPests.map((tItem) => (
                    <span key={tItem} className="ccs-pill" style={{ cursor: 'default' }}>{tItem}</span>
                  ))}
                </div>
              </div>
            )}

            {product.keyBenefits?.length > 0 && (
              <div className="ccs-card">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.05rem' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--green)' }} /> {t.product.keyBenefits}
                </h3>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 7, color: 'var(--muted)', fontSize: '0.9rem' }}>
                  {product.keyBenefits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Full Description, Usage, Precautions & Storage */}
          {(product.description || product.usageInstructions || product.precautions || product.storageInstructions) && (
            <div className="ccs-grid-2" style={{ gap: 24, marginTop: 28 }}>
              {product.description && (
                <div className="ccs-card">
                  <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.15rem' }}>
                    {lang === 'hi' ? 'उत्पाद विवरण' : 'Full Product Description'}
                  </h2>
                  {/<[a-z][\s\S]*>/i.test(product.description) ? (
                    <div
                      style={{ color: 'var(--muted)', lineHeight: 1.7, fontSize: '0.94rem' }}
                      dangerouslySetInnerHTML={{ __html: product.description }}
                    />
                  ) : (
                    <p style={{ color: 'var(--muted)', lineHeight: 1.7, margin: 0, fontSize: '0.94rem' }}>
                      {product.description}
                    </p>
                  )}
                </div>
              )}

              {(product.usageInstructions || product.precautions || product.storageInstructions) && (
                <div className="ccs-card" style={{ display: 'grid', gap: 14 }}>
                  {product.usageInstructions && (
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.02rem' }}>
                        {lang === 'hi' ? 'उपयोग के निर्देश' : 'Usage Instructions'}
                      </h3>
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.65 }}>
                        {product.usageInstructions}
                      </p>
                    </div>
                  )}
                  {product.precautions && (
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--font-head)', color: '#92400e', fontSize: '1.02rem' }}>
                        {lang === 'hi' ? 'सावधानियां एवं सुरक्षा' : 'Precautions & Safety Instructions'}
                      </h3>
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.65 }}>
                        {product.precautions}
                      </p>
                    </div>
                  )}
                  {product.storageInstructions && (
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.02rem' }}>
                        {lang === 'hi' ? 'भंडारण निर्देश' : 'Storage Instructions'}
                      </h3>
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.65 }}>
                        {product.storageInstructions}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* FAQs */}
          {product.faqs?.length > 0 && (
            <div className="ccs-card" style={{ marginTop: 28 }}>
              <h2 style={{ margin: '0 0 16px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.25rem' }}>
                {t.product.faqs}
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
                {t.product.related}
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
