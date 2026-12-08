import { useState } from 'react';
import { Instagram, Facebook, Linkedin } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY } from '../data/company';
import { MEDIA_PHOTOS, MEDIA_VIDEOS } from '../data/media';

export default function GalleryPage() {
  const [tab, setTab] = useState('all');

  return (
    <main>
      <SEO
        title="Media, Social Creatives & Video Gallery"
        description="Official Chitra Crop Science product posters, field visit photos, social media creatives, and farmer review videos."
        path="/gallery"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>Visual Library</span>
          <h1>Media &amp; Social Gallery</h1>
          <p>
            Explore Chitra Crop Science field photography, product showcases, social media creatives, and farmer review videos.
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-filter-bar">
            <div className="ccs-pill-row">
              <button type="button" className={`ccs-pill ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
                All Media ({MEDIA_PHOTOS.length + MEDIA_VIDEOS.length})
              </button>
              <button type="button" className={`ccs-pill ${tab === 'photos' ? 'active' : ''}`} onClick={() => setTab('photos')}>
                Photos &amp; Posters ({MEDIA_PHOTOS.length})
              </button>
              <button type="button" className={`ccs-pill ${tab === 'videos' ? 'active' : ''}`} onClick={() => setTab('videos')}>
                Videos ({MEDIA_VIDEOS.length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a href={COMPANY.socials.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Instagram size={14} /> Instagram
              </a>
              <a href={COMPANY.socials.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Facebook size={14} /> Facebook
              </a>
              <a href={COMPANY.socials.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Linkedin size={14} /> LinkedIn
              </a>
            </div>
          </div>

          {(tab === 'all' || tab === 'videos') && (
            <div style={{ marginBottom: 42 }}>
              <h2 className="ccs-sec-title" style={{ marginBottom: 18 }}>Field &amp; Product Videos</h2>
              <div className="ccs-grid-3">
                {MEDIA_VIDEOS.map((v) => (
                  <div key={v.id} className="ccs-media-card">
                    <video controls preload="metadata" poster={v.poster}>
                      <source src={v.src} type="video/mp4" />
                    </video>
                    <div style={{ padding: 14 }}>
                      <span className="pill-tag soft" style={{ marginBottom: 6 }}>{v.category}</span>
                      <div style={{ fontWeight: 700, color: 'var(--forest)', fontSize: '0.92rem' }}>{v.title}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(tab === 'all' || tab === 'photos') && (
            <div>
              <h2 className="ccs-sec-title" style={{ marginBottom: 18 }}>Field Photos &amp; Social Creatives</h2>
              <div className="ccs-grid-3">
                {MEDIA_PHOTOS.map((p) => (
                  <div key={p.id} className="ccs-media-card">
                    <img src={p.src} alt={p.title} loading="lazy" />
                    <div style={{ padding: 14 }}>
                      <span className="pill-tag soft" style={{ marginBottom: 6 }}>{p.category}</span>
                      <div style={{ fontWeight: 700, color: 'var(--forest)', fontSize: '0.92rem' }}>{p.title}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
