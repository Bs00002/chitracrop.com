// Structured Agricultural Crop Knowledge Library (Phase 3)
// Strictly separated from verified Chitra Crop Science product records.
// Sources: ICAR-NRCP, ICAR-IIGR, ICAR-PPQS, TNAU Agritech Portal, Vikaspedia.

const LAST_REVIEWED = '2026-12-14';

export const CROP_KNOWLEDGE_LIBRARY = [
  {
    id: 'crop-pomegranate',
    crop: 'Pomegranate (Anar / Dadam)',
    cropId: 'pomegranate',
    topic: 'Complete Orchard Management, Bahar Regulation, IPM & Harvesting',
    language: 'en',
    keywords: [
      'pomegranate', 'anar', 'अनार', 'dadam', 'દાડમ', 'bhagwa', 'bahar', 'mrig', 'hasta', 'ambe',
      'telya', 'bacterial blight', 'wilt', 'cracking', 'thrips', 'mites', 'fruit borer',
    ],
    source: 'ICAR-National Research Centre on Pomegranate (NRCP), Solapur & TNAU Agritech Portal',
    url: 'https://nrcpomegranate.icar.gov.in/',
    evidenceLevel: 'Official ICAR Research & State Agricultural University Package',
    publicationDate: 'Not specified in portal summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from official institutional portal summaries; publication date not stated in summary. Verify local state recommendations and approved Indian labels before chemical use.',
    cultivation: {
      varieties: ['Bhagwa (widely grown commercial cultivar)'],
      soilAndClimate: 'Thrives in dry summers and cool winters; prefers well-drained loamy to sandy soils without waterlogging.',
      plantingAndCanopy: 'Train to a single stem up to 60 cm with 3-4 scaffold branches. Prune post-harvest removing ~1/3rd of previous season shoot growth, diseased twigs, and root suckers.',
    },
    growthStages: [
      'Rest & Main Pruning (post-harvest sanitation)',
      'Bahar Stress & Defoliation (Ambe: Jan-Feb, Mrig: Jun-Jul, Hasta: Sep-Oct)',
      'New Flush & Flowering',
      'Fruit Set & Aril Development',
      'Maturity & Harvest',
    ],
    irrigation: 'Drip irrigation maintains uniform soil moisture, saves 30-50% water vs flood irrigation, and drastically minimizes physiological fruit cracking.',
    nutrition: 'Apply well-decomposed FYM (15-20 kg+ per mature tree) + neem cake during rest period; stage-wise NPK via drip fertigation plus targeted micronutrients (Boron, Zinc, Manganese, Calcium) based on soil/leaf status.',
    pestsAndDiseases: [
      'Bacterial Blight (Telya / BBD)',
      'Wilt complex (Ceratocystis fimbriata / Fusarium oxysporum)',
      'Fruit Borer / Anar Butterfly (Deudorix isocrates)',
      'Thrips, Mites, and Aphids',
    ],
    deficiencies: [
      'Boron deficiency (triggers fruit cracking)',
      'Calcium & Potassium imbalance (weakens rind elasticity)',
      'Zinc, Iron, Manganese deficiencies (peel blemishes / interveinal chlorosis)',
    ],
    harvesting: 'Harvest at full cultivar color and maturity; handle gently to avoid bruising and grade by size and skin luster.',
    diagnosticLimitations: 'Detailed symptom disambiguation is handled in pomegranateKnowledge.js; never confirm Bacterial Blight or Wilt without inspecting stem cankers, root wood discoloration, and irrigation history.',
  },
  {
    id: 'crop-groundnut',
    crop: 'Groundnut (Mungfali / Magfali)',
    cropId: 'groundnut',
    topic: 'Package of Practices, Gypsum Nutrition, Weed & IPM',
    language: 'en',
    keywords: [
      'groundnut', 'peanut', 'mungfali', 'moongfali', 'मूंगफली', 'magfali', 'મગફળી',
      'pegging', 'gypsum', 'tikka', 'white grub', 'pod filling',
    ],
    source: 'ICAR-Indian Institute of Groundnut Research (IIGR) & SCAD KVK',
    url: 'https://icar-iigr.org.in/',
    evidenceLevel: 'Official ICAR Research',
    publicationDate: 'Not specified in portal summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from official institutional portal summaries; publication date not stated in summary. Verify local state recommendations and approved Indian labels before chemical use.',
    cultivation: {
      seasons: 'Kharif and Summer',
      intercropping: 'Groundnut + Redgram (Pigeonpea) at 7:1 or 11:1 row ratio; Broad-Bed and Furrow (BBF) improves drainage and moisture conservation.',
    },
    growthStages: [
      'Germination & Establishment (0-20 DAS)',
      'Vegetative & Branching (20-35 DAS)',
      'Flowering & Pegging (35-55 DAS)',
      'Pod Development & Filling (55-90 DAS)',
      'Maturity & Digging',
    ],
    irrigation: 'Maintain uniform soil moisture especially during critical stages: flowering, peg penetration, and pod development.',
    nutrition: 'Recommended kharif basal NPK reference (e.g. 20:40:50 NPK kg/ha per local soil test) plus Gypsum @ 500 kg/ha at flowering stage to support calcium uptake and pod filling.',
    weedManagement: 'Pre-emergence weed control (e.g. pendimethalin or oxyfluorfen per approved label) followed by one hand weeding / inter-cultivation at 20-25 DAS.',
    pestsAndDiseases: [
      'Tikka Leaf Spot',
      'Root Rot & White Grub',
      'Sucking pests',
    ],
    deficiencies: ['Calcium deficiency during pegging (causes empty pods / pops)'],
    harvesting: 'Harvest when inner shell surface shows dark veins and pods reach varietal maturity; cure pods properly to prevent aflatoxin.',
    diagnosticLimitations: 'Distinguish white grub root-chewing from fungal root rot by digging wilted plants and inspecting roots for grubs vs collar rot lesions.',
  },
  {
    id: 'crop-cotton',
    crop: 'Cotton (Kapas)',
    cropId: 'cotton',
    topic: 'Seed Treatment, Ecological Engineering & Sucking Pest / Bollworm IPM',
    language: 'en',
    keywords: [
      'cotton', 'kapas', 'कपास', 'કપાસ', 'narma', 'whitefly', 'jassids', 'aphids',
      'bollworm', 'pink bollworm', 'yellow sticky trap', 'pheromone trap',
    ],
    source: 'TNAU Agritech Portal & ICAR-PPQS',
    url: 'https://agritech.tnau.ac.in/',
    evidenceLevel: 'State Agricultural University & Official IPM Package',
    publicationDate: 'Not specified in portal summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from official institutional portal summaries; publication date not stated in summary. Verify local state recommendations and approved Indian labels before chemical use.',
    cultivation: {
      seedTreatment: 'Use certified tolerant varieties; acid-delinting (per recommended protocol) and thorough washing/drying improves uniform germination.',
      intercroppingAndTrapCrops: 'Trap crops (okra, castor, marigold) around borders; intercrop with green gram, soybean, groundnut, or cowpea to conserve natural predators like ladybird beetles and Chrysoperla.',
    },
    growthStages: [
      'Seedling & Vegetative (0-40 DAS)',
      'Square Formation (40-65 DAS)',
      'Flowering & Boll Formation (65-110 DAS)',
      'Boll Maturation & Picking (110+ DAS)',
    ],
    irrigation: 'Avoid waterlogging in seedling stage and severe moisture stress during flowering and boll development.',
    nutrition: 'Balanced NPK + secondary/micronutrients (Magnesium, Boron, Zinc) based on soil testing to prevent reddening and square drop.',
    pestsAndDiseases: [
      'Sucking pests: Whitefly, Aphids, Jassids, Thrips',
      'Bollworms (Helicoverpa / Pectinophora)',
    ],
    ipmPractices: [
      'Install yellow sticky traps for whitefly/aphid monitoring.',
      'Install pheromone traps @ 5/ha for bollworm monitoring.',
      'Release Chrysoperla carnea grubs and egg parasitoid Trichogramma per recommended ETL guidelines; use neem-based formulations before chemical sprays.',
    ],
    harvesting: 'Pick fully burst dry bolls in clean, dry weather; store varieties separately.',
    diagnosticLimitations: 'Leaf reddening can stem from jassid injury, magnesium/nitrogen deficiency, or waterlogging; inspect leaf undersides for nymphs before spraying.',
  },
  {
    id: 'crop-cumin',
    crop: 'Cumin (Jeera / Jiru)',
    cropId: 'cumin',
    topic: 'Rabi Cultivation, Seed Treatment & Blight / Wilt IPM',
    language: 'en',
    keywords: [
      'cumin', 'jeera', 'जीरा', 'jiru', 'જીરું', 'blight', 'wilt', 'powdery mildew', 'aphids', 'cutworm',
    ],
    source: 'Vikaspedia (Govt. of India) & ICAR-PPQS',
    url: 'https://vikaspedia.in/',
    evidenceLevel: 'Official Government Portal',
    publicationDate: 'Not specified in portal summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from official institutional portal summaries; publication date not stated in summary. Verify local state recommendations and approved Indian labels before chemical use.',
    cultivation: {
      climate: 'Arid and semi-arid Rabi crop; requires dry, cool weather. High humidity, fog, or unseasonal rain triggers severe fungal blight.',
      landPrep: 'Deep summer ploughing to expose soil-borne pathogen resting stages and insect pupae; follow crop rotation.',
    },
    growthStages: [
      'Germination (10-14 DAS, slow emergence)',
      'Vegetative & Branching (15-45 DAS)',
      'Flowering & Umbel Formation (45-75 DAS)',
      'Seed Filling & Maturity (75-110 DAS)',
    ],
    irrigation: 'Avoid excessive irrigation and standing water; over-irrigation promotes wilt and Alternaria blight.',
    nutrition: 'Apply balanced basal nutrients and avoid excessive nitrogen which creates lush, blight-susceptible foliage.',
    pestsAndDiseases: [
      'Cumin Blight (Alternaria) & Powdery Mildew',
      'Wilt (Fusarium)',
      'Cutworms (Spodoptera) & Aphids',
    ],
    ipmPractices: [
      'Seed treatment with Trichoderma viride or approved fungicides before sowing.',
      'Remove infected plant debris; use light traps and bio-pesticides (Bt or neem) for early larval cutworm stages.',
    ],
    harvesting: 'Harvest when umbels turn yellowish-brown and seeds harden; dry cleanly in shade/clean threshing floor.',
    diagnosticLimitations: 'Do not confuse early drought wilting with Fusarium wilt; inspect collar/root vascular browning and soil moisture first.',
  },
  {
    id: 'crop-wheat',
    crop: 'Wheat (Gehu / Ghau)',
    cropId: 'wheat',
    topic: 'CRI Irrigation, SSNM Nutrition & Rust / Smut IPM',
    language: 'en',
    keywords: [
      'wheat', 'gehu', 'गेहूं', 'ghau', 'ઘઉં', 'cri', 'crown root initiation', 'rust', 'yellowing', 'zinc',
    ],
    source: 'ICAR & TNAU Agritech Portal',
    url: 'https://icar.org.in/',
    evidenceLevel: 'Official ICAR & State University Guidance',
    publicationDate: 'Not specified in portal summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from official institutional portal summaries; publication date not stated in summary. Verify local state recommendations and approved Indian labels before chemical use.',
    growthStages: [
      'Crown Root Initiation (CRI: 20-25 DAS — most critical for irrigation)',
      'Tillering (35-45 DAS)',
      'Jointing & Booting (55-75 DAS)',
      'Flowering & Milking (80-105 DAS)',
      'Dough & Maturity',
    ],
    irrigation: 'Ensure timely irrigation at CRI (20-25 DAS), tillering, jointing, flowering, and milking stages.',
    nutrition: 'Follow Site-Specific Nutrient Management (SSNM) / Soil-Test Crop Response (STCR) frameworks.',
    deficiencies: [
      'Nitrogen deficiency: yellowing and drying starting from older leaf tips.',
      'Zinc deficiency: interveinal chlorosis and stunted growth.',
    ],
    pestsAndDiseases: ['Yellow, Brown, and Black Rusts (grow resistant varieties)', 'Loose Smut & Root Rots (prevent via seed treatment)'],
    harvesting: 'Harvest when plants turn golden brown and grain moisture drops to 12-14%.',
    diagnosticLimitations: 'Yellowing in wheat may be Nitrogen deficiency, Zinc deficiency, or Yellow Rust; inspect pustules (powdery yellow stripes) vs uniform pale older leaves.',
  },
  {
    id: 'crop-rice',
    crop: 'Rice / Paddy (Dhan / Dangar)',
    cropId: 'rice',
    topic: 'AWD Irrigation, Khaira (Zinc) Deficiency & Stem Borer IPM',
    language: 'en',
    keywords: [
      'rice', 'paddy', 'dhan', 'धान', 'dangar', 'ડાંગર', 'khaira', 'zinc', 'stem borer', 'leaf folder',
    ],
    source: 'TNAU Agritech Portal & ICAR',
    url: 'https://agritech.tnau.ac.in/',
    evidenceLevel: 'Official ICAR & State University Guidance',
    publicationDate: 'Not specified in portal summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from official institutional portal summaries; publication date not stated in summary. Verify local state recommendations and approved Indian labels before chemical use.',
    growthStages: [
      'Nursery & Transplanting',
      'Active Tillering (critical for Nitrogen)',
      'Panicle Initiation & Booting',
      'Flowering & Grain Filling',
      'Maturity',
    ],
    irrigation: 'Shallow submergence (2-5 cm) during critical stages (tillering to flowering); Alternate Wetting and Drying (AWD) saves water without yield penalty.',
    nutrition: 'Nitrogen at vegetative & panicle initiation; Phosphorus for root growth; Potassium for lodging & disease resistance.',
    deficiencies: [
      'Nitrogen deficiency: yellowish-green stunted plants.',
      'Zinc deficiency (Khaira disease in flooded/alkaline soils): rusty brown spots on older leaves.',
    ],
    ipmPractices: [
      'Use resistant varieties, crop rotation, and summer ploughing.',
      'Release Trichogramma chilonis for stem borers/leaf folders; conserve spiders and dragonflies; apply ETL-based selective pesticides only when needed.',
    ],
    harvesting: 'Harvest when 80-85% of panicles turn golden yellow and grain moisture is 20-22%.',
    diagnosticLimitations: 'Rusty brown spots on older paddy leaves can indicate Zinc deficiency (Khaira) or Brown Spot fungus; verify soil pH and spot halos before recommending treatment.',
  },
  {
    id: 'crop-vegetables',
    crop: 'Vegetables (Tomato & Chilli Focus)',
    cropId: 'vegetables',
    topic: 'Blossom-End Rot, Leaf Curl, Thrips/Mites & Fruit Borer IPM',
    language: 'en',
    keywords: [
      'vegetable', 'vegetables', 'सब्जी', 'સબ્જી', 'tomato', 'टमाटर', 'ટામેટા',
      'chilli', 'mirch', 'मिर्च', 'marcha', 'મરચા', 'blossom end rot', 'leaf curl', 'fruit borer',
    ],
    source: 'TNAU Agritech Portal & ICAR',
    url: 'https://agritech.tnau.ac.in/',
    evidenceLevel: 'State Agricultural University & Official IPM Guidance',
    publicationDate: 'Not specified in portal summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from official institutional portal summaries; publication date not stated in summary. Verify local state recommendations and approved Indian labels before chemical use.',
    irrigation: 'Maintain uniform soil moisture via drip irrigation. Drought-then-flood cycles cause fruit cracking and Blossom-End Rot in tomato; waterlogging causes Phytophthora blight and root rot in chilli.',
    deficiencies: [
      'Tomato Calcium deficiency: Blossom-End Rot (dark, sunken, leathery distal fruit end).',
      'Tomato Boron deficiency: fruit cracking and corky tissue.',
      'Chilli Nitrogen/Zinc/Iron shortage: yellowing or interveinal chlorosis.',
    ],
    pestsAndDiseases: [
      'Tomato Fruit Borer (Helicoverpa armigera) — monitor with pheromone traps, Trichogramma, Bt/NPV.',
      'Chilli Thrips (upward leaf curl) & Mites (downward leaf curl) — barrier crops (maize/sorghum), yellow/blue sticky traps, neem oil / Verticillium lecanii.',
    ],
    harvesting: 'Tomato: breaker stage for long transport, pink/ripe for local market. Chilli: green or fully red ripe depending on market.',
    diagnosticLimitations: 'Leaf curl in chilli can be caused by thrips (upward curl), mites (downward curl), viral infection (mosaic/stunting), or micronutrient stress — inspect leaf undersides with a hand lens.',
  },
];

// Extensible registry helper for adding future crops cleanly
export function searchCropKnowledge(query = '', limit = 3) {
  const q = query.toLowerCase();
  if (!q.trim()) return [];
  const scored = [];
  for (const entry of CROP_KNOWLEDGE_LIBRARY) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(kw.toLowerCase())) score += 20;
    }
    if (q.includes(entry.cropId)) score += 25;
    if (score > 0) scored.push({ entry, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.entry);
}
