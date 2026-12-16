import { COMPANY, CATEGORIES } from '../../src/data/company.js';
import {
  buildVerifiedContext,
  classifyQuerySafety,
  detectLanguage,
} from './knowledge.js';

const L = {
  en: {
    chitraHeader: 'Verified Chitra Crop Science Information:',
    researchHeader: 'Agricultural Research & General Guidance:',
    safetyMix:
      'For crop and applicator safety, I cannot recommend tank-mixing or combining different pesticides/chemicals without verified label compatibility. Please check the approved Indian product label or consult our agricultural team at +91 80004 50380 before mixing.',
    priceNote:
      'Product prices and live dealer stock are not listed publicly on the website. Please contact our team on +91 80004 50380 or via WhatsApp for current availability and dealer pricing.',
    followUpTitle:
      'I cannot confirm a diagnosis from brief symptoms alone, as similar signs can come from disease, sucking pests, nutrient deficiency, or irrigation stress.',
    followUpQuestions:
      'To guide you safely, please share:\n1. Crop & variety\n2. Location / district\n3. Crop stage & how long symptoms have appeared\n4. Whether spots are oily/water-soaked, leaves curl up/down, or roots/drippers were checked\n5. Recent sprays or fertilizers applied',
    expertNote:
      'For serious or ambiguous field issues, please consult your nearest Krishi Vigyan Kendra (KVK), plant pathologist, or Chitra Crop Science agronomy support at +91 80004 50380.',
    fallback:
      'I could not find an exact match in our verified records for that query. You can ask about any of our 147 Chitra products (e.g., CCS-303, CCS-CARB ULTRA, AAKRAMAN, AZOTECH), crops (Pomegranate, Groundnut, Cotton, Cumin, Wheat, Rice, Tomato, Chilli), or contact our team on +91 80004 50380.',
  },
  hi: {
    chitraHeader: 'प्रमाणित चित्रा क्रॉप साइंस उत्पाद जानकारी:',
    researchHeader: 'कृषि अनुसंधान एवं सामान्य मार्गदर्शन:',
    safetyMix:
      'फसल और किसान सुरक्षा के लिए, मैं बिना प्रमाणित लेबल जानकारी के अलग-अलग कीटनाशकों या रसायनों को एक साथ टैंक-मिक्स करने की सलाह नहीं दे सकता। कृपया स्वीकृत उत्पाद लेबल पढ़ें या हमारे कृषि विशेषज्ञ से +91 80004 50380 पर संपर्क करें।',
    priceNote:
      'उत्पादों की कीमत (MRP) और स्टॉक की जानकारी वेबसाइट पर सार्वजनिक रूप से उपलब्ध नहीं है। ताज़ा उपलब्धता और डीलर जानकारी के लिए कृपया +91 80004 50380 या WhatsApp पर संपर्क करें।',
    followUpTitle:
      'केवल संक्षिप्त लक्षणों से पक्की बीमारी तय नहीं की जा सकती, क्योंकि पीलापन या सूखना रोग, रस चूसक कीट, पोषक तत्वों की कमी या सिंचाई तनाव के कारण भी हो सकता है।',
    followUpQuestions:
      'सही मार्गदर्शन के लिए कृपया बताएं:\n1. फसल और किस्म\n2. गांव / जिला\n3. फसल की अवस्था और समस्या कितने दिनों से है\n4. क्या धब्बे तेल जैसे हैं, पत्ते ऊपर/नीचे मुड़ रहे हैं, या जड़/ड्रिपर की जांच की गई है\n5. हाल ही में कौन सा छिड़काव या खाद दिया गया',
    expertNote:
      'गंभीर या अस्पष्ट समस्या के लिए कृपया नजदीकी कृषि विज्ञान केंद्र (KVK) या चित्रा क्रॉप साइंस कृषि टीम (+91 80004 50380) से सलाह लें।',
    fallback:
      'इस प्रश्न के लिए हमारे प्रमाणित रिकॉर्ड में सटीक जानकारी नहीं मिली। आप हमारे 147 उत्पादों (जैसे CCS-303, CCS-CARB ULTRA, AAKRAMAN), फसलों (अनार, मूंगफली, कपास, जीरा, गेहूं, धान, टमाटर, मिर्च) के बारे में पूछ सकते हैं या +91 80004 50380 पर संपर्क कर सकते हैं।',
  },
  gu: {
    chitraHeader: 'પ્રમાણિત ચિત્રા ક્રોપ સાયન્સ ઉત્પાદન માહિતી:',
    researchHeader: 'કૃષિ સંશોધન અને સામાન્ય માર્ગદર્શન:',
    safetyMix:
      'પાક અને ખેડૂતની સુરક્ષા માટે, પ્રમાણિત લેબલ માહિતી વિના અલગ-અલગ દવાઓ કે રસાયણો એકસાથે મિક્સ (ટેન્ક-મિક્સ) કરવાની સલાહ આપી શકાતી નથી. કૃપા કરીને મંજૂર લેબલ તપાસો અથવા અમારી કૃષિ ટીમનો +91 80004 50380 પર સંપર્ક કરો.',
    priceNote:
      'ઉત્પાદનોની કિંમત અને સ્ટોકની માહિતી વેબસાઇટ પર આપેલ નથી. વર્તમાન ઉપલબ્ધતા માટે કૃપા કરીને +91 80004 50380 અથવા WhatsApp પર સંપર્ક કરો.',
    followUpTitle:
      'માત્ર ટૂંકા લક્ષણો પરથી પાકું નિદાન કરી શકાતું નથી, કારણ કે પીળાશ કે સુકારો રોગ, ચૂસિયાં જીવાત, પોષક તત્વોની ઉણપ અથવા પાણીના તણાવને કારણે પણ હોઈ શકે છે.',
    followUpQuestions:
      'સાચા માર્ગદર્શન માટે કૃપા કરીને જણાવો:\n1. પાક અને જાત\n2. ગામ / જિલ્લો\n3. પાકની અવસ્થા અને લક્ષણો કેટલા દિવસથી છે\n4. શું ડાઘ તેલિયા જેવા છે, પાન ઉપર/નીચે વળે છે, કે મૂળ/ડ્રિપર તપાસ્યા છે\n5. તાજેતરમાં કઈ દવા કે ખાતર આપ્યું છે',
    expertNote:
      'ગંભીર સમસ્યા માટે કૃપા કરીને નજીકના કૃષિ વિજ્ઞાન કેન્દ્ર (KVK) અથવા ચિત્રા ક્રોપ સાયન્સ ટીમ (+91 80004 50380) નો સંપર્ક કરો.',
    fallback:
      'આ પ્રશ્ન માટે અમારા પ્રમાણિત રેકોર્ડમાં ચોક્કસ માહિતી મળી નથી. તમે અમારા 147 ઉત્પાદનો (જેમ કે CCS-303, CCS-CARB ULTRA, AAKRAMAN), પાકો (દાડમ, મગફળી, કપાસ, જીરું, ઘઉં, ડાંગર, ટામેટા, મરચા) વિશે પૂછી શકો છો અથવા +91 80004 50380 પર સંપર્ક કરી શકો છો.',
  },
};

