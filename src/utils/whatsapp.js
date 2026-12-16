import { COMPANY, buildWhatsAppLink } from '../data/company.js';

export function buildProductUrl(slug) {
  return `${COMPANY.domain}/product/${slug}`;
}

export function buildProductWhatsAppMessage({
  product,
  crop = '',
  location = '',
  name = '',
  phone = '',
  message = '',
  sourcePage = '',
}) {
  const productUrl = product?.slug ? buildProductUrl(product.slug) : COMPANY.domain;
  const srcUrl = sourcePage
    ? `${COMPANY.domain}${sourcePage.startsWith('/') ? sourcePage : `/${sourcePage}`}`
    : productUrl;

  const lines = [
    `Hello Chitra Crop Science, I want to enquire about ${product?.name || 'your product'}.`,
    '',
    `Product: ${product?.name || 'N/A'}`,
    product?.category ? `Category: ${product.category}` : '',
    `Product page: ${productUrl}`,
    name?.trim() ? `Name: ${name.trim()}` : '',
    phone?.trim() ? `Phone: ${phone.trim()}` : '',
    crop?.trim() ? `Crop: ${crop.trim()}` : '',
    location?.trim() ? `Location: ${location.trim()}` : '',
    `My enquiry: ${message?.trim() || 'Please share product details, availability and pricing.'}`,
    `Source page: ${srcUrl}`,
  ];

  return lines.filter((l, idx) => l !== '' || idx === 1).join('\n');
}

export function buildGeneralWhatsAppMessage({
  name = '',
  phone = '',
  location = '',
  crop = '',
  productInterest = '',
  enquiryType = '',
  message = '',
  sourcePage = '/',
}) {
  const srcUrl = `${COMPANY.domain}${sourcePage.startsWith('/') ? sourcePage : `/${sourcePage}`}`;
  const lines = [
    `Hello Chitra Crop Science, I would like to enquire about your agricultural products and services.`,
    '',
    enquiryType ? `Enquiry Type: ${enquiryType}` : '',
    `Name: ${name?.trim() || ''}`,
    phone?.trim() ? `Phone: ${phone.trim()}` : '',
    `Location: ${location?.trim() || ''}`,
    `Crop: ${crop?.trim() || ''}`,
    `Product of interest: ${productInterest?.trim() || ''}`,
    `Enquiry: ${message?.trim() || ''}`,
    `Source page: ${srcUrl}`,
  ];
  return lines.filter((l, idx) => l !== '' || idx === 1).join('\n');
}

export function buildProductWhatsAppLink(opts) {
  return buildWhatsAppLink(buildProductWhatsAppMessage(opts));
}

export function buildGeneralWhatsAppLink(opts) {
  return buildWhatsAppLink(buildGeneralWhatsAppMessage(opts));
}

export function buildWhatsAppWebFallback(text) {
  return `https://web.whatsapp.com/send?phone=${COMPANY.contact.whatsappNumber}&text=${encodeURIComponent(
    text
  )}`;
}

export async function submitEnquiryToBackend(payload) {
  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok && data?.saved) {
      return { saved: true, id: data.id, error: null };
    }
    return {
      saved: false,
      id: null,
      error:
        data?.error ||
        'Backend enquiry storage is not connected yet. Please press Send in WhatsApp so our team receives your enquiry.',
    };
  } catch {
    return {
      saved: false,
      id: null,
      error:
        'Could not reach backend storage. Please press Send in WhatsApp so our team receives your enquiry.',
    };
  }
}
