import type { AnyIconKey } from '../components/CategoryIcon';

export const PROJECT_CATEGORIES = [
  'Nightlife & Entertainment',
  'Automotive & Mobility',
  'Hospitality & Resorts',
  'Events & Community',
  'Brand & Lifestyle',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export interface ProjectItem {
  number: string;
  slug: string;
  clientName: string;
  title: string;
  category: ProjectCategory;
  industry: string;
  iconKey: AnyIconKey;
  isVideoShowcase?: boolean;
  description: string;
  challenge: string;
  objective: string;
  creativeDirection: string;
  execution: string[];
  servicesProvided: string[];
  serviceSlugs: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    number: '01',
    slug: 'club-nova',
    clientName: 'Club Nova',
    title: 'Club Nova — Nightlife Identity & Weekend Momentum',
    category: 'Nightlife & Entertainment',
    industry: 'Nightlife & Entertainment',
    iconKey: 'disc',
    isVideoShowcase: true,
    description:
      'High-voltage visual identity, artist lineup campaigns, same-night recap reels, and local paid social funnels powering packed weekend nights.',
    challenge:
      'Nepal’s nightlife audience decides where to spend their weekend within seconds on Instagram and TikTok. Club Nova needed an unmistakable visual pulse and rapid-fire event marketing every single week.',
    objective:
      'Build consistent weekend hype, elevate artist announcement visuals, and drive high-intent guestlist and VIP table enquiries across social platforms.',
    creativeDirection:
      'High-contrast club lighting, kinetic typography, bass-synced reel edits, and bold poster templates engineered to dominate dark-mode mobile feeds.',
    execution: [
      'Weekly artist lineup key visuals and animated teaser reels',
      'On-ground nightlife photography and rapid same-weekend highlight reels',
      'Geo-targeted Instagram & Facebook event promotion ads',
      'Consistent grid architecture and interactive story countdowns',
    ],
    servicesProvided: ['Social Media Marketing', 'Video Production', 'Meta Ads', 'Event Marketing'],
    serviceSlugs: ['social-media-marketing', 'video-production', 'meta-ads', 'event-marketing'],
  },
  {
    number: '02',
    slug: 'tvs-motors',
    clientName: 'TVS Motors',
    title: 'TVS Motors — Rider Storytelling & Digital Campaign Production',
    category: 'Automotive & Mobility',
    industry: 'Automotive & Two-Wheelers',
    iconKey: 'compass',
    isVideoShowcase: true,
    description:
      'Dynamic automotive visuals, rider-focused reels, and digital campaign creative connecting performance two-wheelers with young Nepali riders.',
    challenge:
      'Two-wheeler buyers compare styling, real-world road presence, and lifestyle appeal across feeds before ever visiting a showroom.',
    objective:
      'Highlight model styling, performance cues, and rider culture through crisp visual storytelling that drives showroom curiosity and test-ride interest.',
    creativeDirection:
      'Sharp motion framing, golden-hour road cinematography, and bold spec-driven graphics tailored for vertical mobile viewing.',
    execution: [
      'Cinematic rolling-shot reels and feature highlight videos',
      'Campaign graphic series for model launches and festive offers',
      'Performance-ready video cuts formatted for Meta & YouTube',
      'Community ride coverage and lifestyle photography',
    ],
    servicesProvided: ['Video Production', 'Content Creation', 'Digital Advertising', 'Photography'],
    serviceSlugs: ['video-production', 'content-creation', 'digital-advertising', 'photography-videography'],
  },
  {
    number: '03',
    slug: 'bagaicha-resort-and-spa',
    clientName: 'Bagaicha Resort & Spa',
    title: 'Bagaicha Resort & Spa — Hospitality Visuals & Direct-Booking Growth',
    category: 'Hospitality & Resorts',
    industry: 'Hotels & Resorts',
    iconKey: 'mountain',
    isVideoShowcase: true,
    description:
      'Atmospheric resort cinematography, editorial hospitality photography, and targeted digital campaigns crafted to inspire direct stays and retreats.',
    challenge:
      'Travelers browsing Pokhara and regional retreats compare dozens of properties online; generic room photos fail to convey tranquil ambience and spa luxury.',
    objective:
      'Translate the calm, lush property experience into aspirational visual content and drive stronger direct enquiries and seasonal bookings.',
    creativeDirection:
      'Warm natural light, slow architectural reveals, sensory dining and spa frames, and refined editorial layouts.',
    execution: [
      'Full property photography library across suites, gardens, dining, and spa',
      'Atmospheric resort brand film and short-form Instagram Reels',
      'Seasonal getaway Meta & Google Search ad funnels',
      'Consistent hospitality social media calendar and enquiry workflows',
    ],
    servicesProvided: ['Photography & Videography', 'Social Media Marketing', 'Google Ads', 'Meta Ads'],
    serviceSlugs: ['photography-videography', 'social-media-marketing', 'google-ads', 'meta-ads'],
  },
  {
    number: '04',
    slug: '31-park-hotel',
    clientName: '31 Park Hotel',
    title: '31 Park Hotel — Boutique Hospitality Positioning & Digital Presence',
    category: 'Hospitality & Resorts',
    industry: 'Boutique Hotels',
    iconKey: 'building',
    description:
      'Cohesive hospitality branding, room & dining showcase content, and digital visibility designed to position 31 Park Hotel as a top modern stay.',
    challenge:
      'Standing out as a contemporary boutique hotel requires both polished visual credibility on social media and frictionless discovery for travelers.',
    objective:
      'Establish a clean, modern hospitality presence that builds immediate guest trust and converts social and search traffic into direct room enquiries.',
    creativeDirection:
      'Crisp architectural lines, welcoming guest-journey storytelling, and clean typographic overlays.',
    execution: [
      'Interior, suite, and dining commercial photography',
      'Monthly social media content planning and visual grid design',
      'Local search visibility and direct WhatsApp reservation flows',
      'Seasonal promotional creatives for domestic & international guests',
    ],
    servicesProvided: ['Social Media Marketing', 'Photography', 'Website Development', 'Google Ads'],
    serviceSlugs: ['social-media-marketing', 'photography-videography', 'website-development', 'google-ads'],
  },
  {
    number: '05',
    slug: 'club-xo',
    clientName: 'Club XO',
    title: 'Club XO — High-Impact Nightlife Creative & Event Promotion',
    category: 'Nightlife & Entertainment',
    industry: 'Nightlife & Clubs',
    iconKey: 'music',
    isVideoShowcase: true,
    description:
      'Bold event design systems, kinetic reel edits, and crowd-building social campaigns tailored for high-energy nightlife experiences.',
    challenge:
      'Maintaining electric brand energy week after week demands fast creative production that never looks repetitive.',
    objective:
      'Keep Club XO top of mind for weekend partygoers through unmistakable visual art direction and fast-turnaround event coverage.',
    creativeDirection:
      'High-saturation neon contrast, razor-sharp typography, and rhythmic night-life cinematography capturing crowd emotion.',
    execution: [
      'Signature poster series and motion stories for themed nights',
      'Live DJ, stage lighting, and crowd atmosphere photography',
      'Short-form recap reels edited for maximum organic shares',
      'Targeted weekend social media amplification',
    ],
    servicesProvided: ['Branding & Creative Design', 'Content Creation', 'Video Production', 'Event Marketing'],
    serviceSlugs: ['branding-creative-design', 'content-creation', 'video-production', 'event-marketing'],
  },
  {
    number: '06',
    slug: 'baneshwor-hills',
    clientName: 'Baneshwor Hills',
    title: 'Baneshwor Hills — Lifestyle Destination Branding & Content Engine',
    category: 'Brand & Lifestyle',
    industry: 'Dining & Lifestyle',
    iconKey: 'utensils',
    description:
      'Vibrant lifestyle content creation, food & ambience storytelling, and digital promotion designed to drive consistent city footfall.',
    challenge:
      'Urban dining and lifestyle destinations in Kathmandu must constantly give locals fresh visual reasons to visit with friends and family.',
    objective:
      'Showcase signature dishes, panoramic ambience, and weekend experiences to grow local awareness and table reservations.',
    creativeDirection:
      'Appetite-first close-ups, warm social gathering moments, and vibrant modern design templates.',
    execution: [
      'Food, beverage, and golden-hour ambience photo & reel shoots',
      'Always-on Instagram, Facebook, and TikTok content management',
      'Local Kathmandu radius Meta Ads targeting evening and weekend diners',
      'Festive menu promotions and creator tasting collaborations',
    ],
    servicesProvided: ['Content Creation', 'Branding & Design', 'Social Media Marketing', 'Meta Ads'],
    serviceSlugs: ['content-creation', 'branding-creative-design', 'social-media-marketing', 'meta-ads'],
  },
  {
    number: '07',
    slug: 'right-to-protein-run',
    clientName: 'Right to Protein Run',
    title: 'Right to Protein Run — National Community Run Marketing & Coverage',
    category: 'Events & Community',
    industry: 'Health, Sports & Community Events',
    iconKey: 'ticket',
    isVideoShowcase: true,
    description:
      'Full-funnel registration marketing, creator mobilization, and race-day multi-camera storytelling for one of Nepal’s high-energy community runs.',
    challenge:
      'Driving thousands of runners to register on deadline requires sustained pre-event excitement, nutrition awareness messaging, and trusted community voices.',
    objective:
      'Maximize participant registrations, amplify nutrition awareness across digital platforms, and deliver high-energy race-day media coverage.',
    creativeDirection:
      'Energetic athletic framing, bold countdown systems, and authentic runner stories that celebrate health and community pride.',
    execution: [
      'Registration countdown visuals and targeted Meta Ads registration funnels',
      'Fitness creator & athlete collaboration wave across Nepal',
      'Multi-camera race-day photography, live stories, and rapid highlight reels',
      'Post-event aftermovie and sponsor impact visual showcase',
    ],
    servicesProvided: ['Event Marketing', 'Influencer Marketing', 'Digital Advertising', 'Video Production'],
    serviceSlugs: ['event-marketing', 'influencer-marketing', 'digital-advertising', 'video-production'],
  },
  {
    number: '08',
    slug: 'creator-summit-nepal',
    clientName: 'Creator Summit Nepal',
    title: 'Creator Summit Nepal — Flagship Creator Ecosystem & Event Media',
    category: 'Events & Community',
    industry: 'Creator Economy & Summits',
    iconKey: 'users',
    isVideoShowcase: true,
    description:
      'End-to-end brand direction, speaker rollout campaigns, creator partnerships, and multi-camera summit production uniting Nepal’s digital voices.',
    challenge:
      'Bringing together Nepal’s top digital creators, brands, and audiences requires flagship-grade visual credibility and seamless multi-channel momentum.',
    objective:
      'Build nationwide buzz around Nepal’s creator economy, drive packed summit attendance, and create an owned media platform for brand partnerships.',
    creativeDirection:
      'Bold editorial stage identity, sharp speaker spotlight cards, and documentary-grade event cinematography.',
    execution: [
      'Complete summit visual identity, stage graphics, and digital collateral',
      'Speaker reveals, creator hype reels, and cross-platform rollout',
      'Live event coverage, interviews, and same-day social recaps',
      'Brand sponsor integration across digital and on-ground touchpoints',
    ],
    servicesProvided: ['Event Marketing', 'Influencer Marketing', 'Branding & Design', 'Video Production'],
    serviceSlugs: ['event-marketing', 'influencer-marketing', 'branding-creative-design', 'video-production'],
  },
  {
    number: '09',
    slug: 'himalayan-moto-enduro',
    clientName: 'Himalayan Moto Enduro',
    title: 'Himalayan Moto Enduro — Motorsport Storytelling & Adventure Media',
    category: 'Automotive & Mobility',
    industry: 'Motorsport & Adventure',
    iconKey: 'mountain',
    isVideoShowcase: true,
    description:
      'Raw Himalayan terrain cinematography, rider spotlights, sponsor brand integration, and adrenaline-charged digital distribution.',
    challenge:
      'Capturing high-speed off-road motorsport across rugged Himalayan trails demands experienced outdoor crews and rapid storytelling turnaround.',
    objective:
      'Position Himalayan Moto Enduro as Nepal’s premier motorsport spectacle while giving automotive and lifestyle sponsors high-visibility media exposure.',
    creativeDirection:
      'Dust, speed, dramatic mountain backdrops, tight action cuts, and bold motorsport graphics.',
    execution: [
      'Multi-angle trail cinematography, drone coverage, and action stills',
      'Pre-race hype trailers and rider profile reels',
      'On-ground sponsor branding capture and digital amplification',
      'Flagship race aftermovie built for YouTube and Instagram Reels',
    ],
    servicesProvided: ['Video Production', 'Event Marketing', 'Photography', 'Content Creation'],
    serviceSlugs: ['video-production', 'event-marketing', 'photography-videography', 'content-creation'],
  },
  {
    number: '10',
    slug: 'pokhara-lakeside-hospitality',
    clientName: 'Pokhara Lakeside Hospitality',
    title: 'Pokhara Lakeside Hospitality — Destination Reels & Booking Campaigns',
    category: 'Hospitality & Resorts',
    industry: 'Tourism & Hospitality',
    iconKey: 'sparkles',
    description:
      'Destination-led visual campaigns, lakeside dining & stay shoots, and conversion-focused digital touchpoints crafted by our Pokhara studio.',
    challenge:
      'Pokhara’s Lakeside corridor is intensely competitive; hospitality venues need crisp visual differentiation to attract both Kathmandu weekenders and international travelers.',
    objective:
      'Increase direct bookings, walk-in dining traffic, and year-round brand desirability through authentic Pokhara storytelling.',
    creativeDirection:
      'Phewa Lake twilight tones, intimate culinary framing, and clean mobile-first conversion visuals.',
    execution: [
      'On-location Pokhara photography and golden-hour vertical reels',
      'Direct-enquiry Meta Ads targeting Kathmandu and regional travelers',
      'Mobile-friendly digital presence and WhatsApp booking flows',
      'Seasonal festival and holiday campaign refreshes',
    ],
    servicesProvided: ['Photography & Videography', 'Website Development', 'Social Media Marketing', 'Meta Ads'],
    serviceSlugs: ['photography-videography', 'website-development', 'social-media-marketing', 'meta-ads'],
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