function isCompanyQuery(q = '') {
  return /\b(company|about chitra|about us|founder|jethu|2008|2022|gst|gstin|udyam|iso|address|office|plant|factory|godown|contact|phone|whatsapp|email|brochure|flipbook|review|reviews|dealer|distributor|indiamart|portal|erp|connect|categories|category|chitracropscience)\b/i.test(
    q
  );
}

function isGreeting(q = '') {
  return /^(hi|hello|hey|namaste|namaskar|kem cho|kem chho|jai hind|good morning|good evening)\b/i.test(
    q.trim()
  );
}

function formatCompanyAnswer(lang) {
  const locs = COMPANY.locations
    .map((loc) => `• ${lang === 'hi' ? loc.label?.hi || loc.label?.en : loc.label?.en || loc.id}: ${loc.address}`)
    .join('\n');
  const cats = CATEGORIES.map((c) => c.shortName).join(', ');
  if (lang === 'hi') {
    return [
      `चित्रा क्रॉप साइंस (${COMPANY.name}) — "${COMPANY.tagline}"`,
      `• स्थापना: ${COMPANY.foundedYear} (संस्थापक: ${COMPANY.founder})`,
      `• प्रमाणन: GSTIN ${COMPANY.credentials.gstin} | Udyam ${COMPANY.credentials.udyam} | ${COMPANY.credentials.iso}`,
      `• उत्पाद श्रेणियां (${CATEGORIES.length}): ${cats} (कुल 147 उत्पाद)`,
      `• संपर्क: ${COMPANY.contact.phoneFormatted} | ईमेल: ${COMPANY.contact.email}`,
      `• इंटरैक्टिव ब्रोशर: ${COMPANY.flipbookUrl}`,
      `• पते:\n${locs}`,
      `स्रोत: Chitra Crop Science Official Website (${COMPANY.domain}/about)`,
    ].join('\n');
  }
  if (lang === 'gu') {
    return [
      `ચિત્રા ક્રોપ સાયન્સ (${COMPANY.name}) — "${COMPANY.tagline}"`,
      `• સ્થાપના: ${COMPANY.foundedYear} (સ્થાપક: ${COMPANY.founder})`,
      `• પ્રમાણપત્રો: GSTIN ${COMPANY.credentials.gstin} | Udyam ${COMPANY.credentials.udyam} | ${COMPANY.credentials.iso}`,
      `• ઉત્પાદન શ્રેણીઓ (${CATEGORIES.length}): ${cats} (કુલ 147 ઉત્પાદનો)`,
      `• સંપર્ક: ${COMPANY.contact.phoneFormatted} | ઇમેઇલ: ${COMPANY.contact.email}`,
      `• બ્રોશર: ${COMPANY.flipbookUrl}`,
      `• સરનામાં:\n${locs}`,
      `સ્રોત: Chitra Crop Science Official Website (${COMPANY.domain}/about)`,
    ].join('\n');
  }
  return [
    `${COMPANY.name} — "${COMPANY.tagline}"`,
    `• Founded: ${COMPANY.foundedYear} by ${COMPANY.founder} (registered partnership firm listed 2022 on IndiaMART)`,
    `• Domains & Portals: ${COMPANY.domain}, https://chitracropscience.com | Dealer/ERP: CCS Connect (chitracropsciencepartners.com)`,
    `• Credentials: GSTIN ${COMPANY.credentials.gstin} | Udyam ${COMPANY.credentials.udyam} | ${COMPANY.credentials.iso}`,
    `• Market Presence: Active dealer & distributor network across Gujarat, Rajasthan, and India (IndiaMART: ${COMPANY.socials.indiamart})`,
    `• Product Divisions (${CATEGORIES.length}): ${cats} (147 verified products)`,
    `• Contact: ${COMPANY.contact.phoneFormatted} | Email: ${COMPANY.contact.email}`,
    `• Brochure Flipbook: ${COMPANY.flipbookUrl}`,
    `• Registered Locations:\n${locs}`,
    `Source: Chitra Crop Science Official Website (${COMPANY.domain}/about)`,
  ].join('\n');
}

