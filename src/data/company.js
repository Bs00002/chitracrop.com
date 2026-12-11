export const COMPANY = {
  name: 'Chitra Crop Science',
  shortName: 'Chitra Crop Science',
  tagline: 'Rooted in Trust, Growing Indian Agriculture',
  foundedYear: 2008,
  founder: 'Jethu Dan',
  domain: 'https://chitracropscience.in',
  logo: '/images/logo.png',
  flipbookUrl: '', // Paste your Heyzine flipbook URL here if using Heyzine iframe
  brochurePages: Array.from({ length: 8 }, (_, i) => `/brochure/page-${String(i + 1).padStart(2, '0')}.webp`),
  credentials: {
    gstin: '24AARFC8181B1ZF',
    gstinNote: { en: 'Verified Regular Taxpayer — Gujarat', hi: 'प्रमाणित नियमित करदाता — गुजरात' },
    udyam: 'UDYAM-GJ-01-0276517',
    udyamNote: { en: 'Registered Manufacturing Enterprise', hi: 'पंजीकृत विनिर्माण उद्यम' },
    iso: 'ISO 9001:2015 Certified Company',
    isoNote: { en: 'Quality Management Standard', hi: 'गुणवत्ता प्रबंधन मानक' },
  },
  locations: [
    {
      id: 'corporate',
      label: { en: 'Principal Corporate Office', hi: 'मुख्य कॉर्पोरेट कार्यालय' },
      address:
        'B/904, 9th Floor, Titanium Square, Thaltej Cross Road, Near BMW Showroom, S.G. Highway, Ahmedabad, Gujarat – 380054',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=B%2F904%2C+Titanium+Square%2C+Thaltej+Cross+Road%2C+S+G+Highway%2C+Thaltej%2C+Ahmedabad%2C+Gujarat+380054%2C+India',
    },
    {
      id: 'plant',
      label: { en: 'Manufacturing Plant', hi: 'विनिर्माण संयंत्र (फैक्ट्री)' },
      address:
        'Sub-Plot No. 1 & 2, Ajanta Industrial Estate, Survey No. 177 Paiki 78/1 & 78/2, Vasna Iyava, Sanand GIDC, Ahmedabad, Gujarat – 382170',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Ajanta+Industrial+Estate+Vasna+Iyava+Sanand+GIDC+Ahmedabad+Gujarat+382170',
    },
    {
      id: 'dispatch',
      label: { en: 'Dispatch & Godown Unit', hi: 'डिस्पैच और गोदाम इकाई' },
      address:
        '175, Sahajanand Estate, Matra Chhaya, Behind Lalji Mulji Transport, Nr. Sarkhej Char Rasta, Ahmedabad, Gujarat – 382210',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=175+Sahajanand+Estate+Sarkhej+Char+Rasta+Ahmedabad+Gujarat+382210',
    },
  ],
  aboutSummary:
    'Committed to Indian agriculture under the leadership of Jethu Dan since 2008. Chitra Crop Science is a trusted Indian agribusiness manufacturer specializing in biological crop defense, bio-fertilizers, organic soil carbon, insecticides, fungicides, herbicides, and plant growth regulators across Gujarat, Rajasthan, and India.',
  story:
    'What started as a vision in 2008 under the leadership of Jethu Dan has grown into one of India\'s most trusted agri-input companies, delivering field-tested crop protection and plant nutrition solutions to farmers across Gujarat, Rajasthan, and India.',
  address: {
    line1: 'B/904, Titanium Square, Thaltej Cross Road',
    line2: 'Near BMW Showroom, S G Highway, Thaltej',
    city: 'Ahmedabad',
    state: 'Gujarat',
    postalCode: '380054',
    country: 'India',
    full: 'B/904, Titanium Square, Thaltej Cross Road, Near BMW Showroom, S G Highway, Thaltej, Ahmedabad, Gujarat 380054, India',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=B%2F904%2C+Titanium+Square%2C+Thaltej+Cross+Road%2C+S+G+Highway%2C+Thaltej%2C+Ahmedabad%2C+Gujarat+380054%2C+India',
  },
  contact: {
    phoneFormatted: '+91 80004 50380',
    phoneHref: 'tel:+918000450380',
    whatsappNumber: '918000450380',
    whatsappUrl: 'https://wa.me/918000450380',
    email: 'chitracropscience@gmail.com',
    secondaryEmail: 'chitracropscience22@gmail.com',
  },
  socials: {
    instagram: 'https://www.instagram.com/chitracropscience',
    facebook: 'https://www.facebook.com/people/Chitra-crop-science',
    linkedin: 'https://in.linkedin.com/company/chitra-crop-science',
    indiamart: 'https://www.indiamart.com/chitracropscience/profile.html',
  },
  mission:
    'Provide high-quality agricultural products that help farmers improve productivity and empower them with safe, effective, and affordable crop solutions.',
  vision:
    'Become a trusted agricultural brand across India through innovation and distribution excellence. A future where every field thrives sustainably.',
  values:
    'Quality, Integrity, Innovation, Sustainability, and Farmer-Centricity are the pillars that guide every decision we make.',
  strengths: [
    {
      title: 'Field-Tested Formulations',
      desc: 'Every formulation is tested in real Indian field conditions across Gujarat, Rajasthan, and key agricultural belts.',
    },
    {
      title: 'Biological & Sustainable Defense',
      desc: 'Pioneering biological crop defense solutions like CCS-303 and organic soil carbon like CCS-CARB ULTRA.',
    },
    {
      title: 'Complete Crop Portfolio',
      desc: '147 specialized formulations spanning Insecticides, Fungicides, Herbicides, Plant Growth Regulators (PGR), and Fertilizers.',
    },
    {
      title: 'Farmer-First Agronomic Support',
      desc: 'Direct field guidance, crop-stage nutrition schedules, and responsive WhatsApp & phone support for growers and dealers.',
    },
    {
      title: 'Consistent Quality Standards',
      desc: 'Strict quality control in packaging, active ingredient potency, and shelf stability for reliable farm performance.',
    },
    {
      title: 'Trusted Since 2008',
      desc: 'Nearly two decades of farmer trust, dealer partnerships, and proven orchard & field crop results.',
    },
  ],
};

