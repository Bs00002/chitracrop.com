import { useState } from 'react';
import { Phone, Mail, MessageCircle, Instagram, Facebook, Linkedin, ExternalLink } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY, buildWhatsAppLink } from '../data/company';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppWebFallback,
  submitEnquiryToBackend,
} from '../utils/whatsapp';
import { useLanguage } from '../context/LanguageContext';

export default function ContactPage() {
  const { lang } = useLanguage();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    crop: '',
    productInterest: '',
    enquiryType: 'Product Information',
    message: '',
  });
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const digits = form.phone.replace(/\D/g, '');
    if (form.name.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setFormError('Please enter a valid 10-15 digit mobile / WhatsApp number.');
      return;
    }

    const text = buildGeneralWhatsAppMessage({
      name: form.name,
      phone: form.phone,
      location: form.city,
      crop: form.crop,
      productInterest: form.productInterest,
      enquiryType: form.enquiryType,
      message: form.email ? `${form.message}\nEmail: ${form.email}` : form.message,
      sourcePage: '/contact',
    });

    setSubmitting(true);
    let backendStatus = { saved: false, error: null };
    if (consent) {
      backendStatus = await submitEnquiryToBackend({
        name: form.name.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        crop: form.crop.trim(),
        product_name: form.productInterest.trim(),
        message: form.message.trim(),
        consent: true,
      });
    }
    setSubmitting(false);
    setSent({ text, backendStatus });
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
          <span className="ccs-kicker" style={{ color: 'var(--lime)' }}>
            {lang === 'hi' ? 'संपर्क करें' : 'Get In Touch'}
          </span>
          <h1>{lang === 'hi' ? 'चित्रा क्रॉप साइंस से संपर्क करें' : `Contact ${COMPANY.name}`}</h1>
          <p>
            {lang === 'hi'
              ? 'उत्पाद जानकारी, किसान सहायता, थोक ऑर्डर और अधिकृत डीलरशिप पूछताछ के लिए हमारे अहमदाबाद कार्यालय से जुड़ें।'
              : 'Reach our Ahmedabad corporate office, manufacturing plant, and dispatch unit for product guidance, bulk orders, and dealership enquiries.'}
          </p>
        </div>
      </section>

      <section className="ccs-section">
        <div className="container">
          <div className="ccs-grid-2" style={{ gap: 32, alignItems: 'start' }}>
            {/* Registered Locations & Official Contact Info */}
            <div style={{ display: 'grid', gap: 18 }}>
              <div className="ccs-card">
                <h2 style={{ margin: '0 0 16px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.3rem' }}>
                  {lang === 'hi' ? 'संपर्क विवरण' : 'Official Contact'}
                </h2>

                <div style={{ display: 'grid', gap: 16 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <Phone size={20} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', color: 'var(--forest)' }}>
                        {lang === 'hi' ? 'फ़ोन / व्हाट्सएप' : 'Phone / WhatsApp'}
                      </strong>
                      <a href={COMPANY.contact.phoneHref} style={{ color: 'var(--ink)', fontWeight: 600 }}>
                        {COMPANY.contact.phoneFormatted}
                      </a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <Mail size={20} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <strong style={{ display: 'block', color: 'var(--forest)' }}>
                        {lang === 'hi' ? 'ईमेल' : 'Email'}
                      </strong>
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
                    <MessageCircle size={17} /> {lang === 'hi' ? 'व्हाट्सएप करें' : 'Chat on WhatsApp'}
                  </a>
                  <a
                    href={`mailto:${COMPANY.contact.email}`}
                    className="btn btn-outline"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                  >
                    <Mail size={17} /> {lang === 'hi' ? 'ईमेल भेजें' : 'Send Email'}
                  </a>
                </div>
              </div>

              <div className="ccs-card">
                <h3 style={{ margin: '0 0 12px', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
                  {lang === 'hi' ? 'आधिकारिक सोशल चैनल' : 'Official Social Channels'}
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

              <div className="ccs-card" style={{ padding: 12, overflow: 'hidden' }}>
                <iframe
                  title="Chitra Crop Science Location Map"
                  src="https://maps.google.com/maps?q=Titanium%20Square%2C%20Thaltej%20Cross%20Road%2C%20Ahmedabad%2C%20Gujarat%20380054&t=&z=14&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="230"
                  style={{ border: 0, borderRadius: 14, display: 'block' }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="ccs-card">
              <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-head)', color: 'var(--forest)', fontSize: '1.3rem' }}>
                {lang === 'hi' ? 'पूछताछ भेजें' : 'Send an Enquiry'}
              </h2>
              <p style={{ margin: '0 0 20px', color: 'var(--muted)', fontSize: '0.92rem' }}>
                {lang === 'hi'
                  ? 'हमारी व्हाट्सएप सहायता टीम से सीधे जुड़ने के लिए अपनी जानकारी भरें।'
                  : 'Submit your requirement below to connect directly with our WhatsApp support desk.'}
              </p>

              <form onSubmit={handleSubmit}>
                <div className="ccs-field">
                  <label htmlFor="c-name">{lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}</label>
                  <input
                    id="c-name"
                    required
                    placeholder={lang === 'hi' ? 'अपना नाम लिखें' : 'Enter your name'}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-phone">{lang === 'hi' ? 'मोबाइल / व्हाट्सएप नंबर *' : 'Mobile / WhatsApp Number *'}</label>
                  <input
                    id="c-phone"
                    required
                    placeholder="+91 98XXXXXXXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-email">{lang === 'hi' ? 'ईमेल पता' : 'Email Address'}</label>
                  <input
                    id="c-email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-city">{lang === 'hi' ? 'गांव / शहर / राज्य' : 'Village / City / State'}</label>
                  <input
                    id="c-city"
                    placeholder="e.g. Ahmedabad, Gujarat"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="ccs-field">
                    <label htmlFor="c-crop">{lang === 'hi' ? 'फसल (वैकल्पिक)' : 'Crop (Optional)'}</label>
                    <input
                      id="c-crop"
                      placeholder="e.g. Pomegranate, Cotton"
                      value={form.crop}
                      onChange={(e) => setForm({ ...form, crop: e.target.value })}
                    />
                  </div>
                  <div className="ccs-field">
                    <label htmlFor="c-prod">{lang === 'hi' ? 'उत्पाद (वैकल्पिक)' : 'Product of Interest (Optional)'}</label>
                    <input
                      id="c-prod"
                      placeholder="e.g. CCS-303, Azotech"
                      value={form.productInterest}
                      onChange={(e) => setForm({ ...form, productInterest: e.target.value })}
                    />
                  </div>
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-type">{lang === 'hi' ? 'पूछताछ का विषय' : 'Enquiry Type'}</label>
                  <select
                    id="c-type"
                    value={form.enquiryType}
                    onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
                  >
                    <option value="Product Information">{lang === 'hi' ? 'उत्पाद जानकारी' : 'Product Information'}</option>
                    <option value="Crop Advisory">{lang === 'hi' ? 'फसल सलाह' : 'Crop Advisory'}</option>
                    <option value="Dealership / Distribution">{lang === 'hi' ? 'डीलरशिप / डिस्ट्रीब्यूटर' : 'Dealership / Distribution'}</option>
                    <option value="Bulk Order">{lang === 'hi' ? 'थोक ऑर्डर' : 'Bulk Order'}</option>
                  </select>
                </div>
                <div className="ccs-field">
                  <label htmlFor="c-msg">{lang === 'hi' ? 'संदेश *' : 'Message *'}</label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    required
                    placeholder={lang === 'hi' ? 'अपनी फसल, उत्पाद या डीलरशिप क्षेत्र की जानकारी लिखें...' : 'Tell us about your crop, product interest, or dealership region...'}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.82rem', color: 'var(--muted)', marginBottom: 14, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    style={{ marginTop: 3 }}
                  />
                  <span>
                    {lang === 'hi'
                      ? 'मैं अपनी पूछताछ को चिट्रा क्रॉप साइंस के सपोर्ट डेटाबेस में सुरक्षित करने की सहमति देता हूँ (वैकल्पिक)।'
                      : 'I consent to Chitra Crop Science storing my enquiry in the support database (optional).'}
                  </span>
                </label>

                {formError && (
                  <p style={{ margin: '0 0 12px', color: '#b91c1c', fontWeight: 600, fontSize: '0.88rem' }}>
                    {formError}
                  </p>
                )}

                <button type="submit" disabled={submitting} className="btn btn-primary btn-lg btn-block" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <MessageCircle size={18} /> {submitting ? 'Preparing WhatsApp...' : (lang === 'hi' ? 'व्हाट्सएप पर भेजें' : 'Submit via WhatsApp')}
                </button>
              </form>

              {sent && (
                <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 12, background: '#f0f8f2', border: '1px solid #cce7d2', fontSize: '0.88rem' }}>
                  <div style={{ color: 'var(--forest)', fontWeight: 700 }}>
                    WhatsApp opened — please press <strong>Send</strong> in WhatsApp so our team receives your enquiry.
                  </div>
                  {consent && (
                    <div style={{ marginTop: 4, color: sent.backendStatus.saved ? 'var(--green)' : '#92400e', fontSize: '0.82rem' }}>
                      {sent.backendStatus.saved
                        ? `Saved to support database (Ref #${sent.backendStatus.id}).`
                        : sent.backendStatus.error}
                    </div>
                  )}
                  <a
                    href={buildWhatsAppWebFallback(sent.text)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-block', marginTop: 6, fontWeight: 700, color: 'var(--green)' }}
                  >
                    Open WhatsApp Web fallback →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
