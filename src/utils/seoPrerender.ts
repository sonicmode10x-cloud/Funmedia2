import { BLOG_POSTS } from '../data/blog.ts';
import { INDUSTRIES } from '../data/industries.ts';
import { LOCATIONS } from '../data/locations.ts';
import { PROJECTS } from '../data/projects.ts';
import { SERVICES } from '../data/services.ts';
import {
  NAV_ITEMS,
  PROCESS_STEPS,
  SITE_CONFIG,
  WHY_FUNMEDIA_STRENGTHS,
} from '../data/site.ts';
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildLocalServiceSchema,
  buildOrganizationSchema,
  buildServiceSchema,
  buildWebSiteSchema,
  getCanonicalUrl,
  getDefaultOgImageUrl,
} from './seo.ts';

export interface PrerenderRouteSpec {
  routePath: string;
  canonicalPath: string;
  title: string;
  description: string;
  keywords?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  schemas: Record<string, unknown>[];
  bodyHtml: string;
}

const HOME_FAQS = [
  {
    question: 'What services does Funmedia offer as a marketing agency in Kathmandu and Pokhara?',
    answer:
      'Funmedia is a full-service creative and digital marketing agency in Nepal offering digital marketing strategy, social media management, content creation, commercial video production, photography, influencer marketing, Meta Ads, Google Ads, SEO, branding, event marketing, and website development.',
  },
  {
    question: 'Where are Funmedia’s offices located in Nepal?',
    answer:
      'Funmedia operates from two dedicated offices: Uttardhoka, Lazimpat in Kathmandu (Bagmati Province) and Damside in Pokhara (Gandaki Province), serving brands across Kathmandu Valley, Pokhara, and nationwide.',
  },
  {
    question: 'Which industries does Funmedia work with in Kathmandu and Nepal?',
    answer:
      'We partner with hospitality and resort groups, automotive and EV brands, FMCG and food & beverage companies, restaurants and nightlife venues, real estate, public events, and growing retail and corporate brands across Nepal.',
  },
  {
    question: 'How can I start a digital marketing or video campaign with Funmedia?',
    answer:
      'Reach out via WhatsApp (+977 9810396265) or our Contact page with your goals, target audience, and timeline. Our strategy team in Kathmandu or Pokhara will prepare a tailored scope and deliverable plan.',
  },
];

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replaceAll('<', '\\u003c');
}

function wrapSemanticShell(mainContent: string): string {
  const navLinks = NAV_ITEMS.map(
    (item) => `<a href="${escapeHtml(item.path)}">${escapeHtml(item.label)}</a>`,
  ).join(' ');

  const footerServiceLinks = SERVICES.map(
    (svc) => `<a href="/${escapeHtml(svc.slug)}">${escapeHtml(svc.title)}</a>`,
  ).join(' ');

  const officeList = SITE_CONFIG.offices
    .map(
      (office) =>
        `<li><a href="/${escapeHtml(office.slug)}">${escapeHtml(office.city)} Office: ${escapeHtml(office.address)}</a></li>`,
    )
    .join('');

  return `<div class="seo-prerender-shell">
  <header>
    <a href="/">${escapeHtml(SITE_CONFIG.brandName)} — Marketing &amp; Creative Agency in Kathmandu &amp; Pokhara, Nepal</a>
    <nav aria-label="Primary Navigation">${navLinks}</nav>
  </header>
  <main>${mainContent}</main>
  <footer>
    <p>${escapeHtml(SITE_CONFIG.tagline)} — ${escapeHtml(SITE_CONFIG.copyright)}</p>
    <p>Phone / WhatsApp: ${escapeHtml(SITE_CONFIG.whatsappDisplay)} | Email: ${escapeHtml(SITE_CONFIG.email)}</p>
    <ul>${officeList}</ul>
    <nav aria-label="Services">${footerServiceLinks}</nav>
  </footer>
</div>`;
}

