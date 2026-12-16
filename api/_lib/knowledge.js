import { PRODUCTS } from '../../src/data/products.js';
import { COMPANY, CATEGORIES } from '../../src/data/company.js';
import { CROP_SOLUTIONS } from '../../src/data/crops.js';
import { ARTICLES } from '../../src/data/articles.js';
import { FIELD_REPORTS } from '../../src/data/media.js';
import { CROP_KNOWLEDGE_LIBRARY, searchCropKnowledge } from './cropsKnowledge.js';
import { POMEGRANATE_KNOWLEDGE, searchPomegranateKnowledge } from './pomegranateKnowledge.js';

const LAST_UPDATED = '2026-12-14';

// Synonym map for multilingual crop/category/symptom retrieval (EN, HI, GU, Hinglish, Gujlish)
const QUERY_SYNONYMS = {
  cotton: ['कपास', 'kapas', 'કપાસ', 'narma'],
  groundnut: ['मूंगफली', 'mungfali', 'moongfali', 'મગફળી', 'magfali'],
  pomegranate: ['अनार', 'anar', 'દાડમ', 'dadam', 'dadum', 'bhagwa', 'bhagava', 'telya', 'telia', 'तेल्या', 'તેલિયા'],
  fruits: ['अनार', 'anar', 'દાડમ', 'dadam', 'dadum', 'pomegranate', 'फल', 'ફળ'],
  jeera: ['जीरा', 'cumin', 'જીરું', 'jiru', 'jira'],
  wheat: ['गेहूं', 'gehu', 'gehun', 'ઘઉં', 'ghau'],
  rice: ['धान', 'paddy', 'dhan', 'ડાંગર', 'dangar', 'khaira'],
  chilli: ['मिर्च', 'mirch', 'mirchi', 'મરચા', 'marcha'],
  tomato: ['टमाटर', 'tamatar', 'ટામેટા', 'tameta'],
  insecticide: ['कीटनाशक', 'kitnashak', 'જંતુનાશક', 'pest', 'thrips', 'mites', 'whitefly', 'bollworm', 'borer'],
  fungicide: ['फफूंदनाशक', 'fungus', 'ફૂગનાશક', 'blight', 'mildew', 'rot', 'wilt', 'uktha', 'sukaro'],
  herbicide: ['खरपतवार', 'weed', 'નિંદણનાશક', 'ghas', 'khadpatwar'],
  pgr: ['टॉनिक', 'flowering', 'फूल', 'ફૂલ', 'growth', 'plant growth', 'bio-stimulant', 'booster'],
  fertilizer: ['खाद', 'उर्वरक', 'ખાતર', 'khatar', 'npk', 'potash', 'zinc', 'boron', 'carbon', 'nutrition', 'soil', 'gypsum'],
};

export const VERIFIED_PRODUCTS = PRODUCTS.map((p) => ({
  name: p.name,
  slug: p.slug,
  category: p.category,
  description: p.description || p.overview || '',
  technicalName: p.technicalName || '',
  activeIngredient: p.activeIngredient || '',
  composition: p.composition || '',
  formulation: p.formulation || '',
  productType: p.productType || '',
  applicationMethod: p.applicationMethod || '',
  dose: p.dose || '',
  packSizes: Array.isArray(p.packSizes) ? p.packSizes : [],
  targetCrops: Array.isArray(p.targetCrops) ? p.targetCrops : [],
  targetPests: Array.isArray(p.targetPests) ? p.targetPests : [],
  keyBenefits: Array.isArray(p.keyBenefits) ? p.keyBenefits : [],
  faqs: Array.isArray(p.faqs) ? p.faqs : [],
  image: p.image || null,
  sourcePage: `/product/${p.slug}`,
  sourceName: 'Chitra Crop Science Verified Product Catalogue',
  sourceUrl: `${COMPANY.domain}/product/${p.slug}`,
  verificationStatus: 'verified',
  lastReviewed: LAST_UPDATED,
}));

