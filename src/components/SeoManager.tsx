import React, { useEffect } from 'react';
import { Product, TechArticle, WebsiteSettings } from '../types/store';

interface SeoManagerProps {
  activeView: 'home' | 'product' | 'article' | 'account' | 'admin' | 'compare';
  settings: WebsiteSettings;
  products: Product[];
  selectedProduct: Product | null;
  selectedArticle: TechArticle | null;
  compareProducts: Product[];
}

function setMetaTag(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

function setCanonicalLink(url: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export const SeoManager: React.FC<SeoManagerProps> = ({
  activeView,
  settings,
  products,
  selectedProduct,
  selectedArticle,
  compareProducts,
}) => {
  useEffect(() => {
    const fullStoreName = `${settings.storeName}${
      settings.storeAccentName ? ' ' + settings.storeAccentName : ''
    }`.trim();
    const originUrl = `${window.location.origin}${window.location.pathname}`;

    let title = `${fullStoreName} — Smart Tech Store & Hardware Journal`;
    let description =
      'Shop curated headphones, flagship smartphones, laptops, smartwatches, and cameras with in-depth reviews on Gadget Chapter.';
    let ogType = 'website';
    let jsonLdPayload: Record<string, unknown>;

    if (activeView === 'product' && selectedProduct) {
      title = `${selectedProduct.name} ($${selectedProduct.price.toFixed(0)}) | ${fullStoreName}`;
      description = selectedProduct.shortSummary.slice(0, 158);
      ogType = 'product';
      jsonLdPayload = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Product',
            name: selectedProduct.name,
            brand: { '@type': 'Brand', name: selectedProduct.brand },
            sku: selectedProduct.id,
            category: selectedProduct.category,
            description: selectedProduct.description,
            offers: {
              '@type': 'Offer',
              url: originUrl,
              priceCurrency: 'USD',
              price: selectedProduct.price.toFixed(2),
              availability:
                selectedProduct.stockStatus === 'In Stock'
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/LimitedAvailability',
            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: selectedProduct.rating.toFixed(1),
              reviewCount: selectedProduct.reviewCount,
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: fullStoreName, item: originUrl },
              { '@type': 'ListItem', position: 2, name: selectedProduct.category },
              { '@type': 'ListItem', position: 3, name: selectedProduct.name },
            ],
          },
        ],
      };
    } else if (activeView === 'article' && selectedArticle) {
      title = `${selectedArticle.title} | ${fullStoreName} Journal`;
      description = selectedArticle.deck.slice(0, 158);
      ogType = 'article';
      jsonLdPayload = {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: selectedArticle.title,
        description: selectedArticle.deck,
        articleSection: selectedArticle.topic,
        datePublished: selectedArticle.publishedAt,
        author: {
          '@type': 'Person',
          name: selectedArticle.author.name,
        },
        publisher: {
          '@type': 'Organization',
          name: fullStoreName,
        },
      };
    } else if (activeView === 'compare') {
      const names = compareProducts.map((p) => p.name).join(' vs ');
      title = names
        ? `Compare: ${names} | ${fullStoreName}`
        : `Side-by-Side Spec Comparison | ${fullStoreName}`;
      description =
        'Compare processor, battery endurance, display, and pricing side by side across flagship electronics on Gadget Chapter.';
      jsonLdPayload = {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: title,
        itemListElement: compareProducts.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: p.name,
        })),
      };
    } else {
      jsonLdPayload = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Store',
            name: fullStoreName,
            url: originUrl,
            email: settings.supportEmail,
            telephone: settings.supportPhone,
            description: settings.footerSummary,
            priceRange: '$$-$$$',
          },
          {
            '@type': 'ItemList',
            name: `${fullStoreName} ${settings.catalogHeading}`,
            itemListElement: products.slice(0, 6).map((p, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'Product',
                name: p.name,
                offers: {
                  '@type': 'Offer',
                  priceCurrency: 'USD',
                  price: p.price.toFixed(2),
                },
              },
            })),
          },
        ],
      };
    }

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:site_name', fullStoreName);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', originUrl);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setCanonicalLink(originUrl);

    let scriptEl = document.head.querySelector<HTMLScriptElement>(
      'script[data-gc-seo="dynamic-jsonld"]'
    );
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.setAttribute('data-gc-seo', 'dynamic-jsonld');
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(jsonLdPayload);
  }, [activeView, settings, products, selectedProduct, selectedArticle, compareProducts]);

  return null;
};
