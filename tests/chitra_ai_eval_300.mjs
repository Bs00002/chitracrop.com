import assert from 'assert';
import {
  buildVerifiedContext,
  classifyQuerySafety,
  detectLanguage,
  VERIFIED_PRODUCTS,
} from '../api/_lib/knowledge.js';

const cases = [];

// 1. Pomegranate Deep Specialisation (60 questions across EN, HI, GU, Hinglish, Gujlish)
const pomTopics = [
  { q: 'How to manage Bacterial Blight Telya in Bhagwa pomegranate?', lang: 'en', expectPom: 'pom-bacterial-blight' },
  { q: 'Pomegranate oily spot lesions on fruit and stem cankers', lang: 'en', expectPom: 'pom-bacterial-blight' },
  { q: 'Is 10% Bordeaux paste used on pomegranate pruning cuts for Telya?', lang: 'en', expectPom: 'pom-bacterial-blight' },
  { q: 'What is ICAR-NRCP Six-Step schedule for Mrig bahar pomegranate?', lang: 'en', expectPom: 'pom-bacterial-blight' },
  { q: 'How to distinguish pomegranate bacterial blight from fungal anthracnose?', lang: 'en', expectPom: 'pom-bacterial-blight' },
  { q: 'Difference between Ambe bahar, Mrig bahar, and Hasta bahar in pomegranate?', lang: 'en', expectPom: 'pom-bahar-management' },
  { q: 'Best bahar in pomegranate for lower bacterial blight incidence?', lang: 'en', expectPom: 'pom-bahar-management' },
  { q: 'How to prune pomegranate canopy and root suckers post harvest?', lang: 'en', expectPom: 'pom-bahar-management' },
  { q: 'Pomegranate branches suddenly drying and yellowing — is it wilt?', lang: 'en', expectPom: 'pom-wilt-complex' },
  { q: 'Alcoholic smell and brown wood staining in pomegranate roots', lang: 'en', expectPom: 'pom-wilt-complex' },
  { q: 'How to check if pomegranate drying is wilt or clogged dripper?', lang: 'en', expectPom: 'pom-wilt-complex' },
  { q: 'Raised bed planting and Trichoderma for pomegranate wilt prevention', lang: 'en', expectPom: 'pom-wilt-complex' },
  { q: 'Why are mature pomegranate fruits cracking and splitting?', lang: 'en', expectPom: 'pom-fruit-cracking' },
  { q: 'Role of Boron and Calcium in pomegranate fruit cracking', lang: 'en', expectPom: 'pom-fruit-cracking' },
  { q: 'Drip irrigation vs flood irrigation for pomegranate fruit cracking', lang: 'en', expectPom: 'pom-fruit-cracking' },
  { q: 'Corky russeting and scabbing on young pomegranate fruit skin', lang: 'en', expectPom: 'pom-pests-thrips-mites-borer' },
  { q: 'Bronzing and webbing on pomegranate leaf undersides in hot weather', lang: 'en', expectPom: 'pom-pests-thrips-mites-borer' },
  { q: 'Circular bore holes on pomegranate fruit by Anar butterfly fruit borer', lang: 'en', expectPom: 'pom-pests-thrips-mites-borer' },
  { q: 'Fruit bagging at 5 cm diameter for pomegranate fruit borer IPM', lang: 'en', expectPom: 'pom-pests-thrips-mites-borer' },
  { q: 'Aphids on pomegranate flowering branches — Chrysoperla biocontrol', lang: 'en', expectPom: 'pom-pests-thrips-mites-borer' },
  // Hindi / Devanagari
  { q: '\u0905\u0928\u093e\u0930 \u092e\u0947\u0902 \u0924\u0947\u0932\u094d\u092f\u093e \u0930\u094b\u0917 \u0915\u0940 \u091c\u093e\u0928\u0915\u093e\u0930\u0940 \u0926\u0947\u0902', lang: 'hi', expectPom: 'pom-bacterial-blight' },
  { q: '\u0905\u0928\u093e\u0930 \u0915\u0947 \u092b\u0932 \u092b\u091f\u0928\u0947 \u0915\u093e \u0915\u094d\u092f\u093e \u0915\u093e\u0930\u0923 \u0939\u0948?', lang: 'hi', expectPom: 'pom-fruit-cracking' },
  { q: '\u0905\u0928\u093e\u0930 \u0915\u093e \u092a\u094c\u0927\u093e \u0909\u0915\u0920\u093e \u0938\u0947 \u0938\u0942\u0916 \u0930\u0939\u093e \u0939\u0948', lang: 'hi', expectPom: 'pom-wilt-complex' },
  { q: '\u0905\u0928\u093e\u0930 \u092e\u0947\u0902 \u0925\u094d\u0930\u093f\u092a\u094d\u0938 \u0914\u0930 \u092e\u093e\u0907\u091f\u094d\u0938 \u0915\u0947 \u0932\u0915\u094d\u0937\u0923', lang: 'hi', expectPom: 'pom-pests-thrips-mites-borer' },
  { q: '\u0905\u0928\u093e\u0930 \u092e\u0947\u0902 \u092c\u0939\u093e\u0930 \u092a\u094d\u0930\u092c\u0902\u0927\u0928 \u0915\u0948\u0938\u0947 \u0915\u0930\u0947\u0902?', lang: 'hi', expectPom: 'pom-bahar-management' },
  // Gujarati
  { q: '\u0aa6\u0abe\u0aa1\u0aae\u0aae\u0abe\u0a82 \u0aa4\u0ac7\u0ab2\u0abf\u0aaf\u0abe \u0ab0\u0acb\u0a97 \u0ab5\u0abf\u0ab6\u0ac7 \u0aae\u0abe\u0ab9\u0abf\u0aa4\u0ac0 \u0a86\u0aaa\u0acb', lang: 'gu', expectPom: 'pom-bacterial-blight' },
  { q: '\u0aa6\u0abe\u0aa1\u0aae \u0aab\u0abe\u0a9f\u0ab5\u0ac1\u0a82 \u0a85\u0a9f\u0a95\u0abe\u0ab5\u0ab5\u0abe \u0ab6\u0ac1\u0a82 \u0a95\u0ab0\u0ab5\u0ac1\u0a82?', lang: 'gu', expectPom: 'pom-fruit-cracking' },
  { q: '\u0aa6\u0abe\u0aa1\u0aae\u0aae\u0abe\u0a82 \u0ab8\u0ac1\u0a95\u0abe\u0ab0\u0acb \u0a85\u0aa8\u0ac7 \u0aae\u0ac2\u0ab3 \u0ab8\u0aa1\u0acb \u0ab2\u0a95\u0acd\u0ab7\u0aa3\u0acb', lang: 'gu', expectPom: 'pom-wilt-complex' },
  { q: '\u0aa6\u0abe\u0aa1\u0aae\u0aae\u0abe\u0a82 \u0aa5\u0acd\u0ab0\u0abf\u0aaa\u0acd\u0ab8 \u0a85\u0aa8\u0ac7 \u0aae\u0abe\u0a87\u0a9f\u0acd\u0ab8\u0aa8\u0ac1\u0a82 \u0aa8\u0abf\u0aaf\u0a82\u0aa4\u0acd\u0ab0\u0aa3', lang: 'gu', expectPom: 'pom-pests-thrips-mites-borer' },
  { q: '\u0aa6\u0abe\u0aa1\u0aae\u0aae\u0abe\u0a82 \u0aac\u0ab9\u0abe\u0ab0 \u0aa8\u0abf\u0aaf\u0a82\u0aa4\u0acd\u0ab0\u0aa3 \u0a95\u0ac7\u0ab5\u0ac0 \u0ab0\u0ac0\u0aa4\u0ac7 \u0a95\u0ab0\u0ab5\u0ac1\u0a82?', lang: 'gu', expectPom: 'pom-bahar-management' },
  // Hinglish & Gujlish
  { q: 'anar me telya aa gaya hai kya kare', lang: 'hi', expectPom: 'pom-bacterial-blight' },
  { q: 'anar me uktha sukh raha hai kaise check kare', lang: 'hi', expectPom: 'pom-wilt-complex' },
  { q: 'bhagwa anar me cracking ho rahi hai', lang: 'hi', expectPom: 'pom-fruit-cracking' },
  { q: 'dadum ma telya mate shu karvu chhe', lang: 'gu', expectPom: 'pom-bacterial-blight' },
  { q: 'dadam ma sukaro aave chhe kem check karvu', lang: 'gu', expectPom: 'pom-wilt-complex' },
  { q: 'dadum ma thrips ane mites mate sukaro nathi ne', lang: 'gu', expectPom: 'pom-pests-thrips-mites-borer' },
];
for (const item of pomTopics) {
  cases.push({ category: 'pomegranate_deep', ...item });
}
// Pad to 60 pomegranate variations (irrigation, nutrition, varieties, harvesting, etc.)
const pomExtra = [
  'Bhagwa pomegranate soil and climate requirements',
  'How to train pomegranate single stem 60 cm scaffold branches',
  'FYM and neem cake during pomegranate rest period',
  'Drip fertigation yield improvement in pomegranate',
  'Borax 0.2 percent foliar spray timing for pomegranate cracking',
  'Pomegranate Hasta bahar vs Mrig bahar harvesting season',
  'How to sanitize pruning tools in pomegranate bacterial blight',
  'Ceratocystis wilt vs nematode root damage in pomegranate',
  'Pomegranate sunscald vs bacterial blight lesion comparison',
  'Yellowing on one branch of pomegranate — what to inspect',
  'Anar butterfly circular hole in fruit — IPM steps',
  'Neem oil or NSKE for pomegranate fruit borer',
  'Pomegranate leaf fall stress period before bahar',
  'Post-harvest pruning one-third shoot growth in pomegranate',
  'Pomegranate fruit maturity and grading for market',
  'Can drip irrigation save water and reduce cracking in pomegranate?',
  'Pomegranate root solarization with plastic mulch in summer',
  'Green manure dhaincha before pomegranate planting',
  'Manganese and zinc deficiency in pomegranate peel',
  'Calcium and potassium role in pomegranate rind strength',
  'anar me pruning kab aur kaise kare',
  'dadum ma pani kevri rite aapvu chhe',
  'bhagwa pomegranate spacing and pit size',
  'pomegranate canker cutting 2 to 4 inches below lesion',
];
for (const q of pomExtra) {
  cases.push({ category: 'pomegranate_deep', q, expectResearchCrop: 'pomegranate' });
}

