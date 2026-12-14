import { useState } from 'react';
import { Star } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY } from '../data/company';
import { FIELD_REPORTS, VERTICAL_REELS } from '../data/media';
import { FieldReportCard, FieldReportModal, VerticalReelCard } from '../components/VideoCards';
import { useLanguage } from '../context/LanguageContext';

export default function TestimonialsPage() {
  const { lang } = useLanguage();
  const [activeReport, setActiveReport] = useState(null);

  const farmerReels = VERTICAL_REELS.filter(
    (r) => r.id.startsWith('reel-farmer-') || r.id.startsWith('reel-spotlight-')
  );

  return (
    <main>
      <SEO
        title="Verified Farmer Reviews & Field Testimonials"
        description="Genuine documented farmer reviews and field video testimonials from Chitra Crop Science growers."
        path="/testimonials"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <h1>{lang === 'hi' ? 'किसान समीक्षाएं और फील्ड वीडियो' : 'Farmer Reviews & Field Reports'}</h1>
          <p>
            {lang === 'hi'
              ? 'CCS-303, Flower Plus और CCS-CARB ULTRA का उपयोग करने वाले प्रगतिशील किसानों के वास्तविक वीडियो और खेत रिपोर्ट।'
              : 'Documented field inspections and farmer reels from progressive growers using CCS-303, Flower Plus, and CCS-CARB ULTRA.'}
          </p>
          <div style={{ marginTop: 18 }}>
            <a
              href={COMPANY.socials.googleReview}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Star size={17} fill="currentColor" />
              <span>{lang === 'hi' ? 'Google पर हमें रिव्यू दें' : 'Rate & Review Us on Google'}</span>
            </a>
          </div>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-grid-2" style={{ marginBottom: 40 }}>
            {FIELD_REPORTS.filter((rep) => rep.id !== 'report-ratan-gold').map((rep) => (
              <FieldReportCard key={rep.id} report={rep} onOpenReport={setActiveReport} />
            ))}
          </div>

          <div className="ccs-reels-grid">
            {farmerReels.map((reel) => (
              <VerticalReelCard key={reel.id} reel={reel} />
            ))}
          </div>
        </div>
      </section>

      <FieldReportModal report={activeReport} onClose={() => setActiveReport(null)} />
    </main>
  );
}
