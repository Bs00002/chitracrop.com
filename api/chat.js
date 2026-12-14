import { detectLanguage } from './_lib/knowledge.js';
import { generateLocalChitraReply } from './_lib/localChitraBrain.js';

// Simple in-memory per-IP rate limiter (30 requests / 60s per warm instance)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 30;
const rateBuckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateBuckets.get(ip) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }
  entry.count += 1;
  rateBuckets.set(ip, entry);
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (now > v.resetAt) rateBuckets.delete(k);
    }
  }
  return entry.count <= RATE_LIMIT_MAX;
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function sanitizeText(str, maxLen = 1000) {
  if (typeof str !== 'string') return '';
  return str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      error: 'Too many requests. Please wait a minute before sending another message.',
    });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const message = sanitizeText(body.message, 1000);
  const preferredLang = ['auto', 'en', 'hi', 'gu'].includes(body.language) ? body.language : 'auto';

  if (!message) {
    return res.status(400).json({ error: 'Please enter a valid message.' });
  }

  const detectedLanguage = preferredLang === 'auto' ? detectLanguage(message) : preferredLang;

  // 100% API-free, self-contained Chitra AI Engine trained on verified catalogue & research
  const result = generateLocalChitraReply({
    message,
    language: detectedLanguage,
  });

  const productCards = result.ctx.matchedProducts.slice(0, 4).map(({ faqs, ...card }) => card);

  return res.status(200).json({
    reply: result.reply,
    detectedLanguage: result.detectedLanguage,
    provider: result.provider,
    model: result.model,
    fallbackUsed: false,
    products: productCards,
    sources: result.ctx.sources,
  });
}
