import { useEffect } from 'react';
import { COMPANY } from '../data/company';

const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export default function SEO({
  title,
  description,
  path = '/',
  noindex = false,
  ogTitle,
  ogDescription,
  image,
  canonicalUrl,
}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${COMPANY.name}`
      : `${COMPANY.name} | ${COMPANY.tagline}`;
    document.title = fullTitle;

    const desc = description || COMPANY.aboutSummary;
    const setMeta = (selector, attr, val) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (attr === 'name') el.setAttribute('name', selector.match(/name="([^"]+)"/)[1]);
        if (attr === 'property') el.setAttribute('property', selector.match(/property="([^"]+)"/)[1]);
        document.head.appendChild(el);
      }
      el.setAttribute('content', val);
    };

    const isPreviewHost =
      typeof window !== 'undefined' &&
      (window.location.hostname.endsWith('.vercel.app') ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1');

    const finalCanonical = canonicalUrl || `${COMPANY.domain}${path}`;
    const robotsValue = noindex || isPreviewHost ? 'noindex, nofollow' : DEFAULT_ROBOTS;
    setMeta('meta[name="robots"]', 'name', robotsValue);
    setMeta('meta[name="description"]', 'name', desc);
    setMeta('meta[property="og:title"]', 'property', ogTitle || fullTitle);
    setMeta('meta[property="og:description"]', 'property', ogDescription || desc);
    setMeta('meta[property="og:url"]', 'property', finalCanonical);
    if (image) {
      setMeta('meta[property="og:image"]', 'property', image.startsWith('http') ? image : `${COMPANY.domain}${image}`);
    }

    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', finalCanonical);
    }
  }, [title, description, path, noindex, ogTitle, ogDescription, image, canonicalUrl]);

  return null;
}
