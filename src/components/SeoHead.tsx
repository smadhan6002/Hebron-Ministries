import { useEffect } from 'react';
import { useChurchContent } from '../context/ChurchContentContext';
import { useLanguage } from '../context/LanguageContext';
import { useNavigation } from '../context/NavigationContext';
import {
  buildStructuredDataJsonLd,
  getPageSeoMetadata,
  OG_IMAGE_URL,
  SITE_ORIGIN,
} from '../lib/seo';

function upsertMetaTag(
  selectorAttr: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${selectorAttr}="${attrValue}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(selectorAttr, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(selectorAttr: 'name' | 'property', attrValue: string): void {
  const el = document.head.querySelector<HTMLMetaElement>(
    `meta[${selectorAttr}="${attrValue}"]`
  );
  if (el) {
    el.remove();
  }
}

export function SeoHead() {
  const { currentPage } = useNavigation();
  const { lang } = useLanguage();
  const { events, siteSettings } = useChurchContent();

  useEffect(() => {
    const seo = getPageSeoMetadata(currentPage, lang);
    const canonicalUrl = `${SITE_ORIGIN}${seo.canonicalPath}`;

    document.title = seo.title;
    upsertMetaTag('name', 'description', seo.description);
    upsertMetaTag('name', 'robots', seo.robots);

    if (seo.keywords) {
      upsertMetaTag('name', 'keywords', seo.keywords);
    } else {
      removeMetaTag('name', 'keywords');
    }

    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (seo.isIndexable) {
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);
    } else if (canonicalLink) {
      canonicalLink.remove();
    }

    // Open Graph
    upsertMetaTag('property', 'og:type', 'website');
    upsertMetaTag('property', 'og:site_name', 'Hebron Ministries');
    upsertMetaTag('property', 'og:title', seo.title);
    upsertMetaTag('property', 'og:description', seo.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:locale', lang === 'ta' ? 'ta_IN' : 'en_IN');
    upsertMetaTag('property', 'og:locale:alternate', lang === 'ta' ? 'en_IN' : 'ta_IN');
    upsertMetaTag('property', 'og:image', OG_IMAGE_URL);
    upsertMetaTag('property', 'og:image:width', '1200');
    upsertMetaTag('property', 'og:image:height', '630');
    upsertMetaTag(
      'property',
      'og:image:alt',
      'Hebron Ministries and Hebron Castle Church official emblem in Chennai'
    );

    // Twitter Card
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', seo.title);
    upsertMetaTag('name', 'twitter:description', seo.description);
    upsertMetaTag('name', 'twitter:image', OG_IMAGE_URL);
    upsertMetaTag(
      'name',
      'twitter:image:alt',
      'Hebron Ministries and Hebron Castle Church official emblem in Chennai'
    );

    // JSON-LD Structured Data
    const jsonLd = buildStructuredDataJsonLd(currentPage, lang, events, siteSettings);
    const existingScript = document.getElementById('hebron-structured-data');
    if (jsonLd) {
      const script = existingScript ?? document.createElement('script');
      script.id = 'hebron-structured-data';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [currentPage, lang, events, siteSettings]);

  return null;
}
