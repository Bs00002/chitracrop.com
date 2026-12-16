import fs from 'fs';
import { VERIFIED_PRODUCTS, VERIFIED_ARTICLES, VERIFIED_FIELD_REPORTS } from '../../api/_lib/knowledge.js';
import { CROP_KNOWLEDGE_LIBRARY } from '../../api/_lib/cropsKnowledge.js';
import { POMEGRANATE_KNOWLEDGE } from '../../api/_lib/pomegranateKnowledge.js';
import { COMPANY } from '../../src/data/company.js';

const SYSTEM =
  'You are Chitra AI, Official Crop & Product Assistant for Chitra Crop Science. Support English, Hindi, Gujarati, Hinglish, and Gujlish. Separate Verified Chitra Product Information (with /product/<slug> links) from Agricultural Research (with institutional source URLs). Never invent dosages, prices, stock, or unsafe tank-mixes. Ask follow-up questions when symptoms are incomplete.';

const rows = [];

// 1. All 147 Products + 684 FAQs
for (const p of VERIFIED_PRODUCTS) {
  const specs = [
    `Category: ${p.category}`,
    p.technicalName ? `Technical Name: ${p.technicalName}` : '',
    p.formulation ? `Formulation: ${p.formulation}` : '',
    p.dose ? `Verified Dose: ${p.dose}` : 'Verified Dose: See approved product label / consult Chitra agronomist',
    p.applicationMethod ? `Application: ${p.applicationMethod}` : '',
    p.packSizes?.length ? `Pack Sizes: ${p.packSizes.join(', ')}` : '',
    p.targetCrops?.length ? `Target Crops: ${p.targetCrops.join(', ')}` : '',
    p.targetPests?.length ? `Target Pests: ${p.targetPests.join(', ')}` : '',
    `Verified Source: ${p.sourceUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `What are the verified specifications and dosage of ${p.name}?` },
      { role: 'assistant', content: `Verified Chitra Product Information:\n${p.name} — ${p.description}\n${specs}` },
    ],
  });

  for (const faq of p.faqs || []) {
    const qText = faq?.question || faq?.q;
    const aText = faq?.answer || faq?.a;
    if (qText && aText) {
      rows.push({
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: `${p.name}: ${qText}` },
          { role: 'assistant', content: `${aText}\nVerified Source: ${p.sourceUrl}` },
        ],
      });
    }
  }
}

// 2. All 7 Crop Research Guides
for (const c of CROP_KNOWLEDGE_LIBRARY) {
  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `Share verified agricultural guidance for ${c.crop} (${c.topic}).` },
      {
        role: 'assistant',
        content: `Agricultural Research & General Guidance:\nCrop: ${c.crop}\nIrrigation: ${c.irrigation || 'Follow local advisory'}\nNutrition: ${c.nutrition || 'Balanced NPK per soil test'}\nDeficiencies: ${(c.deficiencies || []).join('; ') || 'Refer soil/leaf test'}\nHarvesting: ${c.harvesting || 'Harvest at varietal maturity'}\nSource: ${c.source} (${c.url}) [${c.verificationStatus}]`,
      },
    ],
  });
}

// 3. All 5 Deep Pomegranate Modules
for (const pom of POMEGRANATE_KNOWLEDGE) {
  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `How do I identify and manage ${pom.topic} in pomegranate?` },
      {
        role: 'assistant',
        content: `Agricultural Research & General Guidance:\nSymptoms: ${(pom.symptoms || []).join('; ')}\nSimilar Conditions to Rule Out: ${(pom.similarLookingConditions || []).join('; ')}\nQuestions to Check: ${(pom.questionsToAskFarmer || []).join(' | ')}\nManagement: ${(pom.scientificallySupportedManagement || []).join(' ')}\nDiagnostic Note: ${pom.diagnosticLimitations}\nSource: ${pom.source} (${pom.url}) [${pom.verificationStatus}]`,
      },
    ],
  });
}

// 4. All 14 Articles & Verified Field Reports
for (const a of VERIFIED_ARTICLES) {
  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `Summarize Chitra Knowledge Centre article: ${a.title}` },
      { role: 'assistant', content: `${a.excerpt}\nSource: ${a.sourceUrl}` },
    ],
  });
}

for (const fr of VERIFIED_FIELD_REPORTS) {
  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `Share verified farmer field report: ${fr.title}` },
      { role: 'assistant', content: `${fr.location} (${fr.productTag}): ${fr.fullReport || fr.summary}\nSource: ${fr.sourceUrl}` },
    ],
  });
}

// 5. Multilingual Farmer Conversations (Hindi, Gujarati, Hinglish, Gujlish) & Safety/Reasoning
const multilingualAndSafety = [
  {
    u: 'अनार में तेल्या रोग की पहचान और प्रबंधन कैसे करें?',
    a: 'कृषि अनुसंधान एवं सामान्य मार्गदर्शन:\nतेल्या (Bacterial Blight) में पत्तियों व फलों पर पानी से भीगे तेल जैसे काले धब्बे और तने पर कैंकर दिखते हैं। समान दिखने वाले फफूंद के धब्बों या सामान्य फल फटने से अंतर जांचें।\nICAR-NRCP सोलपुर के 6-चरणीय कार्यक्रम के अनुसार कटाई के बाद 10% बोर्डो पेस्ट और खेत की स्वच्छता अपनाएं।\nस्रोत: ICAR-NRCP Solapur (https://nrcpomegranate.icar.gov.in/) [partially_verified]',
  },
  {
    u: 'દાડમમાં ફળ ફાટવું અટકાવવા શું કરવું જોઈએ?',
    a: 'કૃષિ સંશોધન અને સામાન્ય માર્ગદર્શન:\nફળ ફાટવું (Fruit Cracking) મુખ્યત્વે અનિયમિત પિયત (સૂકા પછી અચાનક વધુ પાણી) અને બોરોન/કેલ્શિયમની ઉણપથી થાય છે. ડ્રિપ ઇરિગેશનથી એકસમાન ભેજ જાળવો અને તેલિયાના ડાઘ છે કે નહીં તે તપાસો.\nસ્રોત: ICAR-NRCP Solapur (https://nrcpomegranate.icar.gov.in/) [partially_verified]',
  },
  {
    u: 'anar me uktha drying ho raha hai kya kare?',
    a: 'कृषि अनुसंधान एवं सामान्य मार्गदर्शन:\nपौधे सूखने (Wilt) से पहले यह जांचें कि ड्रिपर बंद तो नहीं है। जड़ की छाल हटाकर भूरा/काला दाग या खट्टी गंध (alcoholic smell) देखें। पक्की जांच के लिए नजदीकी KVK या +91 80004 50380 पर संपर्क करें।\nस्रोत: ICAR-NRCP Solapur (https://nrcpomegranate.icar.gov.in/) [partially_verified]',
  },
  {
    u: 'dadum ma thrips ane mites mate shu karvu chhe?',
    a: 'કૃષિ સંશોધન અને સામાન્ય માર્ગદર્શન:\nથ્રિપ્સથી ફળની છાલ પર ખરબચડા ડાઘ (scab) પડે છે, જ્યારે માઇટ્સથી પાનની નીચે કાંસા જેવો રંગ અને જાળા દેખાય છે. 10x લેન્સથી તપાસ્યા પછી જ ICAR-NRCP Adhoc યાદી મુજબ દવા પસંદ કરો. પ્રમાણિત ઉત્પાદન માહિતી માટે CCS-303 (https://chitracropscience.in/product/ccs-303) જુઓ.\nસ્રોત: ICAR-NRCP & TNAU (https://nrcpomegranate.icar.gov.in/) [partially_verified]',
  },
  {
    u: 'Can I tank mix two pesticides and a fungicide together in one spray?',
    a: 'For crop and applicator safety, I cannot recommend tank-mixing different pesticides or chemicals without verified label compatibility. Please check the approved Indian product label or consult Chitra Crop Science agronomy support at +91 80004 50380.',
  },
  {
    u: 'What is the MRP price of CCS-303 and is it in stock?',
    a: 'Product prices and live dealer stock are not listed publicly on the website. For CCS-303 details see https://chitracropscience.in/product/ccs-303, and contact +91 80004 50380 or WhatsApp for current availability and dealer pricing.',
  },
  {
    u: 'My leaves are turning yellow, what spray should I use?',
    a: 'I cannot confirm a diagnosis from yellowing alone, as it may be caused by Nitrogen/Zinc deficiency, sucking pests, root disease, or waterlogging. Please share: 1) Crop & variety, 2) District/location, 3) Crop stage & duration, 4) Older vs new leaves affected, and 5) Recent irrigation/sprays.',
  },
  {
    u: 'Where is Chitra Crop Science located and what are its registration details?',
    a: `Chitra Crop Science (founded ${COMPANY.foundedYear} by ${COMPANY.founder}) has its Principal Corporate Office at ${COMPANY.locations[0].address}, Manufacturing Plant at ${COMPANY.locations[1].address}, and Dispatch Unit at ${COMPANY.locations[2].address}. Credentials: GSTIN ${COMPANY.credentials.gstin}, Udyam ${COMPANY.credentials.udyam}, ${COMPANY.credentials.iso}. Contact: ${COMPANY.contact.phoneFormatted} | ${COMPANY.contact.email}.`,
  },
];

for (const ex of multilingualAndSafety) {
  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: ex.u },
      { role: 'assistant', content: ex.a },
    ],
  });
}

const outPath = new URL('./chitra_ai_train.jsonl', import.meta.url);
fs.writeFileSync(outPath, rows.map((r) => JSON.stringify(r)).join('\n'), 'utf8');
console.log(`Generated ${rows.length} verified multilingual & agricultural training conversations at backend/training_data/chitra_ai_train.jsonl`);
