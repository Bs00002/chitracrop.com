import SEO from '../components/SEO';
import { COMPANY } from '../data/company';

export function PrivacyPolicyPage() {
  return (
    <main>
      <SEO title="Privacy Policy" description={`Privacy Policy for ${COMPANY.name}.`} path="/privacy-policy" />
      <section className="ccs-page-hero">
        <div className="container">
          <h1>Privacy Policy</h1>
          <p>{COMPANY.name} respects your privacy and handles enquiry information responsibly.</p>
        </div>
      </section>
      <section className="ccs-section">
        <div className="container" style={{ maxWidth: 880 }}>
          <div className="ccs-card" style={{ lineHeight: 1.75, color: 'var(--muted)' }}>
            <h2 style={{ color: 'var(--forest)', fontFamily: 'var(--font-head)' }}>Information We Collect</h2>
            <p>
              When you contact {COMPANY.name} via our enquiry forms, WhatsApp, phone ({COMPANY.contact.phoneFormatted}), or email ({COMPANY.contact.email}), we collect only the contact details and crop/product information you voluntarily provide to respond to your request.
            </p>
            <h2 style={{ color: 'var(--forest)', fontFamily: 'var(--font-head)' }}>How We Use Information</h2>
            <p>
              Your information is used strictly to provide product specifications, agronomic guidance, availability updates, and dealership support. We do not sell or rent farmer or dealer contact data to third parties.
            </p>
            <h2 style={{ color: 'var(--forest)', fontFamily: 'var(--font-head)' }}>Contact</h2>
            <p>
              For privacy questions, write to {COMPANY.contact.email} or visit {COMPANY.address.full}.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export function TermsPage() {
  return (
    <main>
      <SEO title="Terms & Conditions" description={`Terms and Conditions for ${COMPANY.name}.`} path="/terms" />
      <section className="ccs-page-hero">
        <div className="container">
          <h1>Terms &amp; Conditions</h1>
          <p>Guidelines for using the {COMPANY.name} website and product information.</p>
        </div>
      </section>
      <section className="ccs-section">
        <div className="container" style={{ maxWidth: 880 }}>
          <div className="ccs-card" style={{ lineHeight: 1.75, color: 'var(--muted)' }}>
            <h2 style={{ color: 'var(--forest)', fontFamily: 'var(--font-head)' }}>Agricultural Usage &amp; Guidance</h2>
            <p>
              Product descriptions, dosages, and crop recommendations published on {COMPANY.domain} are provided for informational purposes. Always read the product label and follow local agricultural extension guidelines before application.
            </p>
            <h2 style={{ color: 'var(--forest)', fontFamily: 'var(--font-head)' }}>Intellectual Property</h2>
            <p>
              All trademarks, product names, packaging photographs, videos, and brand assets on this website belong to {COMPANY.name}.
            </p>
            <h2 style={{ color: 'var(--forest)', fontFamily: 'var(--font-head)' }}>Jurisdiction</h2>
            <p>
              All enquiries and business transactions with {COMPANY.name} are governed by applicable Indian laws with jurisdiction in Ahmedabad, Gujarat.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