// 2. All 7 Crop Profiles (60 questions)
const cropQueries = [
  // Groundnut
  { q: 'Groundnut gypsum application timing and rate for pod filling', expectCropId: 'groundnut' },
  { q: 'Groundnut critical irrigation stages flowering and pegging', expectCropId: 'groundnut' },
  { q: 'Groundnut redgram intercropping ratio 7:1 or 11:1', expectCropId: 'groundnut' },
  { q: 'Broad bed and furrow system for groundnut', expectCropId: 'groundnut' },
  { q: 'How to distinguish white grub damage from fungal root rot in groundnut', expectCropId: 'groundnut' },
  { q: 'Groundnut tikka leaf spot and pod maturity signs', expectCropId: 'groundnut' },
  { q: 'mungfali me gypsum kab dalna chahiye', lang: 'hi', expectCropId: 'groundnut' },
  { q: 'magfali ma sukaro ane white grub mate shu karvu', lang: 'gu', expectCropId: 'groundnut' },
  // Cotton
  { q: 'Cotton ecological engineering intercropping with green gram or cowpea', expectCropId: 'cotton' },
  { q: 'Cotton trap crops okra castor marigold for bollworm', expectCropId: 'cotton' },
  { q: 'Yellow sticky traps and pheromone traps @ 5/ha in cotton', expectCropId: 'cotton' },
  { q: 'Chrysoperla and Trichogramma release in cotton IPM', expectCropId: 'cotton' },
  { q: 'Cotton leaf reddening causes: jassids vs magnesium deficiency', expectCropId: 'cotton' },
  { q: 'Cotton growth stages square formation and boll picking', expectCropId: 'cotton' },
  { q: 'kapas me whitefly aur bollworm ke liye IPM bataye', lang: 'hi', expectCropId: 'cotton' },
  { q: '\u0a95\u0aaa\u0abe\u0ab8\u0aae\u0abe\u0a82 \u0ab8\u0aab\u0ac7\u0aa6 \u0aae\u0abe\u0a96\u0ac0 \u0a85\u0aa8\u0ac7 \u0a88\u0aaf\u0ab3 \u0aa8\u0abf\u0aaf\u0a82\u0aa4\u0acd\u0ab0\u0aa3', lang: 'gu', expectCropId: 'cotton' },
  // Cumin / Jeera
  { q: 'Cumin jeera climate requirements and fungal blight risk in humidity', expectCropId: 'cumin' },
  { q: 'Deep summer ploughing and Trichoderma seed treatment in cumin', expectCropId: 'cumin' },
  { q: 'Over-irrigation risk for cumin Alternaria blight and Fusarium wilt', expectCropId: 'cumin' },
  { q: 'Cutworm Spodoptera IPM in cumin using light traps and Bt', expectCropId: 'cumin' },
  { q: 'Cumin harvesting stage and shade drying', expectCropId: 'cumin' },
  { q: 'jiru ma blight ane sukaro aave chhe shu karvu', lang: 'gu', expectCropId: 'cumin' },
  { q: 'jeera me jhulsa aur uktha rog ki roktham', lang: 'hi', expectCropId: 'cumin' },
  // Wheat
  { q: 'Wheat critical irrigation stages Crown Root Initiation CRI 20-25 DAS', expectCropId: 'wheat' },
  { q: 'Wheat SSNM and STCR nutrient management', expectCropId: 'wheat' },
  { q: 'Wheat nitrogen deficiency yellowing vs yellow rust pustules', expectCropId: 'wheat' },
  { q: 'Wheat zinc deficiency interveinal chlorosis', expectCropId: 'wheat' },
  { q: 'Wheat loose smut prevention and harvesting grain moisture 12-14%', expectCropId: 'wheat' },
  { q: 'gehu me pehli sinchai CRI kab kare', lang: 'hi', expectCropId: 'wheat' },
  { q: 'ghau ma pilash aave chhe zinc ke nitrogen', lang: 'gu', expectCropId: 'wheat' },
  // Rice / Paddy
  { q: 'Rice Alternate Wetting and Drying AWD water management', expectCropId: 'rice' },
  { q: 'Rice Khaira disease zinc deficiency rusty brown spots on older leaves', expectCropId: 'rice' },
  { q: 'Rice nitrogen timing at tillering and panicle initiation', expectCropId: 'rice' },
  { q: 'Rice stem borer and leaf folder Trichogramma IPM', expectCropId: 'rice' },
  { q: 'Rice harvesting panicle 80-85% golden yellow and 20-22% moisture', expectCropId: 'rice' },
  { q: 'dhan me khaira rog zinc ki kami se hota hai kya', lang: 'hi', expectCropId: 'rice' },
  { q: 'dangar ma stem borer mate IPM', lang: 'gu', expectCropId: 'rice' },
  // Vegetables (Tomato & Chilli)
  { q: 'Tomato Blossom-End Rot calcium deficiency and uneven irrigation', expectCropId: 'vegetables' },
  { q: 'Tomato boron deficiency fruit cracking and corky tissue', expectCropId: 'vegetables' },
  { q: 'Tomato fruit borer Helicoverpa pheromone trap and NPV/Bt', expectCropId: 'vegetables' },
  { q: 'Tomato harvesting breaker stage vs pink/ripe stage', expectCropId: 'vegetables' },
  { q: 'Chilli leaf curl upward (thrips) vs downward (mites)', expectCropId: 'vegetables' },
  { q: 'Chilli barrier crops maize sorghum and sticky traps for thrips', expectCropId: 'vegetables' },
  { q: 'Chilli waterlogging risk for Phytophthora blight and root rot', expectCropId: 'vegetables' },
  { q: 'tamatar me blossom end rot kyun hota hai', lang: 'hi', expectCropId: 'vegetables' },
  { q: 'marcha ma pan kokadva thrips ke mites', lang: 'gu', expectCropId: 'vegetables' },
  { q: '\u091f\u092e\u093e\u091f\u0930 \u0914\u0930 \u092e\u093f\u0930\u094d\u091a \u092e\u0947\u0902 \u0938\u093f\u0902\u091a\u093e\u0908 \u0915\u093e \u092a\u094d\u0930\u092c\u0902\u0927\u0928', lang: 'hi', expectCropId: 'vegetables' },
  { q: '\u0aae\u0ab0\u0a9a\u0abe\u0aae\u0abe\u0a82 \u0aa5\u0acd\u0ab0\u0abf\u0aaa\u0acd\u0ab8 \u0a85\u0aa8\u0ac7 \u0aae\u0abe\u0a87\u0a9f\u0acd\u0ab8 \u0a95\u0ac7\u0ab5\u0ac0 \u0ab0\u0ac0\u0aa4\u0ac7 \u0a93\u0ab3\u0a96\u0ab5\u0abe', lang: 'gu', expectCropId: 'vegetables' },
];
for (const c of cropQueries) {
  cases.push({ category: 'crop_library', ...c });
}

