import { useEffect } from 'react';
import { COMPANY } from '../data/company';

export default function SEO({ title, description, path = '/' }) {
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

    setMeta('meta[name="description"]', 'name', desc);
    setMeta('meta[property="og:title"]', 'property', fullTitle);
    setMeta('meta[property="og:description"]', 'property', desc);
    setMeta('meta[property="og:url"]', 'property', `${COMPANY.domain}${path}`);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `${COMPANY.domain}${path}`);
    }
  }, [title, description, path]);

  return null;
}
