import { useState } from 'react';
import SEO from '../components/SEO';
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
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>
            {lang === 'hi' ? 'प्रमाणित खेत अनुभव' : 'Authentic Field Feedback'}
          </span>
          <h1>{lang === 'hi' ? 'किसान समीक्षाएं और फील्ड वीडियो' : 'Farmer Reviews & Field Reports'}</h1>
          <p>
            {lang === 'hi'
              ? 'CCS-303, Flower Plus और CCS-CARB ULTRA का उपयोग करने वाले प्रगतिशील किसानों के वास्तविक वीडियो और खेत रिपोर्ट।'
              : 'Documented field inspections and vertical farmer reels from progressive growers using CCS-303, Flower Plus, and CCS-CARB ULTRA.'}
          </p>
        </div>
      </section>

      {/* Section A: Horizontal Farmer Field Reports (16:9) */}
      <section className="ccs-section">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{lang === 'hi' ? 'खेत से सीधे परिणाम' : 'On-Ground Results'}</span>
              <h2 className="ccs-sec-title">
                {lang === 'hi' ? 'प्रमाणित किसान खेत निरीक्षण' : 'Verified Farmer Field Inspections'}
              </h2>
            </div>
          </div>

          <div className="ccs-grid-2">
            {FIELD_REPORTS.map((rep) => (
              <FieldReportCard key={rep.id} report={rep} onOpenReport={setActiveReport} />
            ))}
          </div>
        </div>
      </section>

      {/* Section B: Vertical Farmer Reels (9:16) */}
      <section className="ccs-section ccs-section-alt">
        <div className="container">
          <div className="ccs-sec-head">
            <div>
              <span className="ccs-kicker">{lang === 'hi' ? 'किसान अनुभव वीडियो' : 'Video Testimonials'}</span>
              <h2 className="ccs-sec-title">
                {lang === 'hi' ? 'किसानों की सफलता की कहानियाँ' : 'Farmer Success Stories & Product Reels'}
              </h2>
            </div>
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