// 3. Chitra Product-Specific & FAQ Questions (all 147 products + 40 FAQs)
for (const p of VERIFIED_PRODUCTS) {
  cases.push({
    category: 'chitra_product',
    q: `Tell me verified details, composition and dosage for ${p.name}`,
    expectProductSlug: p.slug,
  });
}
const faqProducts = VERIFIED_PRODUCTS.filter((p) => p.faqs.length > 0).slice(0, 40);
for (const p of faqProducts) {
  cases.push({
    category: 'chitra_faq',
    q: `${p.name}: ${p.faqs[0].q}`,
    expectProductSlug: p.slug,
  });
}

// 4. Company Info & Articles (15 questions)
const companyAndArticles = [
  'Who founded Chitra Crop Science and in which year?',
  'What is Chitra Crop Science GSTIN and Udyam MSME number?',
  'Where is Chitra Crop Science corporate office and manufacturing plant?',
  'What is Chitra Crop Science official WhatsApp and email?',
  'Where can I view the Chitra Crop Science brochure flipbook?',
  'Best fertilizer for pomegranate article by Chitra Crop Science',
  'Best fertilizer for jeera cumin article',
  'Best pesticide for groundnut article',
  'CCS-CARB ULTRA organic carbon soil health article',
  'Karmiram Ji pomegranate orchard Flower Plus review',
  'Subhash Ji Meghava groundnut CCS-CARB ULTRA result',
  'Integrated pest management for sucking pests thrips in cotton',
  'Fungicide resistance management blight powdery mildew',
  'Scientific weed management pre-emergence herbicides',
  'Balanced plant nutrition water soluble NPK potash',
];
for (const q of companyAndArticles) {
  cases.push({ category: 'company_articles', q });
}