function stripHtml(html = '') {
  return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export const VERIFIED_FIELD_REPORTS = FIELD_REPORTS.map((r) => ({
  id: r.id,
  title: r.title?.en || '',
  location: r.location?.en || '',
  productTag: r.productTag || '',
  summary: r.summary?.en || '',
  fullReport: r.fullReport?.en || '',
  sourceUrl: `${COMPANY.domain}/testimonials`,
}));

export const VERIFIED_ARTICLES = ARTICLES.filter((a) => a.is_published !== false).map((a) => ({
  title: a.title,
  slug: a.slug,
  category: a.category,
  crop: a.crop || '',
  product_name: a.product_name || '',
  excerpt: a.excerpt || '',
  tags: Array.isArray(a.tags) ? a.tags : [],
  summary: stripHtml(a.content || a.excerpt || '').slice(0, 450),
  sourcePage: `/resources/${a.slug}`,
  sourceName: 'Chitra Crop Science Knowledge Centre',
  sourceUrl: `${COMPANY.domain}/resources/${a.slug}`,
  verificationStatus: 'verified',
  lastReviewed: LAST_UPDATED,
}));

export function detectLanguage(text = '') {
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  const lower = text.toLowerCase();
  const gujHints = /\b(kem|chhe|che|shu|su|khedut|khatar|dadum|dadam|magfali|jiru|maru|tame|amne|mate|kevi|rite|aave|marcha|kokadva|thai|bhelvu|shakay|kari)\b/;
  const hiHints = /\b(kya|hai|hain|kisan|fasal|dawai|dawa|khad|kitnashak|bataye|batao|chahiye|mera|mujhe|naam|kaise|kitna|liye|mein|ho|raha|rahe|sukh|kare|rog|jhulsa|roktham)\b/;
  if (gujHints.test(lower)) return 'gu';
  if (hiHints.test(lower)) return 'hi';
  return 'en';
}

function expandTokens(query) {
  const raw = query
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const tokens = new Set(raw);
  for (const [canonical, syns] of Object.entries(QUERY_SYNONYMS)) {
    if (tokens.has(canonical) || syns.some((s) => query.toLowerCase().includes(s))) {
      tokens.add(canonical);
    }
  }
  return [...tokens];
}

export function searchProducts(query, limit = 6) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return VERIFIED_PRODUCTS.slice(0, limit);

  const tokens = expandTokens(q);
  const scored = [];

  for (const p of VERIFIED_PRODUCTS) {
    let score = 0;
    const nameL = p.name.toLowerCase();
    const slugL = p.slug.toLowerCase();
    const catL = p.category.toLowerCase();
    const techL = `${p.technicalName} ${p.composition} ${p.activeIngredient} ${p.formulation}`.toLowerCase();
    const cropsL = p.targetCrops.join(' ').toLowerCase();
    const pestsL = p.targetPests.join(' ').toLowerCase();
    const faqL = p.faqs.map((f) => `${f.question || f.q || ''} ${f.answer || f.a || ''}`).join(' ').toLowerCase();
    const descL = `${p.description} ${p.keyBenefits.join(' ')} ${faqL}`.toLowerCase();

    if (nameL === q || slugL === q) score += 150;
    else if (nameL.length >= 3 && q.includes(nameL)) score += 120;
    else if (nameL.includes(q)) score += 60;

    for (const tok of tokens) {
      if (nameL.includes(tok)) score += 28;
      if (catL.includes(tok)) score += 16;
      if (cropsL.includes(tok)) score += 14;
      if (pestsL.includes(tok)) score += 14;
      if (techL.includes(tok)) score += 12;
      if (descL.includes(tok)) score += 6;
    }

    if (score > 0) scored.push({ product: p, score });
  }

  scored.sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name));
  return scored.slice(0, limit).map((item) => item.product);
}