export const CATEGORIES = [
  {
    id: 'INSECTICIDE',
    slug: 'insecticide',
    name: 'Insecticides',
    shortName: 'Insecticides',
    description:
      'Targeted crop protection against sucking pests, thrips, mites, bollworms, stem borers, and soil insects.',
    badge: '40 Products',
    accent: '#1f6b35',
  },
  {
    id: 'FUNGICIDE',
    slug: 'fungicide',
    name: 'Fungicides',
    shortName: 'Fungicides',
    description:
      'Preventive and curative disease management for blight, powdery mildew, downy mildew, rust, anthracnose, and root rot.',
    badge: '31 Products',
    accent: '#0f766e',
  },
  {
    id: 'HERBICIDE',
    slug: 'herbicide',
    name: 'Herbicides',
    shortName: 'Herbicides',
    description:
      'Pre-emergence and post-emergence selective and non-selective weed control for cleaner, higher-yielding fields.',
    badge: '15 Products',
    accent: '#b45309',
  },
  {
    id: 'PGR',
    slug: 'pgr',
    name: 'Plant Growth Regulators & Bio-Stimulants',
    shortName: 'PGR & Bio-Stimulants',
    description:
      'Biological crop defense (CCS-303), flowering boosters (Flower Plus), pollination enhancers (Welcome Honey Bee), and humic/amino stimulants.',
    badge: '31 Products',
    accent: '#65a30d',
  },
  {
    id: 'FERTILIZER',
    slug: 'fertilizer',
    name: 'Fertilizers & Plant Nutrition',
    shortName: 'Fertilizers & Nutrition',
    description:
      '100% water-soluble NPK grades, chelated micronutrients, organic soil carbon (CCS-CARB ULTRA), and bio-potash.',
    badge: '30 Products',
    accent: '#0369a1',
  },
];

export function buildWhatsAppLink(message) {
  return `${COMPANY.contact.whatsappUrl}?text=${encodeURIComponent(message)}`;
}
