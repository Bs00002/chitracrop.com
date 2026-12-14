// Deep Pomegranate / Anar Specialisation Knowledge Base (Phase 4)
// Strictly research-backed (ICAR-NRCP Solapur, ICAR-CIAH, TNAU, NHB).
// Separated from verified Chitra Crop Science product records.

const LAST_REVIEWED = '2026-12-14';

export const POMEGRANATE_KNOWLEDGE = [
  {
    id: 'pom-bahar-management',
    crop: 'Pomegranate (Anar / Dadam)',
    topic: 'Bahar Management (Ambe, Mrig, Hasta) & Canopy Pruning',
    language: 'en',
    keywords: [
      'bahar', 'ambe', 'mrig', 'hasta', 'flowering', 'pruning', 'canopy', 'defoliation',
      'rest period', 'bhagwa', 'बहार', 'બહાર', 'अंबे', 'मृग', 'हस्त',
    ],
    source: 'ICAR-NRCP Solapur, ICAR-CIAH & National Horticulture Board (NHB)',
    url: 'https://nrcpomegranate.icar.gov.in/',
    evidenceLevel: 'Official ICAR Research',
    publicationDate: 'Not specified in summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from ICAR-NRCP Solapur & TNAU portal summaries; publication date not stated in summary. Verify current ICAR-NRCP Adhoc agrochemical list and approved Indian labels before chemical application.',
    symptoms: ['Irregular flowering, overlapping fruiting flushes, or poor floral bud differentiation'],
    possibleCauses: ['Continuous irrigation without a planned rest period', 'Unsuitable bahar selection for local monsoon/humidity'],
    similarLookingConditions: ['Nitrogen excess causing excessive vegetative flush instead of reproductive buds'],
    questionsToAskFarmer: [
      'Which bahar (Ambe, Mrig, or Hasta) are you targeting?',
      'What is the orchard age and when was the last harvest & pruning completed?',
      'Are there any bacterial blight cankers before withholding water?',
    ],
    diagnosticLimitations: 'Bahar timing and stress duration depend on soil type (light sandy vs heavy black cotton soil) and local rainfall.',
    scientificallySupportedManagement: [
      'Ambe Bahar (Jan-Feb flowering): higher risk of sunscald and cracking if early monsoon arrives.',
      'Mrig Bahar (Jun-Jul flowering): induced via 10-15 days water stress prior to breaking rest; higher blight risk in humid regions.',
      'Hasta Bahar (Sep-Oct flowering): typically produces cleaner fruit with lower bacterial blight pressure, requiring reliable irrigation.',
      'Maintain single stem up to 60 cm with 3-4 scaffolds; prune ~1/3rd of previous shoot growth post-harvest.',
    ],
    preventivePractices: [
      'Apply 15-20 kg+ well-decomposed FYM + neem cake during rest period.',
      'Ensure complete orchard sanitation before initiating new flush.',
    ],
  },
  {
    id: 'pom-bacterial-blight',
    crop: 'Pomegranate (Anar / Dadam)',
    topic: 'Bacterial Blight (Telya / Oily Spot — Xanthomonas axonopodis pv. punicae)',
    language: 'en',
    keywords: [
      'telya', 'तेल्या', 'તેલિયા', 'bacterial blight', 'oily spot', 'bbd', 'canker', 'black spot', 'leaf spot', 'fruit cracking spot',
    ],
    source: 'ICAR-National Research Centre on Pomegranate (NRCP), Solapur — Six-Step BBD Schedule',
    url: 'https://nrcpomegranate.icar.gov.in/',
    evidenceLevel: 'Official ICAR Research',
    publicationDate: 'Not specified in summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from ICAR-NRCP Solapur & TNAU portal summaries; publication date not stated in summary. Verify current ICAR-NRCP Adhoc agrochemical list and approved Indian labels before chemical application.',
    symptoms: [
      'Water-soaked, dark oily spots on leaves and fruits that later turn necrotic brown-black',
      'Cracking / splitting along lesions on infected fruits',
      'Dark sunken cankers on twigs, stems, and nodes',
    ],
    possibleCauses: ['Xanthomonas axonopodis pv. punicae spread by rain splash, wind, contaminated pruning tools, and infected planting material'],
    similarLookingConditions: [
      'Fungal fruit spots (Cercospora / Colletotrichum anthracnose — lack typical water-soaked oily halo and stem nodal cankers)',
      'Physiological fruit cracking (clean split without oily bacterial lesions)',
      'Sunscald (dry papery burn on sun-facing side)',
    ],
    questionsToAskFarmer: [
      'Do the fruit spots have an oily/water-soaked margin or lead to L/Y-shaped cracking?',
      'Are there dark cankers on stems or nodes?',
      'Has there been recent rain or high humidity?',
    ],
    diagnosticLimitations: 'Field symptoms overlap with fungal spots; definitive confirmation requires laboratory/expert inspection by a plant pathologist or KVK.',
    scientificallySupportedManagement: [
      'ICAR-NRCP Six-Step Community Approach (most effective when neighboring orchards follow together):',
      '1. Post-harvest main pruning (Dec-Feb): cut infected branches 2-4 inches below cankers; paint cut ends and main stem (1.5-2 ft) with 10% Bordeaux paste; deep-bury/destroy fallen debris.',
      '2. Rest period nutrition: well-decomposed FYM/poultry manure + neem cake + balanced NPK.',
      '3. 20-30 days after chemical fertilizer, apply beneficial bio-formulations (Aspergillus niger AN 27, Mycorrhiza, Penicillium pinophilum).',
      '4. Stressed rest period & complete leaf fall (15-20 days solar exposure).',
      '5. Light secondary pruning before new flush.',
      '6. In-season preventive sprays strictly per current ICAR-NRCP Adhoc agrochemical list and label limits.',
    ],
    preventivePractices: [
      'Sanitize secateurs/pruning tools between trees.',
      'Prefer Hasta Bahar in blight-endemic areas.',
      'Use disease-free nursery saplings.',
    ],
  },
  {
    id: 'pom-wilt-complex',
    crop: 'Pomegranate (Anar / Dadam)',
    topic: 'Pomegranate Wilt & Root Diseases (Ceratocystis fimbriata / Fusarium)',
    language: 'en',
    keywords: [
      'wilt', 'uktha', 'उकठा', 'સુકારો', 'sukaro', 'drying', 'yellowing', 'root rot', 'nematode', 'ceratocystis', 'fusarium',
    ],
    source: 'ICAR-NRCP Solapur & ICAR-CIAH',
    url: 'https://nrcpomegranate.icar.gov.in/',
    evidenceLevel: 'Official ICAR Research',
    publicationDate: 'Not specified in summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from ICAR-NRCP Solapur & TNAU portal summaries; publication date not stated in summary. Verify current ICAR-NRCP Adhoc agrochemical list and approved Indian labels before chemical application.',
    symptoms: [
      'Sudden yellowing and drooping of leaves on one branch or entire tree',
      'Gradual or rapid drying of branches while dried leaves remain attached',
      'Brown, grey, or black wood discoloration with an alcoholic odor when root/stem bark is peeled',
    ],
    possibleCauses: [
      'Ceratocystis fimbriata and/or Fusarium oxysporum fungal wilt complex',
      'Root-knot nematodes creating entry wounds',
      'Poor soil drainage / waterlogging / shot-hole borer damage',
    ],
    similarLookingConditions: [
      'Clogged dripper / acute water stress (no internal wood staining or alcoholic odor)',
      'Severe root grub damage or collar girdling',
      'Nutrient toxicity / salinity burn',
    ],
    questionsToAskFarmer: [
      'Is only one branch yellowing first or the whole plant?',
      'Are all drippers delivering water properly around that tree?',
      'If you gently scrape the root/collar bark, is the inner wood stained brown/black or smelling fermented?',
    ],
    diagnosticLimitations: 'Do NOT declare wilt solely from leaf yellowing; check dripper flow and root wood discoloration first.',
    scientificallySupportedManagement: [
      'Rule out water stress / clogged drippers before starting wilt drenching.',
      'Incorporate biocontrol agents (Trichoderma spp., Pseudomonas fluorescens, Aspergillus niger AN 27, AMF) pre-incubated in well-decomposed FYM into the root zone.',
      'Where chemical drenching is warranted in early localized cases, follow ICAR-NRCP approved fungicide guidelines and Pre-Harvest Intervals (PHI) strictly.',
    ],
    preventivePractices: [
      'Plant on raised beds for proper drainage; avoid water stagnation.',
      'Solarize planting pits during peak summer (April-May) and grow green manure (Dhaincha/sunhemp).',
      'Procure certified, nematode-free saplings.',
    ],
  },
  {
    id: 'pom-fruit-cracking',
    crop: 'Pomegranate (Anar / Dadam)',
    topic: 'Fruit Cracking & Physiological Disorders',
    language: 'en',
    keywords: [
      'cracking', 'crack', 'splitting', 'phatna', 'फटना', 'फटने', 'फट', 'ફાટવું', 'boron', 'calcium', 'moisture', 'sunscald',
    ],
    source: 'ICAR-NRCP Solapur',
    url: 'https://nrcpomegranate.icar.gov.in/',
    evidenceLevel: 'Official ICAR Research',
    publicationDate: 'Not specified in summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from ICAR-NRCP Solapur & TNAU portal summaries; publication date not stated in summary. Verify current ICAR-NRCP Adhoc agrochemical list and approved Indian labels before chemical application.',
    symptoms: ['Longitudinal or star-shaped splitting of maturing fruits without oily bacterial spots'],
    possibleCauses: [
      'Irregular soil moisture (dry spell followed by heavy irrigation or sudden rain causing rapid aril expansion against hardened rind)',
      'Boron, Calcium, and Potassium deficiency reducing rind elasticity',
      'Extreme day-night temperature swings',
    ],
    similarLookingConditions: ['Bacterial blight lesions that crack along dark water-soaked spots'],
    questionsToAskFarmer: [
      'Are the cracks clean or surrounded by dark oily spots?',
      'Was there a dry spell followed by heavy rain or heavy irrigation recently?',
      'Are you using drip irrigation or flood irrigation?',
    ],
    diagnosticLimitations: 'Distinguish physiological cracking (clean split) from Bacterial Blight cracking (oily/black lesion margins).',
    scientificallySupportedManagement: [
      'Maintain steady, uniform soil moisture through drip irrigation (avoids sudden turgor spikes).',
      'Address Boron deficiency (ICAR-NRCP notes 0.2% Borax foliar application during fruit development strengthens cell walls) and ensure adequate Calcium and Potassium nutrition.',
    ],
    preventivePractices: ['Avoid flooding after moisture stress; adopt mulching and regular drip scheduling.'],
  },
  {
    id: 'pom-pests-thrips-mites-borer',
    crop: 'Pomegranate (Anar / Dadam)',
    topic: 'Thrips, Mites, Fruit Borer & Aphids Management',
    language: 'en',
    keywords: [
      'thrips', 'थ्रिप्स', 'થ્રિપ્સ', 'mites', 'माइट्स', 'માઇટ્સ', 'scab', 'russeting', 'bronzing', 'webbing',
      'fruit borer', 'anar butterfly', 'aphids', 'mahua', 'चेंपा', 'મોલો',
    ],
    source: 'ICAR-NRCP Solapur & TNAU Agritech Portal',
    url: 'https://nrcpomegranate.icar.gov.in/',
    evidenceLevel: 'Official ICAR & State University Guidance',
    publicationDate: 'Not specified in summary (verified 2026-12-14)',
    lastReviewed: LAST_REVIEWED,
    verificationStatus: 'partially_verified',
    evidenceLimitations: 'Synthesized from ICAR-NRCP Solapur & TNAU portal summaries; publication date not stated in summary. Verify current ICAR-NRCP Adhoc agrochemical list and approved Indian labels before chemical application.',
    symptoms: [
      'Thrips: silvering, curling of tender leaves, and corky russet/scab patches on fruit skin',
      'Mites: bronzing and fine webbing on leaf undersides and fruit surface during hot dry weather',
      'Fruit Borer (Anar Butterfly): neat circular bore holes on fruits with excreta plugging the hole',
    ],
    possibleCauses: [
      'Thrips & mites multiplying on tender flush/flowers, especially in dry spells',
      'Broad-spectrum sprays killing natural predators (spiders, Chrysoperla)',
    ],
    similarLookingConditions: [
      'Thrips scab vs early fungal/wind-rub scarring',
      'Mite bronzing vs nutrient deficiency/sunburn',
    ],
    questionsToAskFarmer: [
      'Do you see corky scabbing on young fruit skin (thrips) or bronzing/webbing under leaves (mites)?',
      'Are there round entry holes with frass on developing fruits (borer)?',
    ],
    diagnosticLimitations: 'Inspect leaf undersides and flower calyx with a 10x hand lens before choosing an insecticide vs miticide.',
    scientificallySupportedManagement: [
      'Fruit Borer: collect & destroy infested fruits; bag fruits (~5 cm diameter) with paper/polythene covers; release Trichogramma chilonis @ 1 lakh/acre; spray neem oil 3% or NSKE 5% during peak butterfly activity.',
      'Aphids: release Chrysoperla carnea grubs @ 50 per flowering branch.',
      'Thrips & Mites: monitor flush/flowering; conserve natural predators; use targeted agrochemicals strictly from the latest ICAR-NRCP Adhoc list and label doses.',
    ],
    preventivePractices: ['Orchard sanitation, balanced nitrogen (avoid overly succulent flush), and avoiding unnecessary broad-spectrum sprays.'],
  },
];

export function searchPomegranateKnowledge(query = '', limit = 3) {
  const q = query.toLowerCase();
  if (!q.trim()) return [];
  const scored = [];
  for (const item of POMEGRANATE_KNOWLEDGE) {
    let score = 0;
    for (const kw of item.keywords) {
      if (q.includes(kw.toLowerCase())) score += 20;
    }
    if (q.includes('pomegranate') || q.includes('anar') || q.includes('अनार') || q.includes('દાડમ') || q.includes('dadam')) {
      score += 10;
    }
    if (score > 0) scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
