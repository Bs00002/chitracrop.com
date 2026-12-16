import { useState } from 'react';
import { X, MessageCircle, Mail, Phone } from 'lucide-react';
import { COMPANY, buildWhatsAppLink } from '../data/company';
import {
  buildProductWhatsAppMessage,
  buildWhatsAppWebFallback,
  submitEnquiryToBackend,
} from '../utils/whatsapp';

export default function EnquiryModal({ product, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [crop, setCrop] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null); // { messageText, backendStatus }

  if (!product) return null;

  const sourcePage = typeof window !== 'undefined' ? window.location.pathname : `/product/${product.slug}`;

  const buildMsg = () =>
    buildProductWhatsAppMessage({
      product,
      name,
      phone,
      crop,
      location,
      message: notes,
      sourcePage,
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const digits = phone.replace(/\D/g, '');
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (digits.length < 10 || digits.length > 15) {
      setError('Please enter a valid 10-15 digit mobile / WhatsApp number.');
      return;
    }

    const msgText = buildMsg();
    setSubmitting(true);

    let backendStatus = { saved: false, error: null };
    if (consent) {
      backendStatus = await submitEnquiryToBackend({
        name: name.trim(),
        phone: phone.trim(),
        city: location.trim(),
        crop: crop.trim(),
        product_name: product.name,
        message: notes.trim() || `Enquiry for ${product.name} from ${sourcePage}`,
        consent: true,
      });
    }

    setSubmitting(false);
    setSubmitted({ messageText: msgText, backendStatus });
    window.open(buildWhatsAppLink(msgText), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="ccs-modal-backdrop" onClick={onClose}>
      <div className="ccs-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
          <div>
            <span className="ccs-kicker" style={{ marginBottom: 2 }}>Product Enquiry</span>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
              {product.name}
            </h3>
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
              {product.technicalName || product.category} • Contact us for product pricing
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'var(--tint-100)',
              border: '1px solid var(--line)',
              borderRadius: 10,
              padding: 6,
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ccs-field">
            <label htmlFor="enq-name">Your Name *</label>
            <input
              id="enq-name"
              required
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="ccs-field">
            <label htmlFor="enq-phone">Mobile / WhatsApp Number *</label>
            <input
              id="enq-phone"
              required
              placeholder="e.g. +91 98XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="ccs-field">
              <label htmlFor="enq-crop">Crop (Optional)</label>
              <input
                id="enq-crop"
                placeholder="e.g. Pomegranate, Cotton"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
              />
            </div>
            <div className="ccs-field">
              <label htmlFor="enq-loc">Village / District (Optional)</label>
              <input
                id="enq-loc"
                placeholder="e.g. Ahmedabad, Gujarat"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
          <div className="ccs-field">
            <label htmlFor="enq-notes">Requirement / Pack Size / Message</label>
            <textarea
              id="enq-notes"
              rows={2}
              placeholder="Share pack size, acreage, or dealership requirement..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 12, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              style={{ marginTop: 3 }}
            />
            <span>Also save my enquiry to Chitra Crop Science&apos;s support desk (optional).</span>
          </label>

          {error && (
            <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: '#b91c1c', fontWeight: 600 }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-block btn-lg"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <MessageCircle size={18} />
            <span>{submitting ? 'Preparing WhatsApp...' : 'Send Enquiry via WhatsApp'}</span>
          </button>
        </form>

        {submitted && (
          <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 12, background: '#f0f8f2', border: '1px solid #cce7d2', fontSize: '0.84rem' }}>
            <div style={{ color: 'var(--forest)', fontWeight: 700 }}>
              WhatsApp opened — please press <strong>Send</strong> in WhatsApp to deliver your enquiry to {COMPANY.contact.phoneFormatted}.
            </div>
            {consent && (
              <div style={{ marginTop: 4, color: submitted.backendStatus.saved ? 'var(--green)' : '#92400e', fontSize: '0.78rem' }}>
                {submitted.backendStatus.saved
                  ? `Saved to support database (Ref #${submitted.backendStatus.id}).`
                  : submitted.backendStatus.error}
              </div>
            )}
            <a
              href={buildWhatsAppWebFallback(submitted.messageText)}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-block', marginTop: 6, fontWeight: 700, color: 'var(--green)' }}
            >
              WhatsApp app not opening? Open WhatsApp Web →
            </a>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <a
            href={`mailto:${COMPANY.contact.email}?subject=${encodeURIComponent(`Product Enquiry: ${product.name}`)}&body=${encodeURIComponent(buildMsg())}`}
            className="btn btn-outline btn-sm"
            style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Mail size={14} /> Email Enquiry
          </a>
          <a
            href={COMPANY.contact.phoneHref}
            className="btn btn-outline btn-sm"
            style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Phone size={14} /> Call {COMPANY.contact.phoneFormatted}
          </a>
        </div>
      </div>
    </div>
  );
}
