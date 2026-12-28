import { useEffect } from 'react';
import { useAppContext } from '../context/AppContext';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noIndex?: boolean;
}

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export function SeoHead({ title, description, path, jsonLd, noIndex }: SeoHeadProps) {
  const { pageMeta } = useAppContext();

  useEffect(() => {
    const matched = path ? pageMeta.find((m) => m.path === path) : undefined;
    const finalTitle = matched?.title || title;
    const finalDesc = matched?.description || description;

    document.title = finalTitle;
    setMeta('meta[name="description"]', 'name', 'description', finalDesc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', finalDesc);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);
    setMeta('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    const canonicalUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${path || window.location.pathname}`
        : '';
    if (canonicalUrl) {
      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = canonicalUrl;
      setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    }

    const scriptId = 'pixelscale-route-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const node = document.getElementById(scriptId);
      if (node) node.remove();
    };
  }, [title, description, path, jsonLd, noIndex, pageMeta]);

  return null;
}
