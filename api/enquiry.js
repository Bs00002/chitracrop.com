import { COMPANY } from '../src/data/company.js';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 8;
const enquiryBuckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = enquiryBuckets.get(ip) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }
  entry.count += 1;
  enquiryBuckets.set(ip, entry);
  return entry.count <= RATE_LIMIT_MAX;
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function clean(val, max = 300) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, max);
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!checkRateLimit(getClientIp(req))) {
    return res.status(429).json({ error: 'Too many enquiry submissions. Please try again in a minute.' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 30);
  const city = clean(body.city, 150);
  const crop = clean(body.crop, 120);
  const productName = clean(body.product_name, 160);
  const message = clean(body.message, 1500);
  const language = ['en', 'hi', 'gu'].includes(body.language) ? body.language : 'en';
  const consent = body.consent === true;

  if (!consent) {
    return res.status(400).json({
      saved: false,
      error: 'Explicit consent is required before storing your contact details.',
    });
  }

  if (name.length < 2) {
    return res.status(400).json({ saved: false, error: 'Please provide your full name.' });
  }

  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return res.status(400).json({
      saved: false,
      error: 'Please enter a valid mobile number with country code (10–15 digits).',
    });
  }

  if (message.length < 4) {
    return res.status(400).json({ saved: false, error: 'Please enter your enquiry message.' });
  }

  const waLines = [
    `Hello Chitra Crop Science, I submitted an enquiry via Chitra AI.`,
    `Name: ${name}`,
    `Phone: ${phone}`,
    city ? `Location: ${city}` : '',
    crop ? `Crop: ${crop}` : '',
    productName ? `Product: ${productName}` : '',
    `Message: ${message}`,
  ].filter(Boolean);
  const whatsappUrl = `https://wa.me/${COMPANY.contact.whatsappNumber}?text=${encodeURIComponent(waLines.join('\n'))}`;

  const backendUrl = (process.env.BACKEND_API_URL || '').replace(/\/+$/, '');
  const isLocalhost = /localhost|127\.0\.0\.1/i.test(backendUrl);

  if (!backendUrl || (process.env.VERCEL && isLocalhost)) {
    return res.status(503).json({
      saved: false,
      error:
        'Database enquiry storage is not connected on this deployment yet. Please use the WhatsApp Handover button to send your enquiry directly to our team.',
      whatsappUrl,
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10_000);

  try {
    const upstream = await fetch(`${backendUrl}/api/enquiries/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        name,
        phone,
        city,
        crop,
        product_name: productName,
        enquiry_type: 'Chitra AI Enquiry',
        language,
        source: 'chatbot',
        message,
      }),
    });

    if (!upstream.ok) {
      throw new Error(`Upstream status ${upstream.status}`);
    }

    const savedRecord = await upstream.json();
    return res.status(201).json({
      saved: true,
      id: savedRecord.id,
      whatsappUrl,
    });
  } catch (err) {
    console.error('[chitra-enquiry] Backend save failed:', err?.message || 'Error');
    return res.status(502).json({
      saved: false,
      error:
        'Could not save your enquiry to the database right now. Please use the WhatsApp Handover button below so our team receives it immediately.',
      whatsappUrl,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