function buildLocationBody(cityKey: 'kathmandu' | 'pokhara'): string {
  const loc = LOCATIONS[cityKey];
  return wrapSemanticShell(`
    <section>
      <p>${escapeHtml(loc.eyebrow)}</p>
      <h1>${escapeHtml(loc.h1)}</h1>
      <p>${escapeHtml(loc.intro)}</p>
      <p>Verified Office: ${escapeHtml(loc.officeAddress)}, ${escapeHtml(loc.region)} | WhatsApp: ${escapeHtml(SITE_CONFIG.whatsappDisplay)} | Email: ${escapeHtml(SITE_CONFIG.email)}</p>
    </section>
    <section>
      <h2>${escapeHtml(loc.landscapeTitle)}</h2>
      ${loc.landscapeParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      <h3>Areas We Serve in &amp; Around ${escapeHtml(loc.city)}</h3>
      <ul>${loc.areasServed.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
      <h3>Key Marketing Priorities in ${escapeHtml(loc.city)}</h3>
      <ul>${loc.industryNeeds.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
    </section>
    <section>
      <h2>How Businesses in ${escapeHtml(loc.city)} Grow With Funmedia</h2>
      ${loc.useCases
        .map(
          (u) =>
            `<article><h3>${escapeHtml(u.sector)}</h3><p>${escapeHtml(u.description)}</p><a href="/${escapeHtml(u.recommendedServiceSlug)}">${escapeHtml(u.recommendedServiceLabel)}</a></article>`,
        )
        .join('')}
    </section>
    <section>
      <h2>Services Available in ${escapeHtml(loc.city)}</h2>
      <ul>${SERVICES.map((s) => `<li><a href="/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a> — ${escapeHtml(s.shortDescription)}</li>`).join('')}</ul>
    </section>
    <section>
      <h2>${escapeHtml(loc.city)} Marketing FAQs</h2>
      ${loc.faqs.map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`).join('')}
    </section>
  `);
}

function buildServiceBody(slug: string): string {
  const service = SERVICES.find((s) => s.slug === slug)!;
  return wrapSemanticShell(`
    <section>
      <p>${escapeHtml(service.primaryKeyword)}</p>
      <h1>${escapeHtml(service.h1)}</h1>
      <p>${escapeHtml(service.overview)}</p>
    </section>
    <section>
      <h2>What ${escapeHtml(service.title)} Includes</h2>
      <ul>${service.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
      <h2>Why Work With Funmedia</h2>
      <ul>${service.approachPoints.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
      <h2>Business Benefits</h2>
      <ul>${service.benefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      <h2>Common Use Cases in Nepal</h2>
      <ul>${service.useCases.map((u) => `<li>${escapeHtml(u)}</li>`).join('')}</ul>
    </section>
    <section>
      <h2>${escapeHtml(service.title)} FAQs</h2>
      ${service.faqs.map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`).join('')}
    </section>
  `);
}

export function getPrerenderRoutes(): PrerenderRouteSpec[] {
  const routes: PrerenderRouteSpec[] = [];

  // 1. Homepage (/)
  const homeSchemas: Record<string, unknown>[] = [
    buildOrganizationSchema(),
    buildWebSiteSchema(),
    ...SITE_CONFIG.offices.map((office) =>
      buildLocalServiceSchema({
        city: office.city,
        address: office.address,
        region: office.region,
        description: `Funmedia creative and digital marketing agency office at ${office.address}, Nepal.`,
        path: `/${office.slug}`,
      }),
    ),
    buildFAQSchema(HOME_FAQS),
  ];

  routes.push({
    routePath: '/',
    canonicalPath: '/',
    title: 'Funmedia — Marketing & Creative Agency in Kathmandu, Nepal',
    description:
      'Funmedia is a full-service creative and digital marketing agency in Kathmandu (Lazimpat) and Pokhara (Damside), Nepal specializing in social media, Reels, video production, SEO, Meta & Google Ads, branding, and web development.',
    keywords:
      'Marketing Agency in Kathmandu, Digital Marketing Agency in Kathmandu, Top Marketing Agency in Kathmandu, Best Digital Marketing Agency in Nepal, Digital Marketing Agency Pokhara, Social Media Marketing Nepal, Video Production Kathmandu, SEO Agency Nepal',
    schemas: homeSchemas,
    bodyHtml: wrapSemanticShell(`
      <section>
        <h1>Creative &amp; Digital Marketing Agency in Kathmandu, Nepal</h1>
        <p>${escapeHtml(SITE_CONFIG.tagline)} Funmedia unites brand strategy, cinema-grade video production, social media marketing, SEO, Meta &amp; Google Ads, influencer campaigns, and website development from Lazimpat, Kathmandu and Damside, Pokhara.</p>
      </section>
      <section>
        <h2>Our 12 Full-Service Marketing Capabilities</h2>
        <ul>${SERVICES.map((s) => `<li><a href="/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a> — ${escapeHtml(s.shortDescription)}</li>`).join('')}</ul>
      </section>
      <section>
        <h2>Why Brands Across Nepal Choose Funmedia</h2>
        <ul>${WHY_FUNMEDIA_STRENGTHS.map((w) => `<li><strong>${escapeHtml(w.title)}</strong>: ${escapeHtml(w.description)}</li>`).join('')}</ul>
      </section>
      <section>
        <h2>Selected Client Work</h2>
        <ul>${PROJECTS.map((p) => `<li><a href="/work/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a> (${escapeHtml(p.industry)}) — ${escapeHtml(p.description)}</li>`).join('')}</ul>
      </section>
      <section>
        <h2>Our 5-Step Process</h2>
        <ol>${PROCESS_STEPS.map((st) => `<li><strong>${escapeHtml(st.title)}</strong>: ${escapeHtml(st.description)}</li>`).join('')}</ol>
      </section>
      <section>
        <h2>Kathmandu &amp; Nepal Marketing Guides</h2>
        <ul>${BLOG_POSTS.slice(0, 3).map((post) => `<li><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a> — ${escapeHtml(post.excerpt)}</li>`).join('')}</ul>
      </section>
      <section>
        <h2>Frequently Asked Questions</h2>
        ${HOME_FAQS.map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`).join('')}
      </section>
    `),
  });

  // 2. Core Static Pages
  routes.push({
    routePath: '/about',
    canonicalPath: '/about',
    title: 'About Funmedia | Creative & Digital Marketing Agency in Nepal',
    description:
      'Meet Funmedia—a full-service creative and digital marketing agency with studios in Uttardhoka, Lazimpat (Kathmandu) and Damside (Pokhara), serving ambitious brands across Nepal.',
    keywords: 'About Funmedia Nepal, Creative Agency Kathmandu, Marketing Team Pokhara Nepal',
    schemas: [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { label: 'Home', path: '/' },
        { label: 'About', path: '/about' },
      ]),
    ],
    bodyHtml: wrapSemanticShell(`
      <h1>About Funmedia — Creative &amp; Digital Marketing Agency in Nepal</h1>
      <p>Operating from Uttardhoka, Lazimpat (Kathmandu) and Damside (Pokhara), Funmedia builds bold brands through strategy, cinema-grade video production, social media management, SEO, paid advertising, and web development.</p>
      <h2>What Sets Funmedia Apart</h2>
      <ul>${WHY_FUNMEDIA_STRENGTHS.map((w) => `<li><strong>${escapeHtml(w.title)}</strong>: ${escapeHtml(w.description)}</li>`).join('')}</ul>
      <h2>Industries We Serve</h2>
      <ul>${INDUSTRIES.map((i) => `<li><strong>${escapeHtml(i.title)}</strong>: ${escapeHtml(i.summary)}</li>`).join('')}</ul>
    `),
  });

  routes.push({
    routePath: '/services',
    canonicalPath: '/services',
    title: 'Digital Marketing & Creative Services in Nepal | Funmedia',
    description:
      'Explore all 12 full-service creative and digital marketing capabilities offered by Funmedia in Kathmandu and Pokhara: social media, video production, photography, Meta & Google Ads, SEO, branding, events, and websites.',
    keywords: 'Digital Marketing Services Nepal, Social Media Marketing Kathmandu, Video Production Nepal, Meta Ads Google Ads Nepal',
    schemas: [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { label: 'Home', path: '/' },
        { label: 'Services', path: '/services' },
      ]),
    ],
    bodyHtml: wrapSemanticShell(`
      <h1>12 Digital Marketing &amp; Creative Services in Kathmandu &amp; Pokhara</h1>
      <ul>${SERVICES.map((s) => `<li><h2><a href="/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a></h2><p>${escapeHtml(s.overview)}</p></li>`).join('')}</ul>
    `),
  });

  routes.push({
    routePath: '/work',
    canonicalPath: '/work',
    title: 'Portfolio & Client Case Studies | Funmedia Nepal',
    description:
      'Explore Funmedia’s creative campaigns, commercial video production, hospitality photography, nightlife marketing, and event activations for brands across Nepal.',
    keywords: 'Funmedia Portfolio Nepal, Digital Marketing Case Studies Kathmandu, Video Production Showcase Nepal',
    schemas: [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { label: 'Home', path: '/' },
        { label: 'Our Work', path: '/work' },
      ]),
    ],
    bodyHtml: wrapSemanticShell(`
      <h1>Selected Client Work &amp; Case Studies in Nepal</h1>
      <ul>${PROJECTS.map((p) => `<li><h2><a href="/work/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h2><p>${escapeHtml(p.description)}</p></li>`).join('')}</ul>
    `),
  });

  routes.push({
    routePath: '/industries',
    canonicalPath: '/industries',
    title: 'Industries We Serve in Nepal | Funmedia',
    description:
      'Funmedia partners with hospitality resorts, hotels, nightlife venues, automotive & EV brands, restaurants, FMCG companies, and flagship events across Kathmandu, Pokhara, and Nepal.',
    keywords: 'Hospitality Marketing Nepal, Nightlife Marketing Kathmandu, Automotive EV Marketing Nepal, FMCG Marketing Agency Nepal',
    schemas: [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { label: 'Home', path: '/' },
        { label: 'Industries', path: '/industries' },
      ]),
    ],
    bodyHtml: wrapSemanticShell(`
      <h1>Industries We Serve Across Kathmandu, Pokhara &amp; Nepal</h1>
      ${INDUSTRIES.map((i) => `<section><h2>${escapeHtml(i.title)}</h2><p>${escapeHtml(i.summary)}</p><ul>${i.focusAreas.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul></section>`).join('')}
    `),
  });

  routes.push({
    routePath: '/brochure',
    canonicalPath: '/brochure',
    title: 'Company Brochure & Agency Credentials | Funmedia Nepal',
    description:
      'Download Funmedia’s official agency brochure featuring all 12 creative and digital marketing services, our five-step methodology, verified portfolio photography, and Kathmandu & Pokhara office contacts.',
    keywords: 'Funmedia Company Brochure, Digital Marketing Agency Credentials Nepal, Marketing Agency Profile Kathmandu',
    schemas: [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { label: 'Home', path: '/' },
        { label: 'Company Brochure', path: '/brochure' },
      ]),
    ],
    bodyHtml: wrapSemanticShell(`
      <h1>Funmedia Company Brochure &amp; Agency Credentials</h1>
      <p>Download Funmedia’s official multi-page PDF agency brochure covering all 12 capabilities, our 5-step process, portfolio photography, and Kathmandu &amp; Pokhara offices.</p>
    `),
  });

  routes.push({
    routePath: '/blog',
    canonicalPath: '/blog',
    title: 'Digital Marketing Blog & Guides for Nepal | Funmedia',
    description:
      'Actionable guides on choosing a marketing agency in Kathmandu, digital strategy in Nepal, short-form Reels, influencer marketing, Meta Ads vs. Google Ads, and hotel marketing.',
    keywords: 'Digital Marketing Blog Nepal, Marketing Agency Guide Kathmandu, Social Media Tips Nepal',
    schemas: [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { label: 'Home', path: '/' },
        { label: 'Blog', path: '/blog' },
      ]),
    ],
    bodyHtml: wrapSemanticShell(`
      <h1>Digital Marketing Guides &amp; Insights for Brands in Nepal</h1>
      <ul>${BLOG_POSTS.map((post) => `<li><h2><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h2><p>${escapeHtml(post.excerpt)}</p></li>`).join('')}</ul>
    `),
  });

  routes.push({
    routePath: '/contact',
    canonicalPath: '/contact',
    title: 'Contact Funmedia | Marketing Agency in Kathmandu & Pokhara',
    description:
      'Start a digital marketing, video production, SEO, or branding project with Funmedia. Visit our offices in Lazimpat, Kathmandu or Damside, Pokhara, or message us on WhatsApp at +977 9810396265.',
    keywords: 'Contact Marketing Agency Kathmandu, Funmedia WhatsApp Nepal, Lazimpat Kathmandu Digital Agency',
    schemas: [
      buildOrganizationSchema(),
      buildBreadcrumbSchema([
        { label: 'Home', path: '/' },
        { label: 'Contact', path: '/contact' },
      ]),
    ],
    bodyHtml: wrapSemanticShell(`
      <h1>Contact Funmedia in Kathmandu &amp; Pokhara</h1>
      <p>WhatsApp / Phone: ${escapeHtml(SITE_CONFIG.whatsappDisplay)} | Email: ${escapeHtml(SITE_CONFIG.email)}</p>
      <ul>${SITE_CONFIG.offices.map((o) => `<li><strong>${escapeHtml(o.city)} Office</strong>: ${escapeHtml(o.address)}, ${escapeHtml(o.region)}</li>`).join('')}</ul>
    `),
  });

  // 3. Dedicated Location SEO Pages + Canonical Alias Routes
  (['kathmandu', 'pokhara'] as const).forEach((cityKey) => {
    const loc = LOCATIONS[cityKey];
    const breadcrumbs = [
      { label: 'Home', path: '/' },
      { label: `Digital Marketing Agency ${loc.city}`, path: `/${loc.slug}` },
    ];
    const schemas = [
      buildLocalServiceSchema({
        city: loc.city,
        address: loc.officeAddress,
        region: loc.region,
        description: loc.seoDescription,
        path: `/${loc.slug}`,
      }),
      buildBreadcrumbSchema(breadcrumbs),
      buildFAQSchema(loc.faqs),
    ];
    const bodyHtml = buildLocationBody(cityKey);

    routes.push({
      routePath: `/${loc.slug}`,
      canonicalPath: `/${loc.slug}`,
      title: loc.seoTitle,
      description: loc.seoDescription,
      keywords: [loc.primaryKeyword, ...loc.secondaryKeywords].join(', '),
      schemas,
      bodyHtml,
    });

    routes.push({
      routePath: `/marketing-agency-in-${cityKey}`,
      canonicalPath: `/${loc.slug}`,
      title: loc.seoTitle,
      description: loc.seoDescription,
      keywords: [loc.primaryKeyword, ...loc.secondaryKeywords].join(', '),
      schemas,
      bodyHtml,
    });
  });

  // 4. All 12 Commercial Service Pages + /services/:slug & /marketing-agency-in-nepal Aliases
  SERVICES.forEach((svc) => {
    const canonicalPath = `/${svc.slug}`;
    const breadcrumbs = [
      { label: 'Home', path: '/' },
      { label: 'Services', path: '/services' },
      { label: svc.title, path: canonicalPath },
    ];
    const schemas = [
      buildServiceSchema({
        name: svc.title,
        description: svc.seoDescription,
        path: canonicalPath,
      }),
      buildBreadcrumbSchema(breadcrumbs),
      buildFAQSchema(svc.faqs),
    ];
    const bodyHtml = buildServiceBody(svc.slug);
    const keywords = [svc.primaryKeyword, ...svc.secondaryKeywords].join(', ');

    routes.push({
      routePath: canonicalPath,
      canonicalPath,
      title: svc.seoTitle,
      description: svc.seoDescription,
      keywords,
      schemas,
      bodyHtml,
    });

    routes.push({
      routePath: `/services/${svc.slug}`,
      canonicalPath,
      title: svc.seoTitle,
      description: svc.seoDescription,
      keywords,
      schemas,
      bodyHtml,
    });

    if (svc.slug === 'digital-marketing-agency-nepal') {
      routes.push({
        routePath: '/marketing-agency-in-nepal',
        canonicalPath,
        title: svc.seoTitle,
        description: svc.seoDescription,
        keywords,
        schemas,
        bodyHtml,
      });
    }
  });

  // 5. All 10 Portfolio Case Studies
  PROJECTS.forEach((proj) => {
    const canonicalPath = `/work/${proj.slug}`;
    const breadcrumbs = [
      { label: 'Home', path: '/' },
      { label: 'Our Work', path: '/work' },
      { label: proj.clientName, path: canonicalPath },
    ];
    const creativeWorkSchema = {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: proj.title,
      description: proj.description,
      url: getCanonicalUrl(canonicalPath),
      creator: {
        '@type': 'Organization',
        name: SITE_CONFIG.brandName,
        url: SITE_CONFIG.websiteUrl,
      },
      about: proj.clientName,
    };

    routes.push({
      routePath: canonicalPath,
      canonicalPath,
      title: `${proj.clientName} Case Study | Funmedia Nepal`,
      description: proj.description,
      keywords: `${proj.clientName}, ${proj.industry}, Funmedia Portfolio Nepal`,
      schemas: [creativeWorkSchema, buildBreadcrumbSchema(breadcrumbs)],
      bodyHtml: wrapSemanticShell(`
        <article>
          <p>${escapeHtml(proj.category)} · ${escapeHtml(proj.industry)}</p>
          <h1>${escapeHtml(proj.title)}</h1>
          <p>${escapeHtml(proj.description)}</p>
          <h2>Project Background</h2>
          <p>${escapeHtml(proj.challenge)}</p>
          <h2>Client Objective</h2>
          <p>${escapeHtml(proj.objective)}</p>
          <h2>Creative Approach</h2>
          <p>${escapeHtml(proj.creativeDirection)}</p>
          <h2>Actual Deliverables</h2>
          <ul>${proj.execution.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>
        </article>
      `),
    });
  });

  // 6. All 6 SEO Blog Articles
  BLOG_POSTS.forEach((post) => {
    const canonicalPath = `/blog/${post.slug}`;
    const breadcrumbs = [
      { label: 'Home', path: '/' },
      { label: 'Blog', path: '/blog' },
      { label: post.title, path: canonicalPath },
    ];
    const blogSchema = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.seoDescription,
      datePublished: post.publishedAt,
      dateModified: post.publishedAt,
      author: {
        '@type': 'Organization',
        name: SITE_CONFIG.brandName,
        url: SITE_CONFIG.websiteUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_CONFIG.brandName,
        url: SITE_CONFIG.websiteUrl,
      },
      mainEntityOfPage: getCanonicalUrl(canonicalPath),
    };

    routes.push({
      routePath: canonicalPath,
      canonicalPath,
      title: post.seoTitle,
      description: post.seoDescription,
      keywords: post.primaryKeyword,
      ogType: 'article',
      schemas: [blogSchema, buildBreadcrumbSchema(breadcrumbs)],
      bodyHtml: wrapSemanticShell(`
        <article>
          <p>${escapeHtml(post.category)} · ${escapeHtml(post.readTime)} · Published ${escapeHtml(post.publishedAt)}</p>
          <h1>${escapeHtml(post.title)}</h1>
          <p>${escapeHtml(post.excerpt)}</p>
          ${post.sections
            .map(
              (sec) => `
            <section>
              <h2>${escapeHtml(sec.heading)}</h2>
              ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
              ${sec.bullets && sec.bullets.length > 0 ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
            </section>`,
            )
            .join('')}
        </article>
      `),
    });
  });

  // 7. Protected Admin & Confidential Proposal Routes (Always noindex, zero leaked proposal content)
  const privateRoutes = [
    '/admin',
    '/crm-admin',
    '/zupee-crm',
    '/admin/crm',
    '/proposal',
    '/proposal/arcfox',
    '/arcfox-proposal',
    '/admin/proposals/arcfox',
    '/proposal/hilife',
    '/hilife-proposal',
    '/admin/proposals/hilife',
    '/proposal/bir-kitchen',
    '/bir-kitchen-proposal',
    '/admin/proposals/bir-kitchen',
    '/proposal/zupee',
    '/zupee-proposal',
    '/admin/proposals/zupee',
    '/proposal/zupee-influencer',
    '/zupee-influencer-proposal',
    '/admin/proposals/zupee-influencer',
  ];

  privateRoutes.forEach((privPath) => {
    routes.push({
      routePath: privPath,
      canonicalPath: '/admin',
      title: 'Admin Access | Funmedia Nepal',
      description: 'Protected Funmedia admin portal.',
      noindex: true,
      schemas: [],
      bodyHtml: `<main><h1>Funmedia Admin Access</h1><p>Password required.</p></main>`,
    });
  });

  return routes;
}

export function getNotFoundRouteSpec(): PrerenderRouteSpec {
  return {
    routePath: '/404',
    canonicalPath: '/',
    title: 'Page Not Found | Funmedia Nepal',
    description:
      'The requested page could not be found. Explore Funmedia’s marketing services in Kathmandu and Pokhara, Nepal.',
    noindex: true,
    schemas: [],
    bodyHtml: wrapSemanticShell(`
      <h1>Page Not Found</h1>
      <p>The page you requested could not be found. Visit <a href="/">Funmedia Home</a> or our <a href="/digital-marketing-agency-kathmandu">Kathmandu Marketing Agency</a> page.</p>
    `),
  };
}

export function injectSeoIntoHtml(
  templateHtml: string,
  route: PrerenderRouteSpec,
  gscVerification?: string,
): string {
  const canonicalUrl = getCanonicalUrl(route.canonicalPath);
  const ogImageUrl = getDefaultOgImageUrl();
  const robotsContent = route.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const ogType = route.ogType ?? 'website';

  const schemaBlocks = route.schemas
    .map(
      (schema) =>
        `    <script type="application/ld+json" data-seo-schema="true">${escapeJsonLd(schema)}</script>`,
    )
    .join('\n');

  const gscMeta = gscVerification?.trim()
    ? `    <meta name="google-site-verification" content="${escapeHtml(gscVerification.trim())}" />\n`
    : '';

  const keywordsMeta = route.keywords
    ? `    <meta name="keywords" content="${escapeHtml(route.keywords)}" />\n`
    : '';

  const seoHeadChunk = `    <title>${escapeHtml(route.title)}</title>
    <meta name="description" content="${escapeHtml(route.description)}" />
${keywordsMeta}    <meta name="robots" content="${robotsContent}" />
    <meta name="geo.region" content="NP-P3" />
    <meta name="geo.placename" content="Kathmandu, Nepal" />
    <meta name="geo.position" content="27.7215;85.3206" />
    <meta name="ICBM" content="27.7215, 85.3206" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
${gscMeta}    <meta property="og:type" content="${ogType}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:site_name" content="Funmedia" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtml(route.title)}" />
    <meta property="og:description" content="${escapeHtml(route.description)}" />
    <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />
    <meta property="og:image:alt" content="${escapeHtml(route.title)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(route.title)}" />
    <meta name="twitter:description" content="${escapeHtml(route.description)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />
${schemaBlocks}`;

  // Strip existing SEO meta tags and JSON-LD from template <head>, then inject route-specific ones
  let html = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="(?:description|keywords|robots|geo\.region|geo\.placename|geo\.position|ICBM|google-site-verification|twitter:[^"]+)"[^>]*\/?>/gi, '')
    .replace(/<meta\s+property="og:[^"]+"[^>]*\/?>/gi, '')
    .replace(/<link\s+rel="canonical"[^>]*\/?>/gi, '')
    .replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');

  html = html.replace(/<\/head>/i, `${seoHeadChunk}\n  </head>`);
  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root">${route.bodyHtml}</div>`,
  );

  return html;
}