function formatProductLine(p) {
  const parts = [`• ${p.name} (${p.category})`];
  if (p.technicalName) parts.push(`  Technical: ${p.technicalName}`);
  if (p.formulation) parts.push(`  Formulation: ${p.formulation}`);
  if (p.dose) parts.push(`  Verified Dose: ${p.dose}`);
  if (p.applicationMethod) parts.push(`  Application: ${p.applicationMethod}`);
  if (p.packSizes?.length) parts.push(`  Pack Sizes: ${p.packSizes.join(', ')}`);
  if (p.targetCrops?.length) parts.push(`  Target Crops: ${p.targetCrops.slice(0, 8).join(', ')}`);
  if (p.targetPests?.length) parts.push(`  Target Pests: ${p.targetPests.slice(0, 6).join(', ')}`);
  if (p.faqs?.length) {
    const f0 = p.faqs[0];
    parts.push(`  FAQ — ${f0.question || f0.q}: ${f0.answer || f0.a}`);
  }
  parts.push(`  Verified Page: ${p.sourceUrl}`);
  return parts.join('\n');
}

function formatResearchBlock(r) {
  const lines = [`• ${r.crop ? `${r.crop} — ` : ''}${r.topic}`];
  if (r.symptoms?.length) lines.push(`  Symptoms: ${r.symptoms.slice(0, 2).join('; ')}`);
  if (r.similarLookingConditions?.length) {
    lines.push(`  Similar Conditions to Rule Out: ${r.similarLookingConditions.slice(0, 2).join('; ')}`);
  }
  if (r.scientificallySupportedManagement?.length) {
    lines.push(`  Research Guidance: ${r.scientificallySupportedManagement.slice(0, 3).join(' ')}`);
  } else {
    if (r.irrigation) lines.push(`  Irrigation: ${r.irrigation}`);
    if (r.nutrition) lines.push(`  Nutrition: ${r.nutrition}`);
    if (r.ipmPractices?.length) lines.push(`  IPM: ${r.ipmPractices.slice(0, 2).join(' ')}`);
    if (r.deficiencies?.length) lines.push(`  Deficiencies: ${r.deficiencies.slice(0, 2).join(' ')}`);
    if (r.harvesting) lines.push(`  Harvesting: ${r.harvesting}`);
  }
  if (r.questionsToAskFarmer?.length) {
    lines.push(`  Check Before Acting: ${r.questionsToAskFarmer.slice(0, 2).join(' | ')}`);
  }
  if (r.diagnosticLimitations) lines.push(`  Diagnostic Note: ${r.diagnosticLimitations}`);
  lines.push(`  Source: ${r.source} (${r.url}) [${r.verificationStatus}]`);
  return lines.join('\n');
}

