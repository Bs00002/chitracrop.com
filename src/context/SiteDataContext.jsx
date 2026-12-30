import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PRODUCTS as STATIC_PRODUCTS } from '../data/products';
import { CATEGORIES as STATIC_CATEGORIES, COMPANY as STATIC_COMPANY } from '../data/company';
import { ARTICLES as STATIC_ARTICLES } from '../data/articles';
import { CROP_SOLUTIONS as STATIC_CROPS } from '../data/crops';
import {
  FIELD_REPORTS as STATIC_FIELD_REPORTS,
  MEDIA_PHOTOS as STATIC_PHOTOS,
  VERTICAL_REELS as STATIC_REELS,
} from '../data/media';
import { api } from '../utils/api';

const SiteDataContext = createContext(null);

function normalizeProduct(p) {
  return {
    ...p,
    category: p.category_code || p.category,
    image: p.resolved_image || p.image || p.image_url || null,
    extraImages: (p.extra_images || []).map((img) => ({
      id: img.id,
      url: img.resolved_image || img.image_url,
      alt: img.alt_text || p.name,
    })),
    seoTitle: p.seo_title || p.seoTitle || '',
    seoDescription: p.seo_description || p.seoDescription || '',
    technicalGrade: p.technical_grade || p.technicalGrade || '',
    physicalAppearance: p.physical_appearance || p.physicalAppearance || '',
    modeOfAction: p.mode_of_action || p.modeOfAction || '',
    usageInstructions: p.usage_instructions || p.usageInstructions || '',
    applicationFrequency: p.application_frequency || p.applicationFrequency || '',
    storageInstructions: p.storage_instructions || p.storageInstructions || '',
    shelfLife: p.shelf_life || p.shelfLife || '',
    packagingType: p.packaging_type || p.packagingType || '',
    unitOfMeasurement: p.unit_of_measurement || p.unitOfMeasurement || '',
    keyFeatures: p.key_features || p.keyFeatures || [],
    customSpecs: p.custom_specs || p.customSpecs || [],
    focusKeyword: p.focus_keyword || p.focusKeyword || '',
    secondaryKeywords: p.secondary_keywords || p.secondaryKeywords || '',
    imageAlt: p.image_alt || p.imageAlt || '',
    canonicalUrl: p.canonical_url || p.canonicalUrl || '',
    ogTitle: p.og_title || p.ogTitle || '',
    ogDescription: p.og_description || p.ogDescription || '',
  };
}

function normalizeCategory(c) {
  return {
    ...c,
    id: c.code || c.id,
    shortName: c.shortName || c.short_name,
    image: c.resolved_image || c.image_url || '',
  };
}

export function SiteDataProvider({ children }) {
  const [state, setState] = useState({
    products: STATIC_PRODUCTS,
    categories: STATIC_CATEGORIES,
    articles: STATIC_ARTICLES,
    crops: STATIC_CROPS,
    photos: STATIC_PHOTOS,
    fieldReports: STATIC_FIELD_REPORTS,
    verticalReels: STATIC_REELS,
    content: {},
    company: STATIC_COMPANY,
    isLiveSynced: false,
  });

  const refreshSiteData = useCallback(async () => {
    try {
      const data = await api.getBootstrap();
      if (!data) return;

      const liveProducts = Array.isArray(data.products) && data.products.length > 0
        ? data.products.map(normalizeProduct)
        : STATIC_PRODUCTS;
      const liveCategories = Array.isArray(data.categories) && data.categories.length > 0
        ? data.categories.map(normalizeCategory)
        : STATIC_CATEGORIES;
      const liveArticles = Array.isArray(data.articles) && data.articles.length > 0
        ? data.articles.map((a) => ({
            ...a,
            cover_image: a.resolved_cover || a.cover_image_url,
            posterUrl: a.poster_url || a.resolved_cover,
            videoUrl: a.video_url,
          }))
        : STATIC_ARTICLES;
      const liveCrops = Array.isArray(data.crops) && data.crops.length > 0
        ? data.crops.map((cr) => ({
            ...cr,
            id: cr.crop_id || cr.id,
            recommendedSlugs: cr.recommended_slugs || cr.recommendedSlugs || [],
          }))
        : STATIC_CROPS;
      const livePhotos = Array.isArray(data.photos) && data.photos.length > 0
        ? data.photos.map((ph) => ({
            id: ph.id,
            src: ph.resolved_image || ph.image_url,
            title: { en: ph.title_en, hi: ph.title_hi || ph.title_en },
            description: ph.description || '',
            category: ph.category,
          }))
        : STATIC_PHOTOS;

      const s = data.settings;
      const mergedCompany = s
        ? {
            ...STATIC_COMPANY,
            name: s.company_name || STATIC_COMPANY.name,
            tagline: s.tagline || STATIC_COMPANY.tagline,
            flipbookUrl: s.flipbook_url || STATIC_COMPANY.flipbookUrl,
            mission: s.mission || STATIC_COMPANY.mission,
            vision: s.vision || STATIC_COMPANY.vision,
            values: s.values || STATIC_COMPANY.values,
            credentials: {
              ...STATIC_COMPANY.credentials,
              gstin: s.gstin || STATIC_COMPANY.credentials.gstin,
              udyam: s.udyam_no || STATIC_COMPANY.credentials.udyam,
              iso: s.iso_label || STATIC_COMPANY.credentials.iso,
            },
            contact: {
              ...STATIC_COMPANY.contact,
              phoneFormatted: s.phone_formatted || STATIC_COMPANY.contact.phoneFormatted,
              whatsappNumber: s.whatsapp_number || STATIC_COMPANY.contact.whatsappNumber,
              email: s.email || STATIC_COMPANY.contact.email,
              secondaryEmail: s.secondary_email || STATIC_COMPANY.contact.secondaryEmail,
            },
            socials: {
              ...STATIC_COMPANY.socials,
              instagram: s.instagram_url || STATIC_COMPANY.socials.instagram,
              facebook: s.facebook_url || STATIC_COMPANY.socials.facebook,
              linkedin: s.linkedin_url || STATIC_COMPANY.socials.linkedin,
              indiamart: s.indiamart_url || STATIC_COMPANY.socials.indiamart,
              googleReview: s.google_review_url || STATIC_COMPANY.socials.googleReview,
            },
          }
        : STATIC_COMPANY;

      setState((prev) => ({
        ...prev,
        products: liveProducts,
        categories: liveCategories,
        articles: liveArticles,
        crops: liveCrops,
        photos: livePhotos,
        content: data.content || {},
        company: mergedCompany,
        isLiveSynced: true,
      }));
    } catch {
      // Static fallback remains active when Django backend is not running
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider value={{ ...state, refreshSiteData }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    return {
      products: STATIC_PRODUCTS,
      categories: STATIC_CATEGORIES,
      articles: STATIC_ARTICLES,
      crops: STATIC_CROPS,
      photos: STATIC_PHOTOS,
      fieldReports: STATIC_FIELD_REPORTS,
      verticalReels: STATIC_REELS,
      content: {},
      company: STATIC_COMPANY,
      isLiveSynced: false,
      refreshSiteData: () => {},
    };
  }
  return ctx;
}
