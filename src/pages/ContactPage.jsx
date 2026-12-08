import { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Instagram, Facebook, Linkedin, ExternalLink } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY, buildWhatsAppLink } from '../data/company';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    enquiryType: 'Product Information',
    message: '',
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = [
      `Hello Chitra Crop Science (${form.enquiryType}):`,
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      form.email ? `Email: ${form.email}` : '',
      form.city ? `Location: ${form.city}` : '',
      `Message: ${form.message}`,
    ]
      .filter(Boolean)
      .join('\n');

    setSent(true);
    window.open(buildWhatsAppLink(text), '_blank', 'noopener,noreferrer');
  };

  return (
    <main>
      <SEO
        title="Contact Us & Product / Dealer Enquiry"
        description={`Contact Chitra Crop Science at ${COMPANY.address.full}, Phone: ${COMPANY.contact.phoneFormatted}, Email: ${COMPANY.contact.email}.`}
        path="/contact"
      />

      <section className="ccs-page-hero">
        <div className="container">
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>Get In Touch</span>
          <h1>Contact {COMPANY.name}</h1>
          <p>
            Reach our Ahmedabad headquarters for product guidance, farmer support, bulk orders, and authorized dealership enquiries.
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-grid-2" style={{ gap: 32, alignItems: 'start' }}>
            {/* Contact Info */}
            <div style={{ display: 'grid', gap: 18 }}>
              <div className="ccs-card">
                <h2 style={{ margin: '0 0 16px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.3rem' }}>
                  Official Contact Details
                </h2>

                <div style={{ display: 'grid', gap: 16 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <MapPin size={20} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', color: 'var(--forest)' }}>Head Office</strong>
                      <span style={{ color: 'var(--muted)', lineHeight: 1.55 }}>{COMPANY.address.full}</span>
                      <div style={{ marginTop: 6 }}>
                        <a
                          href={COMPANY.address.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: 'var(--green)', fontWeight: 700, fontSize: '0.88rem' }}
                        >
                          Open in Google Maps →
                        </a>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <Phone size={20} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', color: 'var(--forest)' }}>Phone / WhatsApp</strong>
                      <a href={COMPANY.contact.phoneHref} style={{ color: 'var(--ink)', fontWeight: 600 }}>
                        {COMPANY.contact.phoneFormatted}
                      </a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <Mail size={20} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', color: 'var(--forest)' }}>Email</strong>
                      <div>
                        <a href={`mailto:${COMPANY.contact.email}`} style={{ color: 'var(--ink)', fontWeight: 600 }}>
                          {COMPANY.contact.email}
                        </a>
                      </div>
                      <div>
                        <a href={`mailto:${COMPANY.contact.secondaryEmail}`} style={{ color: 'var(--muted)' }}>
                          {COMPANY.contact.secondaryEmail}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
                  <a
                    href={buildWhatsAppLink('Hello Chitra Crop Science, I would like to connect with your team.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                  >
                    <MessageCircle size={17} /> Chat on WhatsApp
                  </a>
                  <a
                    href={`mailto:${COMPANY.contact.email}`}
                    className="btn btn-outline"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                  >
                    <Mail size={17} /> Send Email
                  </a>
                </div>
              </div>

              <div className="ccs-card">
                <h3 style={{ margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
                  Official Social Channels
                </h3>
                <div className="ccs-pill-row">
                  <a href={COMPANY.socials.instagram} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Instagram size={15} /> Instagram
                  </a>
                  <a href={COMPANY.socials.facebook} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Facebook size={15} /> Facebook
                  </a>
                  <a href={COMPANY.socials.linkedin} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Linkedin size={15} /> LinkedIn
                  </a>
                  <a href={COMPANY.socials.indiamart} target="_blank" rel="noopener noreferrer" className="ccs-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ExternalLink size={15} /> IndiaMART
                  </a>
                </div>
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="ccs-card">
              <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.3rem' }}>
                Send an Enquiry
              </h2>
              <p style={{ margin: '0 0 20px', color: 'var(--muted)', fontSize: '0.92rem' }}>
                Submit your requirement below to connect directly with our WhatsApp support desk.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="ccs-field">
                  <label htmlFor="c-name">Full Name *</label>
                  <input
                    id="c-name"
                    required
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-phone">Mobile / WhatsApp Number *</label>
                  <input
                    id="c-phone"
                    required
                    placeholder="+91 98XXXXXXXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-email">Email Address</label>
                  <input
                    id="c-email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-city">Village / City / State</label>
                  <input
                    id="c-city"
                    placeholder="e.g. Ahmedabad, Gujarat"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-type">Enquiry Type</label>
                  <select
                    id="c-type"
                    value={form.enquiryType}
                    onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
                  >
                    <option value="Product Information">Product Information</option>
                    <option value="Crop Advisory">Crop Advisory</option>
                    <option value="Dealership / Distribution">Dealership / Distribution</option>
                    <option value="Bulk Order">Bulk Order</option>
                  </select>
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-msg">Message *</label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    required
                    placeholder="Tell us about your crop, product interest, or dealership region..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <MessageCircle size={18} /> Submit via WhatsApp
                </button>
              </form>

              {sent && (
                <p style={{ marginTop: 14, color: 'var(--green)', fontWeight: 600, fontSize: '0.9rem' }}>
                  WhatsApp enquiry window opened! You may also email us at {COMPANY.contact.email}.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
