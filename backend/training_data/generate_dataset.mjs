import fs from 'fs';
import { VERIFIED_PRODUCTS, VERIFIED_ARTICLES } from '../../api/_lib/knowledge.js';
import { CROP_KNOWLEDGE_LIBRARY } from '../../api/_lib/cropsKnowledge.js';
import { POMEGRANATE_KNOWLEDGE } from '../../api/_lib/pomegranateKnowledge.js';
import { COMPANY } from '../../src/data/company.js';

const SYSTEM =
  'You are Chitra AI, Official Crop & Product Assistant for Chitra Crop Science. Answer only from verified Chitra product data and cited institutional agricultural research. Never invent doses, prices, or tank-mixes.';

const rows = [];

// 1. Product facts
for (const p of VERIFIED_PRODUCTS) {
  const specs = [
    `Category: ${p.category}`,
    p.technicalName ? `Technical: ${p.technicalName}` : '',
    p.formulation ? `Formulation: ${p.formulation}` : '',
    p.dose ? `Dose: ${p.dose}` : '',
    p.applicationMethod ? `Application: ${p.applicationMethod}` : '',
    p.packSizes?.length ? `Pack Sizes: ${p.packSizes.join(', ')}` : '',
    p.targetCrops?.length ? `Target Crops: ${p.targetCrops.join(', ')}` : '',
    `Source: ${p.sourceUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `What are the verified specifications and dosage of ${p.name}?` },
      { role: 'assistant', content: `${p.name} — ${p.description}\n${specs}` },
    ],
  });

  // 2. Product FAQs (all 684 verified Q&A pairs)
  for (const faq of p.faqs || []) {
    const qText = faq?.question || faq?.q;
    const aText = faq?.answer || faq?.a;
    if (qText && aText) {
      rows.push({
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: `${p.name}: ${qText}` },
          { role: 'assistant', content: `${aText}\nSource: ${p.sourceUrl}` },
        ],
      });
    }
  }
}

// 3. Crop & Pomegranate research
for (const c of CROP_KNOWLEDGE_LIBRARY) {
  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `Share verified agricultural guidance for ${c.crop} (${c.topic}).` },
      {
        role: 'assistant',
        content: `Crop: ${c.crop}\nIrrigation: ${c.irrigation || 'See local advisory'}\nNutrition: ${c.nutrition || 'Balanced NPK per soil test'}\nSource: ${c.source} (${c.url}) [${c.verificationStatus}]`,
      },
    ],
  });
}

for (const pom of POMEGRANATE_KNOWLEDGE) {
  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `How do I identify and manage ${pom.topic} in pomegranate?` },
      {
        role: 'assistant',
        content: `Symptoms: ${(pom.symptoms || []).join('; ')}\nManagement: ${(pom.scientificallySupportedManagement || []).join(' ')}\nSource: ${pom.source} (${pom.url}) [${pom.verificationStatus}]`,
      },
    ],
  });
}

// 4. Articles & Company
for (const a of VERIFIED_ARTICLES) {
  rows.push({
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `Summarize Chitra Knowledge Centre article: ${a.title}` },
      { role: 'assistant', content: `${a.excerpt}\nSource: ${a.sourceUrl}` },
    ],
  });
}

rows.push({
  messages: [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: 'Where is Chitra Crop Science located and how can I contact them?' },
    {
      role: 'assistant',
      content: `Chitra Crop Science (founded ${COMPANY.foundedYear} by ${COMPANY.founder}) is headquartered at ${COMPANY.locations[0].address}. Call/WhatsApp: ${COMPANY.contact.phoneFormatted}, Email: ${COMPANY.contact.email}.`,
    },
  ],
});

const outPath = new URL('./chitra_ai_train.jsonl', import.meta.url);
fs.writeFileSync(outPath, rows.map((r) => JSON.stringify(r)).join('\n'), 'utf8');
console.log(`Generated ${rows.length} verified training conversations at backend/training_data/chitra_ai_train.jsonl`);
