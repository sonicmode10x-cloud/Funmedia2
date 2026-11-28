export interface OfficeLocation {
  city: string;
  address: string;
  streetAddress: string;
  postalCode: string;
  region: string;
  country: string;
  lat: number;
  lng: number;
  slug: string;
}

export interface SocialLink {
  name: string;
  url: string;
}

export interface NavItem {
  label: string;
  path: string;
}

export interface StrengthItem {
  number: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const SITE_CONFIG = {
  brandName: 'Funmedia',
  tagline: 'We Make Brands Impossible to Ignore.',
  logoUrl: '/assets/aistudio/FUNMEDIA_31c5a338.png',
  ogImageUrl: '/assets/aistudio/1_2bfa51fe.jpg',
  websiteUrl: 'https://www.funmedianp.com',
  email: 'hello@funmedia.com.np',
  telephone: '+977-9810396265',
  whatsappDigits: '9779810396265',
  whatsappDisplay: '+977 9810396265',
  location: 'Kathmandu & Pokhara, Nepal',
  copyright: '© 2026 Funmedia. All rights reserved.',
  offices: [
    {
      city: 'Kathmandu',
      address: 'Uttardhoka, Lazimpat, Kathmandu',
      streetAddress: 'Uttardhoka, Lazimpat',
      postalCode: '44600',
      region: 'Bagmati Province',
      country: 'NP',
      lat: 27.7215,
      lng: 85.3206,
      slug: 'digital-marketing-agency-kathmandu',
    },
    {
      city: 'Pokhara',
      address: 'Damside, Pokhara',
      streetAddress: 'Damside',
      postalCode: '33700',
      region: 'Gandaki Province',
      country: 'NP',
      lat: 28.2036,
      lng: 83.9636,
      slug: 'digital-marketing-agency-pokhara',
    },
  ] as ReadonlyArray<OfficeLocation>,
  socialLinks: [
    { name: 'Instagram', url: 'https://www.instagram.com/funmedianp' },
    { name: 'Facebook', url: 'https://www.facebook.com/funmedianp' },
    { name: 'TikTok', url: 'https://www.tiktok.com/@funmedianp' },
    { name: 'YouTube', url: 'https://www.youtube.com/@funmedianp' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/funmedianp' },
  ] as ReadonlyArray<SocialLink>,
} as const;

export const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Work', path: '/work' },
  { label: 'Industries', path: '/industries' },
  { label: 'Brochure', path: '/brochure' },
  { label: 'Blog', path: '/blog' },
  { label: 'Contact', path: '/contact' },
];

export const WHY_FUNMEDIA_STRENGTHS: ReadonlyArray<StrengthItem> = [
  {
    number: '01',
    title: 'Full-Service Creative Under One Roof',
    description:
      'Strategy, cinematography, photography, graphic design, social media management, performance advertising, and web development all executed by one cohesive team.',
  },
  {
    number: '02',
    title: 'Dual-City Presence Across Nepal',
    description:
      'Permanent studios and on-ground crews in Uttardhoka, Lazimpat (Kathmandu) and Damside (Pokhara) enable fast shoots and seamless nationwide rollout.',
  },
  {
    number: '03',
    title: 'Cinema-Grade Visual Storytelling',
    description:
      'We craft scroll-stopping vertical Reels, commercial films, and editorial photography engineered to elevate brand recall and lower paid advertising costs.',
  },
  {
    number: '04',
    title: 'Owned Media & Creator Ecosystem',
    description:
      'Beyond client retainers, Funmedia builds and operates flagship community platforms including Creator Summit Nepal and Himalayan Moto Enduro.',
  },
];

export const PROCESS_STEPS: ReadonlyArray<ProcessStep> = [
  {
    number: '01',
    title: 'DISCOVER',
    description:
      'Audit your brand positioning, audience behavior, competitors, and current digital performance across Nepal.',
  },
  {
    number: '02',
    title: 'STRATEGIZE',
    description:
      'Define content pillars, campaign angles, channel mix, monthly calendar, and measurable conversion KPIs.',
  },
  {
    number: '03',
    title: 'PRODUCE',
    description:
      'Script, shoot, edit, and design cinema-grade reels, photography, graphics, and conversion assets in-house.',
  },
  {
    number: '04',
    title: 'EXECUTE',
    description:
      'Publish consistently across platforms, activate creators, and launch precision Meta and Google ad funnels.',
  },
  {
    number: '05',
    title: 'OPTIMIZE',
    description:
      'Track reach, engagement, lead quality, and ROI monthly—scaling winning creatives for compounding growth.',
  },
];