export function buildSitemapXml(lastmodDate?: string): string {
  const today = lastmodDate ?? new Date().toISOString().slice(0, 10);
  const seen = new Set<string>();
  const entries: Array<{ loc: string; changefreq: string; priority: string }> = [];

  for (const route of getPrerenderRoutes()) {
    if (route.noindex) continue;
    if (route.routePath !== route.canonicalPath) continue;
    const loc = getCanonicalUrl(route.canonicalPath);
    if (seen.has(loc)) continue;
    seen.add(loc);

    let priority = '0.80';
    let changefreq = 'monthly';
    if (route.canonicalPath === '/') {
      priority = '1.00';
      changefreq = 'weekly';
    } else if (
      route.canonicalPath === '/digital-marketing-agency-kathmandu' ||
      route.canonicalPath === '/digital-marketing-agency-pokhara' ||
      route.canonicalPath === '/digital-marketing-agency-nepal' ||
      route.canonicalPath === '/services'
    ) {
      priority = '0.95';
      changefreq = 'weekly';
    } else if (
      route.canonicalPath === '/contact' ||
      route.canonicalPath === '/work' ||
      route.canonicalPath.startsWith('/social-media') ||
      route.canonicalPath.startsWith('/video-production') ||
      route.canonicalPath.startsWith('/meta-ads') ||
      route.canonicalPath.startsWith('/google-ads') ||
      route.canonicalPath.startsWith('/website-development')
    ) {
      priority = '0.90';
    } else if (route.canonicalPath.startsWith('/work/')) {
      priority = '0.75';
    } else if (route.canonicalPath === '/blog') {
      priority = '0.85';
      changefreq = 'weekly';
    } else if (route.canonicalPath.startsWith('/blog/')) {
      priority = '0.85';
    }

    entries.push({ loc, changefreq, priority });
  }

  const urlsXml = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeHtml(entry.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}
