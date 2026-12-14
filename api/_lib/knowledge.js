import { PRODUCTS } from '../../src/data/products.js';
import { COMPANY, CATEGORIES } from '../../src/data/company.js';
import { CROP_SOLUTIONS } from '../../src/data/crops.js';

const LAST_UPDATED = '2026-12-14';

// Synonym map for multilingual crop/category retrieval (Hindi, Gujarati, Romanized)
const QUERY_SYNONYMS = {
  cotton: ['कपास', 'kapas', 'કપાસ', 'narma'],
  groundnut: ['मूंगफली', 'mungfali', 'moongfali', 'મગફળી', 'magfali'],
  pomegranate: ['अनार', 'anar', 'દાડમ', 'dadam'],
  fruits: ['अनार', 'anar', 'દાડમ', 'dadam', 'pomegranate', 'फल', 'ફળ'],
  jeera: ['जीरा', 'cumin', 'જીરું', 'jiru'],
  wheat: ['गेहूं', 'gehu', 'ઘઉં', 'ghau'],
  rice: ['धान', 'paddy', 'dhan', 'ડાંગર'],
  chilli: ['मिर्च', 'mirch', 'મરચા', 'marcha'],
  tomato: ['टमाटर', 'tamatar', 'ટામેટા'],
  insecticide: ['कीटनाशक', 'kitnashak', 'જંતુનાશક', 'pest', 'thrips', 'mites', 'whitefly', 'bollworm'],
  fungicide: ['फफूंदनाशक', 'fungus', 'ફૂગનાશક', 'blight', 'mildew', 'rot'],
  herbicide: ['खरपतवार', 'weed', 'નિંદણનાશક', 'ghas'],
  pgr: ['टॉनिक', 'flowering', 'फूल', 'ફૂલ', 'growth', 'plant growth', 'bio-stimulant'],
  fertilizer: ['खाद', 'उर्वरक', 'ખાતર', 'npk', 'potash', 'zinc', 'boron', 'carbon', 'nutrition', 'soil'],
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
  image: p.image || null,
  sourcePage: `/product/${p.slug}`,
  lastUpdated: LAST_UPDATED,
}));

export function detectLanguage(text = '') {
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  const lower = text.toLowerCase();
  const gujHints = /\b(kem|chhe|shu|khedut|khatar|dadum|magfali|jiru|maru|su|tame|amne)\b/;
  const hiHints = /\b(kya|hai|kisan|fasal|dawai|khad|kitnashak|bataye|batao|chahiye|mera|naam|kaise|kitna|liye)\b/;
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
    const techL = `${p.technicalName} ${p.composition} ${p.activeIngredient}`.toLowerCase();
    const cropsL = p.targetCrops.join(' ').toLowerCase();
    const pestsL = p.targetPests.join(' ').toLowerCase();
    const descL = `${p.description} ${p.keyBenefits.join(' ')}`.toLowerCase();

    if (nameL === q || slugL === q) score += 100;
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

export function buildVerifiedContext(query) {
  const matchedProducts = searchProducts(query, 6);
  const qLower = (query || '').toLowerCase();
  const matchedCrops = CROP_SOLUTIONS.filter(
    (c) =>
      qLower.includes(c.id) ||
      c.name.toLowerCase().split(/\W+/).some((w) => w.length > 3 && qLower.includes(w))
  );

  const companySummary = {
    name: COMPANY.name,
    tagline: COMPANY.tagline,
    founded: COMPANY.founded,
    founder: COMPANY.founder,
    domain: COMPANY.domain,
    phone: COMPANY.contact.phoneFormatted,
    whatsappNumber: COMPANY.contact.whatsappNumber,
    email: COMPANY.contact.email,
    secondaryEmail: COMPANY.contact.secondaryEmail,
    flipbookUrl: COMPANY.flipbookUrl,
    googleReviewUrl: COMPANY.googleReviewUrl,
    credentials: COMPANY.credentials,
    locations: COMPANY.locations.map((l) => ({ title: l.title, address: l.address })),
    categories: CATEGORIES.map((c) => ({ code: c.id, name: c.name, slug: c.slug, description: c.description })),
    totalProducts: VERIFIED_PRODUCTS.length,
  };

  return {
    companySummary,
    matchedProducts,
    matchedCrops,
  };
}
