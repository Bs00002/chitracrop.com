import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  ExternalLink,
  Maximize2,
  MessageCircle,
  Minimize2,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { COMPANY, buildWhatsAppLink } from '../data/company';
import { buildProductWhatsAppLink } from '../utils/whatsapp';

const WELCOME_MSG = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hello! Welcome to Chitra Crop Science. I am Chitra AI, your crop and product information assistant. How can I help you today?',
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  products: [],
};

const QUICK_ACTIONS = [
  { label: 'Explore Our Products', query: 'Show me your main product categories and featured formulations.' },
  { label: 'Product Information', query: 'Tell me about CCS-303 and CCS-CARB ULTRA.' },
  { label: 'Crop & Plant Nutrition', query: 'What plant nutrition and fertilizer products do you offer?' },
  { label: 'Company Information', query: 'Tell me about Chitra Crop Science, address, and certifications.' },
  { label: 'Submit an Enquiry', action: 'enquiry' },
  { label: 'Contact Our Team', action: 'whatsapp' },
];

const LANG_OPTIONS = [
  { id: 'auto', label: 'Auto' },
  { id: 'en', label: 'EN' },
  { id: 'hi', label: 'हिंदी' },
  { id: 'gu', label: 'ગુજરાતી' },
];

export default function ChitraAIChat({ onEnquireProduct }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [language, setLanguage] = useState('auto');
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEnquiry, setShowEnquiry] = useState(false);

  // Guided enquiry state
  const [enqForm, setEnqForm] = useState({
    name: '',
    phone: '+91 ',
    city: '',
    crop: '',
    product_name: '',
    message: '',
    consent: false,
  });
  const [enqSubmitting, setEnqSubmitting] = useState(false);
  const [enqResult, setEnqResult] = useState(null);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open, showEnquiry]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      time: nowTime(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setShowEnquiry(false);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: nextHistory
            .filter((m) => m.id !== 'welcome')
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text:
              data.error ||
              'Chitra AI is temporarily unavailable. Please contact our agricultural support team on WhatsApp.',
            time: nowTime(),
            products: data.products || [],
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply,
            time: nowTime(),
            products: data.products || [],
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: `Network error while reaching Chitra AI. You can reach our team directly at ${COMPANY.contact.phoneFormatted} or via WhatsApp.`,
          time: nowTime(),
          products: [],
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (qa) => {
    if (qa.action === 'enquiry') {
      setShowEnquiry(true);
      setEnqResult(null);
      return;
    }
    if (qa.action === 'whatsapp') {
      window.open(
        buildWhatsAppLink('Hello Chitra Crop Science, I would like assistance from your agricultural team.'),
        '_blank',
        'noopener,noreferrer'
      );
      return;
    }
    sendMessage(qa.query);
  };

  const handleClear = () => {
    setMessages([{ ...WELCOME_MSG, time: nowTime() }]);
    setShowEnquiry(false);
    setEnqResult(null);
  };

  const submitEnquiry = async (e) => {
    e.preventDefault();
    if (!enqForm.consent) {
      setEnqResult({
        saved: false,
        error: 'Please check the consent box before submitting your contact details.',
      });
      return;
    }
    setEnqSubmitting(true);
    setEnqResult(null);

    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...enqForm,
          language: language === 'auto' ? 'en' : language,
        }),
      });
      const data = await res.json();
      setEnqResult(data);
      if (res.ok && data.saved) {
        setMessages((prev) => [
          ...prev,
          {
            id: `enq-${Date.now()}`,
            role: 'assistant',
            text: `Thank you, ${enqForm.name}! Your enquiry has been saved securely (Ref #${data.id || 'CCS'}). Our team will contact you soon, or you can also message us on WhatsApp.`,
            time: nowTime(),
            products: [],
          },
        ]);
      }
    } catch {
      const waMsg = [
        'Hello Chitra Crop Science, I would like to submit an enquiry.',
        `Name: ${enqForm.name}`,
        `Phone: ${enqForm.phone}`,
        enqForm.city ? `Location: ${enqForm.city}` : '',
        enqForm.crop ? `Crop: ${enqForm.crop}` : '',
        enqForm.product_name ? `Product: ${enqForm.product_name}` : '',
        `Message: ${enqForm.message}`,
      ]
        .filter(Boolean)
        .join('\n');
      setEnqResult({
        saved: false,
        error: 'Could not reach the enquiry server. Please use WhatsApp Handover below.',
        whatsappUrl: buildWhatsAppLink(waMsg),
      });
    } finally {
      setEnqSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Launcher (positioned cleanly beside .ccs-float-dock) */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setTimeout(() => inputRef.current?.focus(), 120);
          }}
          className="ccs-ai-launcher"
          aria-label="Open Chitra AI Customer Support Chatbot"
          title="Chitra AI — Official Crop & Product Assistant"
        >
          <Sparkles size={18} aria-hidden="true" />
          <span className="ccs-ai-launcher-label">Chitra AI</span>
        </button>
      )}

      {/* Chat Drawer / Modal */}
      {open && (
        <section
          className={`ccs-ai-window ${expanded ? 'is-expanded' : ''}`}
          role="dialog"
          aria-label="Chitra AI Customer Support"
        >
          {/* Header */}
          <header className="ccs-ai-head">
            <div className="ccs-ai-brand">
              <img src="/images/logo.png" alt="Chitra Crop Science" className="ccs-ai-logo" />
              <div>
                <div className="ccs-ai-title">Chitra AI</div>
                <div className="ccs-ai-sub">Official Crop &amp; Product Assistant</div>
              </div>
            </div>
            <div className="ccs-ai-head-actions">
              <select
                aria-label="Select chat language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="ccs-ai-lang"
              >
                {LANG_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="ccs-ai-icon-btn"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-label={expanded ? 'Minimize chat window' : 'Expand chat window'}
                title={expanded ? 'Minimize' : 'Expand'}
                className="ccs-ai-icon-btn ccs-ai-hide-mobile"
              >
                {expanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Chitra AI"
                title="Close"
                className="ccs-ai-icon-btn"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="ccs-ai-body" ref={scrollRef}>
            {messages.map((m) => (
              <div key={m.id} className={`ccs-ai-msg ${m.role === 'user' ? 'is-user' : 'is-bot'}`}>
                <div className={`ccs-ai-bubble ${m.isError ? 'is-error' : ''}`}>
                  {m.role === 'assistant' && (
                    <div className="ccs-ai-bot-tag">
                      <Bot size={12} aria-hidden="true" /> Chitra AI
                    </div>
                  )}
                  <div className="ccs-ai-text">{m.text}</div>
                  {m.isError && (
                    <a
                      href={buildWhatsAppLink('Hello Chitra Crop Science, I need help from your team.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ccs-ai-wa-inline"
                    >
                      <MessageCircle size={14} /> Contact on WhatsApp
                    </a>
                  )}
                  <div className="ccs-ai-time">{m.time}</div>
                </div>

                {/* Verified Product Cards */}
                {Array.isArray(m.products) && m.products.length > 0 && (
                  <div className="ccs-ai-cards">
                    {m.products.map((p) => (
                      <div key={p.slug} className="ccs-ai-card">
                        {p.image && (
                          <img
                            src={p.image}
                            alt={p.name}
                            className="ccs-ai-card-img"
                            loading="lazy"
                          />
                        )}
                        <div className="ccs-ai-card-info">
                          <span className="ccs-ai-card-cat">{p.category}</span>
                          <strong>{p.name}</strong>
                          <p>{p.description}</p>
                          <div className="ccs-ai-card-links">
                            <Link to={`/product/${p.slug}`} onClick={() => setOpen(false)}>
                              Details <ExternalLink size={12} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                if (onEnquireProduct) onEnquireProduct(p);
                                else {
                                  setEnqForm((prev) => ({ ...prev, product_name: p.name }));
                                  setShowEnquiry(true);
                                }
                              }}
                            >
                              Enquire
                            </button>
                            <a
                              href={buildProductWhatsAppLink({
                                product: p,
                                sourcePage: 'chitra-ai',
                              })}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              WhatsApp
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="ccs-ai-msg is-bot">
                <div className="ccs-ai-bubble ccs-ai-typing" aria-label="Chitra AI is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {/* Guided Enquiry Form */}
            {showEnquiry && (
              <form onSubmit={submitEnquiry} className="ccs-ai-enquiry">
                <div className="ccs-ai-enq-head">
                  <strong>
                    <ShieldCheck size={15} /> Submit Customer Enquiry
                  </strong>
                  <button type="button" onClick={() => setShowEnquiry(false)} aria-label="Close enquiry form">
                    <X size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={enqForm.name}
                  onChange={(e) => setEnqForm({ ...enqForm, name: e.target.value })}
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile with Country Code (e.g. +91 98XXXXXXXX) *"
                  value={enqForm.phone}
                  onChange={(e) => setEnqForm({ ...enqForm, phone: e.target.value })}
                />
                <div className="ccs-ai-enq-row">
                  <input
                    type="text"
                    placeholder="City / State (optional)"
                    value={enqForm.city}
                    onChange={(e) => setEnqForm({ ...enqForm, city: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Crop (optional)"
                    value={enqForm.crop}
                    onChange={(e) => setEnqForm({ ...enqForm, crop: e.target.value })}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Product of Interest (optional)"
                  value={enqForm.product_name}
                  onChange={(e) => setEnqForm({ ...enqForm, product_name: e.target.value })}
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Your enquiry message *"
                  value={enqForm.message}
                  onChange={(e) => setEnqForm({ ...enqForm, message: e.target.value })}
                />
                <label className="ccs-ai-consent">
                  <input
                    type="checkbox"
                    checked={enqForm.consent}
                    onChange={(e) => setEnqForm({ ...enqForm, consent: e.target.checked })}
                  />
                  <span>
                    I consent to Chitra Crop Science storing my contact details solely to respond to this
                    enquiry (see <Link to="/privacy-policy">Privacy Policy</Link>).
                  </span>
                </label>

                {enqResult && (
                  <div className={`ccs-ai-enq-status ${enqResult.saved ? 'ok' : 'warn'}`}>
                    {enqResult.saved
                      ? 'Enquiry saved securely! Our team will reach out shortly.'
                      : enqResult.error}
                  </div>
                )}

                <div className="ccs-ai-enq-actions">
                  <button type="submit" disabled={enqSubmitting} className="ccs-ai-btn-primary">
                    {enqSubmitting ? 'Submitting...' : 'Submit Enquiry'}
                  </button>
                  <a
                    href={
                      enqResult?.whatsappUrl ||
                      buildWhatsAppLink(
                        `Hello Chitra Crop Science, Name: ${enqForm.name || 'Farmer'}, Phone: ${enqForm.phone}, Message: ${enqForm.message || 'Product enquiry'}`
                      )
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ccs-ai-btn-wa"
                  >
                    <MessageCircle size={14} /> WhatsApp
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Quick Actions */}
          <div className="ccs-ai-chips" aria-label="Quick suggestions">
            {QUICK_ACTIONS.map((qa) => (
              <button
                key={qa.label}
                type="button"
                onClick={() => handleQuickAction(qa)}
                className="ccs-ai-chip"
              >
                {qa.label}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            className="ccs-ai-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English, हिंदी, or ગુજરાતી..."
              aria-label="Ask Chitra AI"
              maxLength={1000}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              <Send size={16} />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
