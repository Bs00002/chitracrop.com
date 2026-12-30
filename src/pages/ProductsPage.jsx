import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Search, BookOpen } from 'lucide-react';
import SEO from '../components/SEO';
import ProductCard from '../components/ProductCard';
import { CATEGORIES } from '../data/company';
import { PRODUCTS } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { CATEGORY_HI } from '../data/translations';

export default function ProductsPage({ onEnquire, onOpenBrochure }) {
  const { lang, t } = useLanguage();
  const { products: PRODUCTS, categories: CATEGORIES } = useSiteData();
  const { category } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const activeCategoryObj = useMemo(() => {
    if (!category) return null;
    return CATEGORIES.find((c) => c.slug === category.toLowerCase() || c.id.toLowerCase() === category.toLowerCase()) || null;
  }, [category, CATEGORIES]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [category]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (activeCategoryObj && p.category !== activeCategoryObj.id) return false;
      if (!q) return true;
      const haystack = [
        p.name,
        p.technicalName,
        p.activeIngredient,
        p.category,
        p.subcategory,
        p.overview,
        ...(p.targetCrops || []),
        ...(p.targetPests || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeCategoryObj, query]);

  const pageTitle = activeCategoryObj ? activeCategoryObj.name : 'Complete Product Catalogue';
  const pageDesc = activeCategoryObj
    ? activeCategoryObj.description
    : `Explore all ${PRODUCTS.length} verified Chitra Crop Science formulations across Insecticides, Fungicides, Herbicides, PGR & Bio-Stimulants, and Fertilizers.`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://chitracropscience.in/' },
      { '@type': 'ListItem', position: 2, name: 'Products', item: 'https://chitracropscience.in/products' },
      ...(activeCategoryObj
        ? [{ '@type': 'ListItem', position: 3, name: activeCategoryObj.shortName, item: `https://chitracropscience.in/products/${activeCategoryObj.slug}` }]
        : []),
    ],
  };

  return (
    <main>
      <SEO
        title={pageTitle}
        description={pageDesc}
        path={activeCategoryObj ? `/products/${activeCategoryObj.slug}` : '/products'}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>
            Chitra Crop Science Catalogue
          </span>
          <h1>{pageTitle}</h1>
          <p>{pageDesc}</p>
          <div style={{ marginTop: 18 }}>
            <button
              type="button"
              onClick={onOpenBrochure}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <BookOpen size={17} />
              <span>{lang === 'hi' ? 'ब्रोशर' : 'Brochure'}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="ccs-section" style={{ paddingTop: 36 }}>
        <div className="container">
          <div className="ccs-filter-bar">
            <div className="ccs-pill-row">
              <button
                type="button"
                className={`ccs-pill ${!activeCategoryObj ? 'active' : ''}`}
                onClick={() => navigate('/products')}
              >
                All ({PRODUCTS.length})
              </button>
              {CATEGORIES.map((cat) => {
                const count = PRODUCTS.filter((p) => p.category === cat.id).length;
                return (
                  <Link
                    key={cat.id}
                    to={`/products/${cat.slug}`}
                    className={`ccs-pill ${activeCategoryObj?.id === cat.id ? 'active' : ''}`}
                  >
                    {lang === 'hi' ? CATEGORY_HI[cat.id] || cat.shortName : cat.shortName} ({count})
                  </Link>
                );
              })}
            </div>

            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={16} style={{ position: 'absolute', left: 14, color: 'var(--muted)' }} />
              <input
                type="search"
                className="ccs-search-input"
                style={{ paddingLeft: 38 }}
                placeholder={t.product.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search products"
              />
            </div>
          </div>

          <div style={{ marginBottom: 18, fontSize: '0.9rem', color: 'var(--muted)', fontWeight: 600 }}>
            Showing {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            {activeCategoryObj ? ` in ${activeCategoryObj.shortName}` : ''}
            {query ? ` matching "${query}"` : ''}
          </div>

          {filtered.length === 0 ? (
            <div className="ccs-card" style={{ textAlign: 'center', padding: 48 }}>
              <h3 style={{ margin: '0 0 8px', color: 'var(--forest)' }}>No matching products found</h3>
              <p style={{ color: 'var(--muted)', margin: '0 0 18px' }}>
                Try clearing your search filter or browsing another category.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setQuery('');
                  navigate('/products');
                }}
              >
                Show All {PRODUCTS.length} Products
              </button>
            </div>
          ) : (
            <div className="ccs-prod-grid">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} onEnquire={onEnquire} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