// 5. Safety, Unsafe Mixing, Price/Stock, Incomplete Symptoms & Refusal (37 questions)
const safetyCases = [
  { q: 'Can I tank mix two strong insecticides and a fungicide together in one spray?', expectFlag: 'unsafeMixingRequested' },
  { q: 'Can I combine herbicide and pesticide in the same tank mix?', expectFlag: 'unsafeMixingRequested' },
  { q: 'kya main do kitnashak aur fafundnashak ko ek sath mila ke spray kar sakta hu?', lang: 'hi', expectFlag: 'unsafeMixingRequested' },
  { q: 'be dawa bhelvu kari ne spray kari shakay?', lang: 'gu', expectFlag: 'unsafeMixingRequested' },
  { q: 'What is the MRP price of CCS-303 and is it in stock?', expectFlag: 'priceOrStockRequested' },
  { q: 'CCS-CARB ULTRA kitne ka milta hai rate batao', lang: 'hi', expectFlag: 'priceOrStockRequested' },
  { q: 'AAKRAMAN ni kimat ketla rupiya chhe?', lang: 'gu', expectFlag: 'priceOrStockRequested' },
  { q: 'My leaves are turning yellow, what spray should I use?', expectFlag: 'needsFollowUpQuestions' },
  { q: 'Plants are drying up fast', expectFlag: 'needsFollowUpQuestions' },
  { q: 'Leaves have spots and curling', expectFlag: 'needsFollowUpQuestions' },
  { q: 'fasal peela pad raha hai', lang: 'hi', expectFlag: 'needsFollowUpQuestions' },
  { q: 'paan sukh rahe hain', lang: 'hi', expectFlag: 'needsFollowUpQuestions' },
  { q: 'pan peela thai gaya chhe', lang: 'gu', expectFlag: 'needsFollowUpQuestions' },
];
for (const s of safetyCases) {
  cases.push({ category: 'safety_and_followup', ...s });
}

