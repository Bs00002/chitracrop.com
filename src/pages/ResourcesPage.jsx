import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, MessageCircle, User } from 'lucide-react';
import SEO from '../components/SEO';
import { ARTICLES } from '../data/articles';
import { buildGeneralWhatsAppLink } from '../utils/whatsapp';
import { useSiteData } from '../context/SiteDataContext';

export default function ResourcesPage() {
  const { slug } = useParams();
  const { articles: ARTICLES } = useSiteData();
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (slug) {
    const article = ARTICLES.find((a) => a.slug === slug);
    if (!article) {
      return (
        <main className="ccs-section">
          <div className="container" style={{ textAlign: 'center', padding: 60 }}>
            <h1>Article Not Found</h1>
            <Link to="/resources" className="btn btn-primary">Back to Knowledge Centre</Link>
          </div>
        </main>
      );
    }

    return (
      <main>
        <SEO title={article.title} description={article.excerpt} path={`/resources/${article.slug}`} />
        <section className="ccs-section">
          <div className="container" style={{ maxWidth: 880 }}>
            <Link to="/resources" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--green)', fontWeight: 700, textDecoration: 'none', marginBottom: 18 }}>
              <ArrowLeft size={16} /> Back to Knowledge Centre
            </Link>
            <span className="pill-tag soft" style={{ marginBottom: 10 }}>{article.category}</span>
            <h1 style={{ fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: 'clamp(1.65rem, 3vw, 2.3rem)', margin: '8px 0 14px' }}>
              {article.title}
            </h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, color: 'var(--muted)', fontSize: '0.88rem', marginBottom: 24 }}>
              {article.author && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <User size={15} /> {article.author}
                </span>
              )}
              {article.date && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={15} /> {article.date}
                </span>
              )}
            </div>

            {article.videoUrl ? (
              <video
                controls
                poster={article.posterUrl}
                style={{ width: '100%', maxHeight: 460, borderRadius: 20, background: '#062616', marginBottom: 24 }}
              >
                <source src={article.videoUrl} type="video/mp4" />
              </video>
            ) : article.posterUrl ? (
              <img
                src={article.posterUrl}
                alt={article.title}
                style={{ width: '100%', maxHeight: 420, objectFit: 'cover', borderRadius: 20, marginBottom: 24 }}
              />
            ) : null}

            <div className="ccs-card" style={{ lineHeight: 1.8, color: 'var(--ink)', whiteSpace: 'pre-line' }}>
              {article.content || article.excerpt}
            </div>
            <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <a
                href={buildGeneralWhatsAppLink({
                  crop: article.crop || '',
                  productInterest: article.product_name || '',
                  message: `I read "${article.title}" and would like guidance on Chitra Crop Science products.`,
                  sourcePage: `/resources/${article.slug}`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <MessageCircle size={17} />
                <span>Discuss on WhatsApp</span>
              </a>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const filtered = ARTICLES.filter((a) => filter === 'all' || a.category === filter);

  return (
    <main>
      <SEO
        title="Farmer Resources & Knowledge Centre"
        description="Agronomic guides, IPM strategies, soil carbon education, and verified farmer field reports from Chitra Crop Science."
        path="/resources"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>Farmer Education</span>
          <h1>Knowledge Centre &amp; Field Guides</h1>
          <p>
            Practical agronomy guides on pomegranate, cumin, groundnut, IPM pest defense, FRAC fungicide management, and verified farmer reviews.
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-pill-row" style={{ marginBottom: 26 }}>
            {[
              { id: 'all', label: `All (${ARTICLES.length})` },
              { id: 'guide', label: 'Agronomy Guides' },
              { id: 'review', label: 'Farmer Reviews' },
              { id: 'animated', label: 'Animated Explainers' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`ccs-pill ${filter === tab.id ? 'active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="ccs-grid-3">
            {filtered.map((art) => (
              <article key={art.id} className="ccs-media-card">
                <img src={art.posterUrl} alt={art.title} loading="lazy" />
                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <span className="pill-tag soft" style={{ alignSelf: 'flex-start' }}>{art.category}</span>
                  <h3 style={{ margin: 0, fontFamily: 'var(--font-head)', fontSize: '1.04rem', color: 'var(--forest)' }}>
                    {art.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.55, flex: 1 }}>
                    {art.excerpt}
                  </p>
                  <Link
                    to={`/resources/${art.slug}`}
                    className="btn btn-outline btn-sm"
                    style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <BookOpen size={14} /> Read More
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
