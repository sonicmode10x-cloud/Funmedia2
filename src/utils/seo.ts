import { SITE_CONFIG } from '../data/site.ts';

export interface BreadcrumbEntry {
  label: string;
  path?: string;
}

export interface FAQEntry {
  question: string;
  answer: string;
}

export function getCanonicalUrl(path: string): string {
  const cleanPath = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`;
  return `${SITE_CONFIG.websiteUrl}${cleanPath === '/' ? '/' : cleanPath}`;
}

export function getDefaultOgImageUrl(): string {
  return getCanonicalUrl(SITE_CONFIG.ogImageUrl);
}

export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_CONFIG.websiteUrl}/#organization`,
    name: SITE_CONFIG.brandName,
    alternateName: ['Funmedia Nepal', 'Funmedia Marketing Agency'],
    logo: {
      '@type': 'ImageObject',
      url: getCanonicalUrl(SITE_CONFIG.logoUrl),
    },
    image: getDefaultOgImageUrl(),
    url: SITE_CONFIG.websiteUrl,
    slogan: SITE_CONFIG.tagline,
    description:
      'Funmedia is a full-service creative and digital marketing agency in Kathmandu and Pokhara, Nepal offering digital marketing strategy, social media management, content creation, video production, influencer marketing, Meta & Google Ads, branding, event marketing, and website development.',
    email: SITE_CONFIG.email,
    telephone: SITE_CONFIG.telephone,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: SITE_CONFIG.telephone,
        contactType: 'sales',
        areaServed: 'NP',
        availableLanguage: ['en', 'ne'],
      },
    ],
    knowsAbout: [
      'Digital Marketing',
      'Social Media Marketing',
      'Content Creation',
      'Video Production',
      'Commercial Photography',
      'Influencer Marketing',
      'Meta Ads',
      'Google Ads',
      'Search Engine Optimization',
      'Branding and Creative Design',
      'Event Marketing',
      'Website Development',
    ],
    sameAs: SITE_CONFIG.socialLinks.map((s) => s.url),
    address: SITE_CONFIG.offices.map((office) => ({
      '@type': 'PostalAddress',
      streetAddress: office.streetAddress,
      addressLocality: office.city,
      addressRegion: office.region,
      postalCode: office.postalCode,
      addressCountry: office.country,
    })),
  };
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_CONFIG.websiteUrl}/#website`,
    name: `${SITE_CONFIG.brandName} — Marketing & Creative Agency in Kathmandu, Nepal`,
    url: SITE_CONFIG.websiteUrl,
    inLanguage: 'en',
    publisher: {
      '@id': `${SITE_CONFIG.websiteUrl}/#organization`,
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbEntry[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      ...(item.path ? { item: getCanonicalUrl(item.path) } : {}),
    })),
  };
}

export function buildFAQSchema(faqs: FAQEntry[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildServiceSchema(params: {
  name: string;
  description: string;
  path: string;
  areaServed?: string[];
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: params.name,
    serviceType: params.name,
    description: params.description,
    url: getCanonicalUrl(params.path),
    provider: {
      '@type': 'ProfessionalService',
      '@id': `${SITE_CONFIG.websiteUrl}/#organization`,
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.websiteUrl,
      image: getDefaultOgImageUrl(),
      email: SITE_CONFIG.email,
      telephone: SITE_CONFIG.telephone,
    },
    areaServed: (params.areaServed ?? ['Kathmandu', 'Pokhara', 'Nepal']).map((area) => ({
      '@type': 'Place',
      name: area,
    })),
  };
}

export function buildLocalServiceSchema(params: {
  city: string;
  address: string;
  region: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  const matchedOffice = SITE_CONFIG.offices.find(
    (o) => o.city.toLowerCase() === params.city.toLowerCase(),
  );
  const isKathmandu = params.city.toLowerCase() === 'kathmandu';

  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'ProfessionalService'],
    additionalType: 'https://en.wikipedia.org/wiki/Advertising_agency',
    '@id': `${SITE_CONFIG.websiteUrl}/#${params.city.toLowerCase()}-office`,
    name: `${SITE_CONFIG.brandName} — Marketing & Creative Agency ${params.city}`,
    url: getCanonicalUrl(params.path),
    image: getDefaultOgImageUrl(),
    logo: getCanonicalUrl(SITE_CONFIG.logoUrl),
    description: params.description,
    email: SITE_CONFIG.email,
    telephone: SITE_CONFIG.telephone,
    priceRange: '$$',
    sameAs: SITE_CONFIG.socialLinks.map((s) => s.url),
    address: {
      '@type': 'PostalAddress',
      streetAddress: matchedOffice?.streetAddress ?? params.address,
      addressLocality: params.city,
      addressRegion: params.region,
      ...(matchedOffice?.postalCode ? { postalCode: matchedOffice.postalCode } : {}),
      addressCountry: 'NP',
    },
    ...(matchedOffice
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: matchedOffice.lat,
            longitude: matchedOffice.lng,
          },
        }
      : {}),
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '10:00',
        closes: '18:00',
      },
    ],
    areaServed: isKathmandu
      ? [
          { '@type': 'City', name: 'Kathmandu' },
          { '@type': 'City', name: 'Lalitpur' },
          { '@type': 'City', name: 'Bhaktapur' },
          { '@type': 'Country', name: 'Nepal' },
        ]
      : [
          { '@type': 'City', name: params.city },
          { '@type': 'AdministrativeArea', name: params.region },
          { '@type': 'Country', name: 'Nepal' },
        ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `Digital Marketing & Creative Services in ${params.city}`,
      itemListElement: [
        'Digital Marketing Strategy',
        'Social Media Marketing',
        'Content Creation & Reels Production',
        'Commercial Video Production',
        'Commercial Photography',
        'Influencer Marketing',
        'Meta Ads (Facebook & Instagram)',
        'Google Ads & Search Marketing',
        'Search Engine Optimization (SEO)',
        'Branding & Creative Design',
        'Event Marketing',
        'Website Design & Development',
      ].map((serviceName) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: serviceName,
        },
      })),
    },
    parentOrganization: {
      '@id': `${SITE_CONFIG.websiteUrl}/#organization`,
    },
  };
}
