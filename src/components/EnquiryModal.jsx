import { useState } from 'react';
import { X, MessageCircle, Mail, Phone } from 'lucide-react';
import { COMPANY, buildWhatsAppLink } from '../data/company';

export default function EnquiryModal({ product, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!product) return null;

  const buildMsg = () => {
    const parts = [
      `Hello Chitra Crop Science, I would like to enquire about *${product.name}* (${product.category}).`,
    ];
    if (name.trim()) parts.push(`Name: ${name.trim()}`);
    if (phone.trim()) parts.push(`Phone: ${phone.trim()}`);
    if (location.trim()) parts.push(`Village/City: ${location.trim()}`);
    if (notes.trim()) parts.push(`Details: ${notes.trim()}`);
    return parts.join('\n');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    window.open(buildWhatsAppLink(buildMsg()), '_blank', 'noopener,noreferrer');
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
              {product.technicalName || product.category}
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
          <div className="ccs-field">
            <label htmlFor="enq-loc">Village / Taluka / District</label>
            <input
              id="enq-loc"
              placeholder="e.g. Ahmedabad, Gujarat"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div className="ccs-field">
            <label htmlFor="enq-notes">Crop / Pack Size / Requirement</label>
            <textarea
              id="enq-notes"
              rows={3}
              placeholder="Share your crop, acreage, or dealership requirement..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <MessageCircle size={18} />
            <span>Send Enquiry via WhatsApp</span>
          </button>
        </form>

        {submitted && (
          <p style={{ marginTop: 12, fontSize: '0.85rem', color: 'var(--green)', fontWeight: 600 }}>
            WhatsApp enquiry opened! You can also call or email us directly below.
          </p>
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