export function generateLocalChitraReply({ message, language = 'auto' }) {
  const detectedLanguage = language === 'auto' ? detectLanguage(message) : language;
  const copy = L[detectedLanguage] || L.en;
  const ctx = buildVerifiedContext(message);
  const safety = ctx.safetySignals || classifyQuerySafety(message);

  const sections = [];

  if (isGreeting(message) && message.trim().split(/\s+/).length <= 4) {
    return {
      reply:
        detectedLanguage === 'hi'
          ? 'नमस्ते! चित्रा क्रॉप साइंस के आधिकारिक सहायक Chitra AI में आपका स्वागत है। आप हमारे 147 उत्पादों (जैसे CCS-303, CCS-CARB ULTRA, AAKRAMAN) या अनार, मूंगफली, कपास, जीरा, गेहूं, धान और सब्जियों की खेती के बारे में पूछ सकते हैं।'
          : detectedLanguage === 'gu'
          ? 'નમસ્તે! ચિત્રા ક્રોપ સાયન્સના અધિકૃત સહાયક Chitra AI માં આપનું સ્વાગત છે. તમે અમારા 147 ઉત્પાદનો (જેમ કે CCS-303, CCS-CARB ULTRA, AAKRAMAN) અથવા દાડમ, મગફળી, કપાસ, જીરું, ઘઉં, ડાંગર અને શાકભાજી વિશે પૂછી શકો છો.'
          : 'Hello! Welcome to Chitra Crop Science. I am Chitra AI. Ask me about our 147 verified products (such as CCS-303, CCS-CARB ULTRA, AAKRAMAN) or crop guidance for Pomegranate, Groundnut, Cotton, Cumin, Wheat, Rice, and Vegetables.',
      detectedLanguage,
      provider: 'chitra-local-engine',
      model: 'chitra-knowledge-v1',
      fallbackUsed: false,
      ctx,
    };
  }

  // 1. Strict Safety Guards first
  if (safety.unsafeMixingRequested) {
    sections.push(copy.safetyMix);
  }
  if (safety.priceOrStockRequested) {
    sections.push(copy.priceNote);
  }
  if (safety.needsFollowUpQuestions) {
    sections.push(`${copy.followUpTitle}\n\n${copy.followUpQuestions}`);
  }

  // 2. Company info if requested
  if (isCompanyQuery(message)) {
    sections.push(formatCompanyAnswer(detectedLanguage));
  }

  // 3. Verified Chitra Products (only when explicitly relevant or matched strongly)
  const topProducts = ctx.verifiedChitraKnowledge.products.slice(0, 3);
  if (topProducts.length > 0 && !safety.unsafeMixingRequested) {
    sections.push(`${copy.chitraHeader}\n${topProducts.map(formatProductLine).join('\n\n')}`);
  }

  // 4. Agricultural Research Knowledge (strictly separated)
  const researchEntries = [
    ...ctx.agriculturalResearchKnowledge.pomegranateResearch.slice(0, 2),
    ...ctx.agriculturalResearchKnowledge.cropResearch.slice(0, 2),
  ];
  if (researchEntries.length > 0) {
    sections.push(`${copy.researchHeader}\n${researchEntries.map(formatResearchBlock).join('\n\n')}`);
  }

  // 5. Verified Chitra Field Reports & Articles
  if (ctx.verifiedChitraKnowledge.fieldReports?.length > 0) {
    const frLines = ctx.verifiedChitraKnowledge.fieldReports
      .slice(0, 2)
      .map((fr) => `• ${fr.title} (${fr.location} — ${fr.productTag}): ${fr.summary} (${fr.sourceUrl})`);
    sections.push(`Verified Farmer Field Reports:\n${frLines.join('\n')}`);
  }
  if (ctx.verifiedChitraKnowledge.articles.length > 0 && researchEntries.length === 0) {
    const artLines = ctx.verifiedChitraKnowledge.articles
      .slice(0, 2)
      .map((a) => `• ${a.title}: ${a.excerpt} (${a.sourceUrl})`);
    sections.push(`Chitra Knowledge Centre:\n${artLines.join('\n')}`);
  }

  if (sections.length === 0) {
    sections.push(copy.fallback);
  } else if (safety.needsFollowUpQuestions || researchEntries.length > 0) {
    sections.push(copy.expertNote);
  }

  return {
    reply: sections.join('\n\n'),
    detectedLanguage,
    provider: 'chitra-local-engine',
    model: 'chitra-knowledge-v1',
    fallbackUsed: false,
    ctx,
  };
}