export function searchArticles(query, limit = 3) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [];
  const tokens = expandTokens(q);
  const scored = [];

  for (const a of VERIFIED_ARTICLES) {
    let score = 0;
    const hay = `${a.title} ${a.crop} ${a.product_name} ${a.category} ${a.tags.join(' ')} ${a.excerpt}`.toLowerCase();
    for (const tok of tokens) {
      if (a.title.toLowerCase().includes(tok)) score += 18;
      if (a.crop.toLowerCase().includes(tok) || a.product_name.toLowerCase().includes(tok)) score += 14;
      if (hay.includes(tok)) score += 6;
    }
    if (score > 0) scored.push({ article: a, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => item.article);
}

export function classifyQuerySafety(query = '') {
  const q = query.toLowerCase();
  const unsafeMixing = /\b(mix|tank mix|combine|milana|mila ke|bhelvu|sathe)\b/.test(q) &&
    /\b(pesticides?|fungicides?|insecticides?|herbicides?|spray|chemicals?|dawa|dawai|dava)\b/.test(q);
  const priceOrStock = /\b(price|rate|cost|mrp|kitne ka|bhav|kimat|ketla|stock|available)\b/.test(q);
  const vagueSymptom = /\b(yellow|yellowing|peela|pila|drying|sukh|sukaro|spots|daag|curl|curling|sikud|falling|dropping|gir|wilting|dying)\b/.test(q) &&
    q.split(/\s+/).length <= 12;

  return {
    unsafeMixingRequested: unsafeMixing,
    priceOrStockRequested: priceOrStock,
    needsFollowUpQuestions: vagueSymptom,
  };
}

export function buildVerifiedContext(query) {
  const matchedProducts = searchProducts(query, 6);
  const matchedArticles = searchArticles(query, 3);
  const tokens = expandTokens(query || '');
  const matchedCrops = CROP_SOLUTIONS.filter((c) => {
    const cL = `${c.id} ${c.name} ${c.focus}`.toLowerCase();
    return tokens.some((tok) => cL.includes(tok));
  });

  // Separate Agricultural Research Knowledge (Phase 3 & 4)
  const matchedCropResearch = searchCropKnowledge(query, 3);
  const matchedPomegranateResearch = searchPomegranateKnowledge(query, 3);

  const companySummary = {
    name: COMPANY.name,
    tagline: COMPANY.tagline,
    founded: COMPANY.foundedYear,
    founder: COMPANY.founder,
    domain: COMPANY.domain,
    phone: COMPANY.contact.phoneFormatted,
    whatsappNumber: COMPANY.contact.whatsappNumber,
    email: COMPANY.contact.email,
    secondaryEmail: COMPANY.contact.secondaryEmail,
    flipbookUrl: COMPANY.flipbookUrl,
    googleReviewUrl: COMPANY.googleReviewUrl,
    credentials: COMPANY.credentials,
    locations: COMPANY.locations.map((l) => ({ title: l.label?.en || l.id, address: l.address })),
    categories: CATEGORIES.map((c) => ({ code: c.id, name: c.name, slug: c.slug, description: c.description })),
    totalProducts: VERIFIED_PRODUCTS.length,
    totalArticles: VERIFIED_ARTICLES.length,
    totalCropGuides: CROP_KNOWLEDGE_LIBRARY.length,
    totalPomegranateModules: POMEGRANATE_KNOWLEDGE.length,
    sourceName: 'Chitra Crop Science Official Website',
    sourceUrl: COMPANY.domain,
    verificationStatus: 'verified',
  };

  const sources = [
    ...matchedProducts.slice(0, 4).map((p) => ({
      type: 'chitra_product',
      title: p.name,
      source: p.sourceName,
      url: p.sourceUrl,
      verificationStatus: p.verificationStatus,
    })),
    ...matchedArticles.map((a) => ({
      type: 'chitra_article',
      title: a.title,
      source: a.sourceName,
      url: a.sourceUrl,
      verificationStatus: a.verificationStatus,
    })),
    ...matchedPomegranateResearch.map((r) => ({
      type: 'agricultural_research',
      title: r.topic,
      source: r.source,
      url: r.url,
      verificationStatus: r.verificationStatus,
      evidenceLevel: r.evidenceLevel,
    })),
    ...matchedCropResearch.map((r) => ({
      type: 'agricultural_research',
      title: `${r.crop} — ${r.topic}`,
      source: r.source,
      url: r.url,
      verificationStatus: r.verificationStatus,
      evidenceLevel: r.evidenceLevel,
    })),
  ];

  return {
    // Backwards-compatible top-level aliases + strictly separated categories
    companySummary,
    matchedProducts,
    matchedCrops,
    matchedArticles,
    verifiedChitraKnowledge: {
      company: {
        ...companySummary,
        alternateDomain: 'https://chitracropscience.com',
        erpPortal: 'CCS Connect (https://chitracropsciencepartners.com)',
        serviceRegions: 'Gujarat, Rajasthan, and pan-India dealer/distributor network',
        indiaMart: COMPANY.socials.indiamart,
      },
      products: matchedProducts,
      cropSolutions: matchedCrops,
      articles: matchedArticles,
      fieldReports: VERIFIED_FIELD_REPORTS.filter((fr) => {
        const ql = (query || '').toLowerCase();
        return (
          ql.includes('review') ||
          ql.includes('testimonial') ||
          ql.includes('farmer') ||
          ql.includes(fr.productTag.toLowerCase()) ||
          fr.location.toLowerCase().split(/\W+/).some((w) => w.length > 3 && ql.includes(w)) ||
          fr.title.toLowerCase().split(/\W+/).some((w) => w.length > 4 && ql.includes(w))
        );
      }).slice(0, 3),
    },
    agriculturalResearchKnowledge: {
      cropResearch: matchedCropResearch,
      pomegranateResearch: matchedPomegranateResearch,
    },
    safetySignals: classifyQuerySafety(query),
    sources,
  };
}
