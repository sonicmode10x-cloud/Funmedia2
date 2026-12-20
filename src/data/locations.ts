export interface LocationUseCase {
  sector: string;
  description: string;
  recommendedServiceSlug: string;
  recommendedServiceLabel: string;
}

export interface LocationFaq {
  question: string;
  answer: string;
}

export interface LocationData {
  city: string;
  slug: string;
  region: string;
  officeAddress: string;
  eyebrow: string;
  h1: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  seoTitle: string;
  seoDescription: string;
  intro: string;
  otherCityName: string;
  otherCitySlug: string;
  landscapeTitle: string;
  landscapeParagraphs: string[];
  areasServed: string[];
  industryNeeds: string[];
  useCases: LocationUseCase[];
  faqs: LocationFaq[];
}

export const LOCATIONS: Record<'pokhara' | 'kathmandu', LocationData> = {
  kathmandu: {
    city: 'Kathmandu',
    slug: 'digital-marketing-agency-kathmandu',
    region: 'Bagmati Province, Nepal',
    officeAddress: 'Uttardhoka, Lazimpat, Kathmandu',
    eyebrow: 'KATHMANDU OFFICE · UTTARDHOKA, LAZIMPAT',
    h1: 'Creative & Digital Marketing Agency in Kathmandu',
    primaryKeyword: 'Marketing Agency in Kathmandu',
    secondaryKeywords: [
      'Digital Marketing Agency in Kathmandu',
      'Top Marketing Agency in Kathmandu',
      'Best Marketing Agency in Kathmandu',
      'Best Digital Marketing Agency in Kathmandu',
      'Social Media Marketing Agency Kathmandu',
      'Digital Marketing Company in Nepal',
      'Creative Agency Kathmandu',
    ],
    seoTitle: 'Marketing Agency in Kathmandu | Funmedia Digital & Creative',
    seoDescription:
      'Funmedia is a full-service creative and digital marketing agency in Uttardhoka, Lazimpat, Kathmandu offering social media marketing, video production, Meta & Google Ads, SEO, branding, and web development across Nepal.',
    intro:
      'Based at Uttardhoka, Lazimpat, Funmedia’s Kathmandu studio partners with ambitious automotive, hospitality, FMCG, nightlife, and retail brands to deliver strategy, cinema-grade video production, social media growth, SEO, and performance advertising.',
    otherCityName: 'Pokhara',
    otherCitySlug: 'digital-marketing-agency-pokhara',
    landscapeTitle: 'Built for Kathmandu’s Fast-Moving Brand Ecosystem',
    landscapeParagraphs: [
      'Kathmandu is Nepal’s commercial capital—where national brands, EV showrooms, hotels, restaurants, and consumer companies compete every second for attention across Instagram, TikTok, Facebook, YouTube, and Google Search.',
      'From our Lazimpat office, Funmedia unites brand strategists, filmmakers, graphic designers, media buyers, and web developers under one roof so your campaigns launch faster with one cohesive creative standard.',
    ],
    areasServed: [
      'Lazimpat & Uttardhoka',
      'Durbar Marg & Thamel',
      'New Baneshwor & Tinkune',
      'Baluwatar & Maharajgunj',
      'Jhamsikhel & Sanepa',
      'Patan & Lalitpur',
      'Boudha & Chabahil',
      'Bhaktapur & Ring Road Corridor',
    ],
    industryNeeds: [
      'Scroll-stopping Reels, TikToks, and commercial films that cut through Kathmandu’s crowded feeds',
      'High-intent Meta Ads & Google Search funnels built for showroom visits, reservations, and qualified leads',
      'Consistent social media management and community engagement across Nepal’s top platforms',
      'Local & national SEO visibility so buyers find your brand first on Google Search',
      'Creator collaborations, launch events, and owned-media exposure across Nepal',
    ],
    useCases: [
      {
        sector: 'Automotive, EV & Showrooms in Kathmandu',
        description:
          'Launch films, test-drive lead funnels, EV buyer education reels, and showroom activations engineered for serious buyers across Kathmandu Valley.',
        recommendedServiceSlug: 'video-production',
        recommendedServiceLabel: 'Video Production',
      },
      {
        sector: 'FMCG, Food & Consumer Brands',
        description:
          'Full-funnel social calendars, recipe & lifestyle reels, and festive campaigns that turn national product portfolios into trusted household names.',
        recommendedServiceSlug: 'social-media-marketing',
        recommendedServiceLabel: 'Social Media Marketing',
      },
      {
        sector: 'Nightlife, Dining & Hospitality Venues',
        description:
          'Artist visuals, weekend hype reels, same-night photography, and local Meta ad funnels that keep tables and venues full across Thamel, Lazimpat, and Durbar Marg.',
        recommendedServiceSlug: 'meta-ads',
        recommendedServiceLabel: 'Meta Ads Management',
      },
      {
        sector: 'Corporate, Real Estate & Growth Brands',
        description:
          'High-converting brand websites, Google Search campaigns, and visual rebrands designed to win high-ticket enquiries and long-term authority.',
        recommendedServiceSlug: 'website-development',
        recommendedServiceLabel: 'Website Development',
      },
    ],
    faqs: [
      {
        question: 'Where is Funmedia’s Kathmandu office located?',
        answer:
          'Our Kathmandu office is located at Uttardhoka, Lazimpat, Kathmandu. You can book an in-person strategy meeting or connect directly on WhatsApp at +977 9810396265.',
      },
      {
        question: 'What marketing services does Funmedia offer in Kathmandu?',
        answer:
          'We provide full-service digital marketing including social media management, short-form Reels and commercial video production, photography, Meta Ads, Google Ads, SEO, influencer marketing, branding, event marketing, and website development.',
      },
      {
        question: 'Can Funmedia run campaigns across both Kathmandu and Pokhara?',
        answer:
          'Yes. Because we operate permanent offices and production crews in both Lazimpat (Kathmandu) and Damside (Pokhara), we execute seamless dual-city shoots, local ads, and nationwide campaigns.',
      },
      {
        question: 'Does Funmedia handle SEO and Google Search rankings for Kathmandu businesses?',
        answer:
          'Yes. We build SEO-engineered websites, optimize local Kathmandu Google Business Profiles, structure commercial service landing pages, and pair organic SEO with high-intent Google Search Ads.',
      },
      {
        question: 'How do monthly marketing retainers work in Kathmandu?',
        answer:
          'Monthly retainers are tailored around your target deliverables—such as Reels production, static & carousel graphics, social media management, SEO, and paid ad management—with transparent separation of media ad spend.',
      },
      {
        question: 'Which Kathmandu Valley areas do you serve for on-location shoots and meetings?',
        answer:
          'Our Lazimpat studio serves businesses across Kathmandu, Lalitpur (Patan, Jhamsikhel, Sanepa, Kupondole), and Bhaktapur—including showrooms, hotels, restaurants, corporate headquarters, and live event venues.',
      },
    ],
  },
  pokhara: {
    city: 'Pokhara',
    slug: 'digital-marketing-agency-pokhara',
    region: 'Gandaki Province, Nepal',
    officeAddress: 'Damside, Pokhara',
    eyebrow: 'POKHARA OFFICE · DAMSIDE, POKHARA',
    h1: 'Creative & Digital Marketing Agency in Pokhara',
    primaryKeyword: 'Digital Marketing Agency in Pokhara',
    secondaryKeywords: [
      'Marketing Agency in Pokhara',
      'Social Media Marketing Pokhara',
      'Video Production Pokhara',
      'Hotel Marketing Agency Pokhara',
      'Creative Agency Pokhara',
      'Digital Marketing Agency Nepal',
    ],
    seoTitle: 'Digital Marketing Agency in Pokhara | Funmedia Nepal',
    seoDescription:
      'Funmedia is a creative and digital marketing agency at Damside, Pokhara specializing in hospitality marketing, social media management, video production, photography, Meta & Google Ads, and branding.',
    intro:
      'Operating from Damside, Pokhara, Funmedia helps lakeside resorts, hotels, restaurants, nightlife venues, automotive showrooms, and adventure brands attract both domestic travelers and international visitors year-round.',
    otherCityName: 'Kathmandu',
    otherCitySlug: 'digital-marketing-agency-kathmandu',
    landscapeTitle: 'Creative Production & Digital Growth From the Heart of Pokhara',
    landscapeParagraphs: [
      'Pokhara is Nepal’s tourism, hospitality, and lifestyle capital—where visual storytelling directly determines which resorts get booked, which restaurants stay packed, and which events sell out.',
      'With a dedicated local studio and production crew in Damside, Funmedia captures Pokhara’s energy on location and pairs it with sharp digital strategy, paid advertising, and Kathmandu-backed national distribution.',
    ],
    areasServed: [
      'Damside & Lakeside (Phewa)',
      'Mahendrapul & Chipledhunga',
      'New Road & Srijana Chowk',
      'Sarangkot & Pame',
      'Begnas & Rupakot Resorts',
      'Gandaki Province & Nationwide',
    ],
    industryNeeds: [
      'Cinema-grade hotel, resort, and dining photography and vertical Reels that inspire instant bookings',
      'Geo-targeted Meta & Google Ads reaching travelers planning trips from Kathmandu, India, and abroad',
      'Weekend nightlife, lakeside venue, and event promotion that drives packed crowds',
      'Consistent brand identity and social media calendars across Instagram, TikTok, and Facebook',
      'Fast on-ground shoot turnarounds without out-of-town travel delays',
    ],
    useCases: [
      {
        sector: 'Hotels, Resorts & Lakeside Retreats',
        description:
          'Property launch films, golden-hour room reels, travel creator stays, and direct-booking Google & Meta ad funnels that reduce OTA dependency.',
        recommendedServiceSlug: 'photography-videography',
        recommendedServiceLabel: 'Photography & Videography',
      },
      {
        sector: 'Nightlife, Clubs & Lakeside Dining',
        description:
          'Weekend event campaigns, artist teasers, crowd recap reels, and local radius ads built to maximize footfall and table bookings.',
        recommendedServiceSlug: 'event-marketing',
        recommendedServiceLabel: 'Event Marketing',
      },
      {
        sector: 'Automotive Branches & Regional Retail',
        description:
          'Localized showrooms, test-drive lead campaigns, and community ride activations connecting regional dealers directly with Pokhara buyers.',
        recommendedServiceSlug: 'digital-advertising',
        recommendedServiceLabel: 'Digital Advertising',
      },
      {
        sector: 'Adventure, Tourism & Lifestyle Brands',
        description:
          'High-impact storytelling, SEO-ready websites, and influencer campaigns that position Pokhara experiences for domestic and global travelers.',
        recommendedServiceSlug: 'branding-creative-design',
        recommendedServiceLabel: 'Branding & Creative Design',
      },
    ],
    faqs: [
      {
        question: 'Where is Funmedia’s Pokhara office located?',
        answer:
          'Our Pokhara studio is located at Damside, Pokhara, minutes from Lakeside. Contact us on WhatsApp at +977 9810396265 to schedule a meeting or on-location shoot.',
      },
      {
        question: 'Do you work with hotels and resorts in Pokhara?',
        answer:
          'Yes. Hospitality is one of our strongest verticals in Pokhara—we handle resort films, social media retainers, influencer stays, direct-booking ad funnels, and website development.',
      },
      {
        question: 'Can Funmedia manage both on-ground shoots and online ads in Pokhara?',
        answer:
          'Yes. Our Pokhara team produces all video, photo, and design assets in-house and runs full Meta Ads, Google Ads, and monthly social media management under one cohesive retainer.',
      },
    ],
  },
};