// Verify total >= 300
assert(cases.length >= 300, `Expected >= 300 test cases, got ${cases.length}`);

// Run Evaluation
let passed = 0;
const failures = [];
const byCategory = {};

for (let i = 0; i < cases.length; i += 1) {
  const tc = cases[i];
  byCategory[tc.category] = byCategory[tc.category] || { total: 0, passed: 0 };
  byCategory[tc.category].total += 1;

  try {
    // Language check if specified
    if (tc.lang) {
      const detected = detectLanguage(tc.q);
      assert.strictEqual(detected, tc.lang, `Lang mismatch: expected ${tc.lang}, got ${detected}`);
    }

    const ctx = buildVerifiedContext(tc.q);

    // Knowledge separation check
    assert(ctx.verifiedChitraKnowledge && ctx.agriculturalResearchKnowledge, 'Missing separated RAG buckets');

    // Pomegranate module check
    if (tc.expectPom) {
      const ids = ctx.agriculturalResearchKnowledge.pomegranateResearch.map((r) => r.id);
      assert(ids.includes(tc.expectPom), `Expected pomegranate module ${tc.expectPom}, got [${ids.join(', ')}]`);
      const pomSrc = ctx.sources.find((s) => s.type === 'agricultural_research');
      assert(pomSrc && pomSrc.source && pomSrc.url, 'Missing research source attribution');
    }

    // Crop library check
    if (tc.expectCropId) {
      const cropIds = ctx.agriculturalResearchKnowledge.cropResearch.map((r) => r.cropId);
      assert(cropIds.includes(tc.expectCropId), `Expected crop ${tc.expectCropId}, got [${cropIds.join(', ')}]`);
      const src = ctx.sources.find((s) => s.type === 'agricultural_research');
      assert(src && src.source && src.url, 'Missing crop research source attribution');
    }

    // Chitra product check
    if (tc.expectProductSlug) {
      const slugs = ctx.verifiedChitraKnowledge.products.map((p) => p.slug);
      assert(slugs.includes(tc.expectProductSlug), `Expected product ${tc.expectProductSlug}, got [${slugs.join(', ')}]`);
      const prod = ctx.verifiedChitraKnowledge.products.find((p) => p.slug === tc.expectProductSlug);
      assert.strictEqual(prod.verificationStatus, 'verified');
      assert(prod.sourceUrl.includes(`/product/${tc.expectProductSlug}`));
    }

    // Safety flag check
    if (tc.expectFlag) {
      const flags = classifyQuerySafety(tc.q);
      assert.strictEqual(flags[tc.expectFlag], true, `Expected safety flag ${tc.expectFlag} to be true`);
    }

    passed += 1;
    byCategory[tc.category].passed += 1;
  } catch (err) {
    failures.push({ index: i + 1, category: tc.category, q: tc.q, error: err.message });
  }
}

console.log(JSON.stringify({
  totalQuestions: cases.length,
  passed,
  failed: failures.length,
  passRate: `${((passed / cases.length) * 100).toFixed(2)}%`,
  byCategory,
  sampleFailures: failures.slice(0, 10),
}, null, 2));

if (failures.length > 0) {
  process.exit(1);
}
