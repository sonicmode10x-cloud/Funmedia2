import type { AnyIconKey } from '../components/CategoryIcon';

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceItem {
  number: string;
  slug: string;
  title: string;
  shortTitle: string;
  h1: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  seoTitle: string;
  seoDescription: string;
  shortDescription: string;
  overview: string;
  iconKey: AnyIconKey;
  deliverables: string[];
  approachPoints: string[];
  benefits: string[];
  useCases: string[];
  relatedProjectSlugs: string[];
  relatedServiceSlugs: string[];
  faqs: ServiceFaq[];
}

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    slug: 'digital-marketing-agency-nepal',
    title: 'Full-Service Digital Marketing',
    shortTitle: 'Digital Marketing',
    h1: 'Full-Service Digital Marketing Agency in Nepal',
    primaryKeyword: 'Digital Marketing Agency Nepal',
    secondaryKeywords: [
      'Marketing Agency in Kathmandu',
      'Digital Marketing Company in Nepal',
      'Online Marketing Agency Kathmandu',
      'Full-Service Marketing Agency Nepal',
    ],
    seoTitle: 'Digital Marketing Agency in Nepal | Funmedia Kathmandu & Pokhara',
    seoDescription:
      'Funmedia is a full-service digital marketing agency in Kathmandu and Pokhara, Nepal combining strategy, social media, video production, SEO, Meta Ads, and Google Ads.',
    shortDescription:
      'Integrated brand strategy, content creation, SEO, social media management, and paid advertising built for compounding growth in Nepal.',
    overview:
      'We act as your dedicated growth and creative partner—connecting strategy, production, social media, search visibility, and performance marketing into one clear monthly execution engine.',
    iconKey: 'compass',
    deliverables: [
      'Quarterly & monthly digital growth roadmap',
      'Multi-platform social media & content calendar',
      'Cinema-grade short-form video & graphic production',
      'Meta Ads & Google Search campaign management',
      'Technical & local SEO optimization for Nepal',
      'Monthly KPI reporting & growth review sessions',
    ],
    approachPoints: [
      'Strategy comes before visuals so every post and ad serves a clear commercial objective.',
      'In-house Kathmandu and Pokhara studios eliminate fragmented freelancer handoffs.',
      'Creative and performance teams work side by side to continuously lower cost per lead.',
      'Clear monthly accountability focused on enquiries, footfall, bookings, and brand recall.',
    ],
    benefits: [
      'One cohesive brand voice across Instagram, Facebook, TikTok, YouTube, and Google',
      'Faster turnaround from campaign concept to live launch',
      'Stronger organic discovery paired with predictable paid lead flow',
      'Transparent monthly reporting tied to real business metrics',
    ],
    useCases: [
      'National FMCG and automotive launches across Nepal',
      'Hotels and resorts driving year-round direct bookings',
      'Growing Kathmandu & Pokhara brands replacing ad-hoc boosting with structured strategy',
      'Multi-branch hospitality and retail groups needing consistent visual standards',
    ],
    relatedProjectSlugs: ['tvs-motors', 'bagaicha-resort-and-spa'],
    relatedServiceSlugs: ['social-media-marketing', 'video-production', 'meta-ads', 'google-ads'],
    faqs: [
      {
        question: 'What makes Funmedia different from other digital marketing agencies in Nepal?',
        answer:
          'Funmedia combines in-house cinema-grade video production, brand design, social media management, SEO, and performance ads across two permanent offices in Lazimpat (Kathmandu) and Damside (Pokhara).',
      },
      {
        question: 'Do you work on monthly retainers or one-off campaigns?',
        answer:
          'We offer both structured monthly retainers for ongoing brand growth and dedicated project scopes for launches, events, rebrands, and website builds.',
      },
    ],
  },
  {
    number: '02',
    slug: 'social-media-marketing',
    title: 'Social Media Marketing',
    shortTitle: 'Social Media',
    h1: 'Social Media Marketing Agency in Kathmandu & Pokhara, Nepal',
    primaryKeyword: 'Social Media Marketing Nepal',
    secondaryKeywords: [
      'Social Media Marketing Agency Kathmandu',
      'Instagram Marketing Nepal',
      'TikTok Marketing Nepal',
      'Facebook Page Management Nepal',
    ],
    seoTitle: 'Social Media Marketing Agency in Nepal | Funmedia',
    seoDescription:
      'Grow your brand on Instagram, Facebook, TikTok, and YouTube Shorts with Funmedia’s social media marketing team in Kathmandu and Pokhara, Nepal.',
    shortDescription:
      'Always-on content calendars, creative reels, community engagement, and platform-native storytelling across Instagram, Facebook, TikTok, and YouTube.',
    overview:
      'We transform inactive or inconsistent brand pages into active, recognizable digital storefronts—combining disciplined monthly publishing calendars, sharp copywriting, and responsive community management.',
    iconKey: 'share',
    deliverables: [
      'Monthly content strategy & platform calendar',
      'Reels, carousels, static designs & daily stories',
      'Bilingual English & Nepali caption copywriting',
      'Comment & inbox community engagement workflows',
      'Trend integration & festive campaign moments',
      'Monthly audience growth & engagement analytics',
    ],
    approachPoints: [
      'Every platform is tailored to how Nepali audiences browse Instagram, Facebook, TikTok, and YouTube.',
      'Structured content pillars balance education, lifestyle storytelling, and product conversion.',
      'Consistent visual grids reinforce instant brand recognition on mobile feeds.',
      'Data from weekly engagement guides next month’s hooks and formats.',
    ],
    benefits: [
      'Reliable, consistent publishing without internal team burnout',
      'Stronger organic reach, saves, shares, and profile visits',
      'Active community conversations that build buyer confidence',
      'Seamless handoff from social enquiries to WhatsApp or sales teams',
    ],
    useCases: [
      'FMCG and food brands building daily household familiarity',
      'Nightlife venues and restaurants promoting weekly calendars',
      'Automotive showrooms showcasing features and customer deliveries',
      'Hotels and resorts inspiring weekend and holiday getaways',
    ],
    relatedProjectSlugs: ['club-nova', '31-park-hotel'],
    relatedServiceSlugs: ['content-creation', 'video-production', 'influencer-marketing', 'meta-ads'],
    faqs: [
      {
        question: 'Which social media platforms do you manage?',
        answer:
          'We manage Instagram, Facebook, TikTok, YouTube Shorts, and LinkedIn depending on where your primary Nepali and international customers spend time.',
      },
      {
        question: 'Do we approve content before it goes live?',
        answer:
          'Yes. We share structured monthly content calendars and creative previews in advance so your team can review and sign off smoothly before scheduling.',
      },
    ],
  },
  {
    number: '03',
    slug: 'content-creation',
    title: 'Content Creation & Storytelling',
    shortTitle: 'Content Creation',
    h1: 'Creative Content Creation Agency in Nepal',
    primaryKeyword: 'Content Creation Agency Nepal',
    secondaryKeywords: [
      'Brand Content Creation Kathmandu',
      'Social Media Content Production Nepal',
      'Short-Form Content Agency Nepal',
    ],
    seoTitle: 'Creative Content Creation Agency in Nepal | Funmedia',
    seoDescription:
      'Original reels, recipe videos, product showcases, lifestyle visuals, and campaign copy crafted in-house by Funmedia in Kathmandu and Pokhara.',
    shortDescription:
      'Scroll-stopping brand storytelling, recipe & lifestyle reels, carousel education, and visual assets tailored for Nepali mobile audiences.',
    overview:
      'Attention is won in the first two seconds. Our strategists, art directors, filmmakers, and designers build original content libraries that make your products and experiences feel unmistakable.',
    iconKey: 'sparkles',
    deliverables: [
      'Creative concepting, hooks & storyboards',
      'Short-form vertical reels & TikTok concepts',
      'Product showcase, educational & carousel series',
      'Lifestyle & behind-the-scenes brand storytelling',
      'Campaign copywriting & messaging frameworks',
      'Multi-format exports for organic & paid use',
    ],
    approachPoints: [
      'Built around real consumer behavior rather than generic templates.',
      'Shot and designed natively for 9:16 vertical and 4:5 feed placements.',
      'Every shoot maximizes output—delivering reels, stills, stories, and ad variations.',
      'Consistent typography, lighting, and color grading across every asset.',
    ],
    benefits: [
      'Distinctive brand identity that stands apart from competitors',
      'Higher watch time, shares, and ad click-through rates',
      'Reusable evergreen visual library for website, ads, and print',
      'Faster seasonal campaign adaptation during Dashain, Tihar, and New Year',
    ],
    useCases: [
      'Food, beverage, and FMCG product lines needing recipe & lifestyle reels',
      'Showrooms and retail brands launching new collections',
      'Hospitality venues refreshing seasonal dining and stay visuals',
      'Founders and corporate brands building modern digital authority',
    ],
    relatedProjectSlugs: ['baneshwor-hills', 'club-xo'],
    relatedServiceSlugs: ['video-production', 'photography-videography', 'social-media-marketing', 'branding-creative-design'],
    faqs: [
      {
        question: 'Do you handle scripting and creative direction?',
        answer:
          'Yes. Our creative team handles ideation, hooks, scripts, shot lists, talent direction, shooting, editing, and graphic packaging end to end.',
      },
      {
        question: 'Can content created for social media also be used in paid ads?',
        answer:
          'Absolutely. We design and edit key deliverables with ad-ready hooks and aspect ratios so your top organic performers can scale immediately on Meta and TikTok.',
      },
    ],
  },
  {
    number: '04',
    slug: 'video-production',
    title: 'Video Production & Commercial Films',
    shortTitle: 'Video Production',
    h1: 'Commercial Video Production & Reels Studio in Nepal',
    primaryKeyword: 'Video Production Nepal',
    secondaryKeywords: [
      'Commercial Video Production Kathmandu',
      'Ad Film Production House Nepal',
      'Reels Video Production Pokhara',
    ],
    seoTitle: 'Video Production & Commercial Films in Nepal | Funmedia',
    seoDescription:
      'Cinema-grade brand commercials, automotive launch films, resort videos, and high-retention Instagram Reels produced in Kathmandu and Pokhara by Funmedia.',
    shortDescription:
      'Cinema-grade ad films, launch trailers, vertical Reels, product commercials, and event aftermovies produced end to end.',
    overview:
      'From sleek automotive launch commercials and lakeside resort films to rapid-fire vertical Reels, Funmedia’s in-house production crew delivers crisp cinematography, sound design, motion graphics, and color grading.',
    iconKey: 'clapperboard',
    deliverables: [
      'Brand commercials & product launch films',
      'Short-form Instagram Reels, TikToks & YouTube Shorts',
      'Automotive rolling shots & showroom walkarounds',
      'Event coverage, highlight reels & aftermovies',
      'Motion graphics, sound design & color grading',
      'Master horizontal (16:9) & vertical (9:16) exports',
    ],
    approachPoints: [
      'Cinema cameras, gimbal stabilization, lighting rigs, and clean audio capture.',
      'Directors and editors focused on pacing and audience retention—not bloated cuts.',
      'Dual-city crews ready to shoot across Kathmandu Valley, Pokhara, and highway routes.',
      'Seamless alignment with your broader social media and paid ad strategy.',
    ],
    benefits: [
      'Instant elevation of brand perception and pricing power',
      'Higher engagement and lower cost-per-view on video ad campaigns',
      'Flexible deliverables cut for TV, YouTube, Instagram, and showroom screens',
      'Reliable production schedules with clear pre-production sign-off',
    ],
    useCases: [
      'EV and automotive launches needing high-impact road & feature films',
      'Hotels and resorts showcasing rooms, dining, and scenic views',
      'Nightlife clubs and concerts needing electric recap reels',
      'FMCG brands shooting appetizing recipe and product commercials',
    ],
    relatedProjectSlugs: ['tvs-motors', 'himalayan-moto-enduro'],
    relatedServiceSlugs: ['photography-videography', 'content-creation', 'event-marketing', 'meta-ads'],
    faqs: [
      {
        question: 'Can Funmedia shoot on location outside Kathmandu or Pokhara?',
        answer:
          'Yes. With base crews in both Kathmandu and Pokhara, we regularly travel across Nepal for resort films, motorsport rallies, factory tours, and outdoor shoots.',
      },
      {
        question: 'How long does a commercial video project take?',
        answer:
          'Monthly social Reels are delivered on rolling weekly schedules, while flagship brand commercials typically take 2 to 4 weeks from concept approval to final graded master.',
      },
    ],
  },
  {
    number: '05',
    slug: 'photography-videography',
    title: 'Photography & Visual Production',
    shortTitle: 'Photography',
    h1: 'Commercial Photography & Visual Production in Nepal',
    primaryKeyword: 'Commercial Photography Nepal',
    secondaryKeywords: [
      'Product Photography Kathmandu',
      'Hotel Photography Pokhara',
      'Event Photography Nepal',
    ],
    seoTitle: 'Commercial Photography & Videography in Nepal | Funmedia',
    seoDescription:
      'Editorial product photography, hospitality & interior shoots, food styling, automotive stills, and live event photography across Kathmandu and Pokhara.',
    shortDescription:
      'High-craft commercial, hospitality, food, automotive, and live event photography engineered for digital, print, and outdoor billboards.',
    overview:
      'Strong photography anchors every touchpoint of your brand—from websites and packaging to menus, billboards, and social grids. We shoot crisp, color-accurate visuals built to convert.',
    iconKey: 'camera',
    deliverables: [
      'Hospitality, resort & architectural interior photography',
      'Food, beverage & menu styling shoots',
      'Studio & lifestyle product photography',
      'Automotive & showroom visual libraries',
      'Nightlife, concert & corporate event photography',
      'High-resolution retouched web & print masters',
    ],
    approachPoints: [
      'Art-directed shot lists built around exact website, menu, and ad placements.',
      'Controlled lighting and authentic framing tailored to each venue or product.',
      'Consistent color grading so every campaign asset looks unmistakably cohesive.',
      'Fast delivery timelines for press, nightlife recaps, and product launches.',
    ],
    benefits: [
      'Higher booking conversion on hotel websites and travel portals',
      'Appetite-driving visuals that increase restaurant and FMCG trials',
      'Print-ready resolution for brochures, hoardings, and retail displays',
      'Eliminates reliance on generic stock photography',
    ],
    useCases: [
      'Resorts and boutique hotels refreshing room & dining galleries',
      'Restaurants launching seasonal menus and signature cocktails',
      'Consumer brands shooting packaging and lifestyle imagery',
      'Summits, runs, and clubs needing live event photo coverage',
    ],
    relatedProjectSlugs: ['bagaicha-resort-and-spa', 'pokhara-lakeside-hospitality'],
    relatedServiceSlugs: ['video-production', 'content-creation', 'branding-creative-design', 'website-development'],
    faqs: [
      {
        question: 'Do you provide both photography and videography in a single shoot?',
        answer:
          'Yes. Combining photo and vertical/horizontal video crews during one production day is our most efficient way to build complete monthly or seasonal asset libraries.',
      },
      {
        question: 'Are photos delivered retouched and ready for billboards or web?',
        answer:
          'Every selected frame is professionally color-graded and retouched, delivered in both full-resolution print formats and lightweight web-optimized files.',
      },
    ],
  },
  {
    number: '06',
    slug: 'influencer-marketing',
    title: 'Influencer & Creator Marketing',
    shortTitle: 'Influencer Marketing',
    h1: 'Influencer & Creator Marketing Agency in Nepal',
    primaryKeyword: 'Influencer Marketing Nepal',
    secondaryKeywords: [
      'Creator Marketing Agency Kathmandu',
      'Influencer Campaigns Nepal',
      'TikTok Influencer Marketing Nepal',
    ],
    seoTitle: 'Influencer & Creator Marketing Agency in Nepal | Funmedia',
    seoDescription:
      'Connect with authentic Nepali creators across food, travel, automotive, fitness, and lifestyle through Funmedia’s creator network and Creator Summit ecosystem.',
    shortDescription:
      'Strategic creator matchmaking, campaign briefing, content direction, and performance tracking across Nepal’s leading digital voices.',
    overview:
      'As the team behind Creator Summit Nepal, Funmedia maintains direct relationships with trusted micro, mid-tier, and flagship creators nationwide—turning authentic creator storytelling into real brand awareness and sales.',
    iconKey: 'users',
    deliverables: [
      'Creator discovery, vetting & audience-fit shortlists',
      'Campaign concepting & creative brief management',
      'Contracting, scheduling & deliverable coordination',
      'On-ground creator stays, tastings & launch experiences',
      'Paid whitelisting & reel amplification strategy',
      'Post-campaign reach, engagement & ROI reporting',
    ],
    approachPoints: [
      'Direct access to Nepal’s active creator ecosystem via Creator Summit Nepal.',
      'Audience relevance and engagement authenticity prioritized over vanity follower numbers.',
      'Coordinated burst calendars create undeniable social proof across feeds.',
      'Creators are briefed clearly while preserving the natural voice their followers trust.',
    ],
    benefits: [
      'Accelerated brand trust with targeted Nepali consumer segments',
      'High-performing UGC and creator reels reusable in Meta Ads',
      'Zero administrative headache managing dozens of individual creators',
      'Clear tracking of views, engagement quality, and referral momentum',
    ],
    useCases: [
      'Food, FMCG, and lifestyle product launches across Nepal',
      'Resort and hotel creator stays generating aspirational travel content',
      'Automotive test-drive reviews and tech walkthroughs',
      'Festival, run, and nightlife ticket hype campaigns',
    ],
    relatedProjectSlugs: ['creator-summit-nepal', 'right-to-protein-run'],
    relatedServiceSlugs: ['social-media-marketing', 'event-marketing', 'video-production', 'meta-ads'],
    faqs: [
      {
        question: 'How are influencer fees handled?',
        answer:
          'Creator fees are quoted transparently based on the shortlisted creators and scope of deliverables, with full client approval before onboarding.',
      },
      {
        question: 'Can you run micro-influencer campaigns in specific cities like Pokhara or Kathmandu?',
        answer:
          'Yes. We curate city-specific creator rosters for localized launches in Kathmandu Valley, Pokhara, Chitwan, Butwal, and nationwide bursts.',
      },
    ],
  },
  {
    number: '07',
    slug: 'meta-ads',
    title: 'Meta Ads (Facebook & Instagram)',
    shortTitle: 'Meta Ads',
    h1: 'Meta Ads Management Agency in Nepal (Facebook & Instagram)',
    primaryKeyword: 'Meta Ads Agency Nepal',
    secondaryKeywords: [
      'Facebook Ads Agency Kathmandu',
      'Instagram Ads Nepal',
      'Social Media Advertising Nepal',
    ],
    seoTitle: 'Meta Ads Agency in Nepal | Facebook & Instagram Advertising | Funmedia',
    seoDescription:
      'Drive qualified leads, WhatsApp enquiries, store visits, and sales in Nepal with performance-driven Facebook and Instagram Ads managed by Funmedia.',
    shortDescription:
      'Precision Facebook and Instagram advertising engineered for qualified leads, WhatsApp enquiries, event tickets, and profitable reach.',
    overview:
      'Boosting posts burns budget. Funmedia builds structured Meta Ads Manager funnels—combining custom audiences, retargeting loops, A/B tested creatives, and conversion tracking to turn ad spend into measurable inquiries.',
    iconKey: 'target',
    deliverables: [
      'Full-funnel Meta Ads Manager campaign architecture',
      'Geo-targeted Kathmandu, Pokhara & national audience setup',
      'Lead generation, WhatsApp click-to-chat & traffic funnels',
      'Pixel, Conversions API & retargeting setup',
      'Continuous creative testing & bid optimization',
      'Weekly spend pacing & monthly ROI dashboards',
    ],
    approachPoints: [
      'Creative quality drives ad efficiency—we pair sharp video hooks with clean targeting.',
      'Separate cold awareness, warm engagement retargeting, and hot lead campaigns.',
      'Strict budget discipline with clear cost-per-lead and cost-per-result benchmarks.',
      'Transparent ad spend billed directly on your account with zero hidden markup.',
    ],
    benefits: [
      'Consistent daily flow of WhatsApp enquiries and lead forms',
      'Lower cost per click and cost per acquisition than basic boosting',
      'Pinpoint reach by city, radius, age, language, and buying interest',
      'Clear visibility into which creatives actually generate customers',
    ],
    useCases: [
      'Automotive and EV showroom test-drive lead campaigns',
      'Hotel seasonal offers targeting Kathmandu weekend travelers',
      'Restaurant and nightlife weekend event promotions',
      'FMCG brand awareness bursts and retail store traffic',
    ],
    relatedProjectSlugs: ['club-nova', 'tvs-motors'],
    relatedServiceSlugs: ['google-ads', 'digital-advertising', 'video-production', 'social-media-marketing'],
    faqs: [
      {
        question: 'Is the ad spend included in your management fee?',
        answer:
          'No. Paid media ad spend is separated transparently from our creative/management fee so 100% of your chosen ad budget goes directly toward reaching customers on Meta.',
      },
      {
        question: 'Can you run Click-to-WhatsApp ads for instant enquiries?',
        answer:
          'Yes. Click-to-WhatsApp and instant Lead Form campaigns are among our highest-converting ad formats for Nepali service, hospitality, and automotive businesses.',
      },
    ],
  },
  {
    number: '08',
    slug: 'google-ads',
    title: 'Google Ads & Search Marketing',
    shortTitle: 'Google Ads',
    h1: 'Google Ads & Search Marketing Agency in Nepal',
    primaryKeyword: 'Google Ads Agency Nepal',
    secondaryKeywords: [
      'PPC Agency Kathmandu',
      'Search Engine Marketing Nepal',
      'YouTube Ads Nepal',
    ],
    seoTitle: 'Google Ads & PPC Agency in Nepal | Funmedia',
    seoDescription:
      'Capture high-intent customers searching on Google and YouTube in Nepal with ROI-focused Search, Display, and Performance Max campaigns by Funmedia.',
    shortDescription:
      'High-intent Google Search, YouTube, Display, and Performance Max campaigns capturing active buyers across Nepal and international markets.',
    overview:
      'When customers search for your product or service on Google, your brand needs to appear at the top with a compelling offer. We structure tight keyword campaigns, negative keyword lists, and conversion-tracked landing pages.',
    iconKey: 'search',
    deliverables: [
      'Keyword intent research & competitor search analysis',
      'Google Search, Display & YouTube campaign setup',
      'Negative keyword sculpting to eliminate wasted clicks',
      'Ad copy testing & site-link/call extensions',
      'GA4 & Google Ads conversion tracking integration',
      'Monthly search term, CPC & conversion reporting',
    ],
    approachPoints: [
      'Focused on commercial buyer intent keywords rather than broad wasted traffic.',
      'Tight alignment between search ad headlines and conversion-focused landing pages.',
      'YouTube pre-roll video campaigns paired with high-craft Funmedia commercials.',
      'Ongoing bid and search-term pruning every week.',
    ],
    benefits: [
      'Immediate top-of-page visibility on Google Search',
      'Captures buyers actively comparing solutions right now',
      'Ideal for international tourist bookings and high-ticket B2B/automotive leads',
      'Measurable cost-per-enquiry and return on ad spend',
    ],
    useCases: [
      'Hotels and resorts capturing Pokhara & Kathmandu travel searches',
      'Automotive dealers capturing EV and vehicle model comparison queries',
      'Clinics, education, and B2B companies generating daily search leads',
      'National brands running YouTube bumper and skippable video reach',
    ],
    relatedProjectSlugs: ['bagaicha-resort-and-spa', '31-park-hotel'],
    relatedServiceSlugs: ['meta-ads', 'digital-advertising', 'website-development', 'digital-marketing-agency-nepal'],
    faqs: [
      {
        question: 'Should we run Google Ads or SEO first?',
        answer:
          'Google Ads delivers immediate visibility while SEO builds compounding long-term organic rankings. Combining both gives you immediate leads now and lower acquisition costs over time.',
      },
      {
        question: 'Can you target international travelers searching for Nepal hotels or tours?',
        answer:
          'Yes. We routinely configure geo-targeted Google Search campaigns reaching travelers in India, Europe, Australia, and North America alongside domestic Nepal traffic.',
      },
    ],
  },
  {
    number: '09',
    slug: 'digital-advertising',
    title: 'Performance & Digital Advertising',
    shortTitle: 'Digital Advertising',
    h1: 'Performance & Digital Advertising Agency in Nepal',
    primaryKeyword: 'Digital Advertising Nepal',
    secondaryKeywords: [
      'Performance Marketing Agency Nepal',
      'Paid Media Agency Kathmandu',
      'Online Advertising Nepal',
    ],
    seoTitle: 'Digital Advertising & Performance Marketing in Nepal | Funmedia',
    seoDescription:
      'Full-funnel paid media campaigns across Meta, Google, YouTube, and TikTok designed to drive measurable leads, bookings, and sales across Nepal.',
    shortDescription:
      'Omnichannel paid media planning, creative testing, retargeting funnels, and transparent ROI optimization across Meta, Google, and YouTube.',
    overview:
      'Digital advertising works best when media buying and creative production operate as one unit. We plan cross-channel budgets, build conversion creatives, and optimize daily toward qualified leads and revenue.',
    iconKey: 'megaphone',
    deliverables: [
      'Cross-channel paid media allocation strategy',
      'Ad creative production (video hooks, carousels, statics)',
      'Multi-stage prospecting & retargeting funnels',
      'Landing page conversion optimization recommendations',
      'GA4, Pixel & UTM attribution tracking',
      'Executive performance & ROAS reporting',
    ],
    approachPoints: [
      'Creative testing sprints identify winning hooks before scaling spend.',
      'Unified retargeting follows website visitors across Instagram, Facebook, and YouTube.',
      'Localized campaign timing synced with Nepali seasons, salaries, and festivals.',
      'Clear KPI targets established before launching a single rupee of ad spend.',
    ],
    benefits: [
      'Predictable, scalable customer acquisition engine',
      'Zero disconnect between ad design and media buying',
      'Higher conversion rates through full-funnel retargeting',
      'Data-backed budget allocation across platforms',
    ],
    useCases: [
      'Multi-city product launches requiring rapid awareness + leads',
      'Festive Dashain and Tihar sales bursts',
      'Ticketed concerts, runs, and summits driving sell-out registrations',
      'Real estate, automotive, and hospitality lead generation',
    ],
    relatedProjectSlugs: ['right-to-protein-run', 'tvs-motors'],
    relatedServiceSlugs: ['meta-ads', 'google-ads', 'website-development', 'video-production'],
    faqs: [
      {
        question: 'What minimum monthly ad budget do you recommend in Nepal?',
        answer:
          'Recommended spend depends on your industry, city targeting, and lead goals. During our discovery call, we forecast realistic reach and lead volumes for your budget tier.',
      },
      {
        question: 'How do you report ad performance?',
        answer:
          'We deliver clean monthly performance reports breaking down spend, reach, clicks, leads/enquiries, cost per result, top-performing creatives, and next-month optimizations.',
      },
    ],
  },
  {
    number: '10',
    slug: 'branding-creative-design',
    title: 'Branding & Creative Design',
    shortTitle: 'Branding & Design',
    h1: 'Branding & Creative Design Studio in Nepal',
    primaryKeyword: 'Branding Agency Nepal',
    secondaryKeywords: [
      'Brand Identity Design Kathmandu',
      'Graphic Design Agency Nepal',
      'Logo & Visual Identity Nepal',
    ],
    seoTitle: 'Branding & Creative Design Agency in Nepal | Funmedia',
    seoDescription:
      'Distinctive brand identities, logo systems, visual guidelines, packaging, brochures, and campaign key visuals crafted by Funmedia in Kathmandu and Pokhara.',
    shortDescription:
      'Bold brand identities, visual design systems, campaign key visuals, pitch decks, and print collateral that command immediate authority.',
    overview:
      'Your visual identity shapes trust before a customer reads a single word. Funmedia crafts cohesive brand systems that look sharp across mobile feeds, websites, packaging, signage, and live events.',
    iconKey: 'palette',
    deliverables: [
      'Brand positioning, visual direction & moodboards',
      'Logo systems, typography & color palettes',
      'Comprehensive brand guidelines documentation',
      'Social media design templates & campaign key visuals',
      'Company profiles, brochures, menus & pitch decks',
      'Event stage backdrops, hoardings & print collateral',
    ],
    approachPoints: [
      'Designed for real-world legibility from mobile screens to 40-foot billboards.',
      'Rooted in category differentiation so your brand never blends into local clutter.',
      'Modular design systems make ongoing monthly marketing faster and more consistent.',
      'Delivered with clean source files and ready-to-use brand toolkits.',
    ],
    benefits: [
      'Instant credibility and premium market positioning',
      'Cohesive look across every digital, print, and physical touchpoint',
      'Faster campaign rollout with standardized brand templates',
      'Stronger long-term customer recall',
    ],
    useCases: [
      'New restaurants, hotels, and nightlife venues launching from scratch',
      'Established Nepali businesses modernizing outdated brand identities',
      'Flagship events and summits needing cohesive stage-to-social branding',
      'Corporate teams needing executive proposals and digital brochures',
    ],
    relatedProjectSlugs: ['club-xo', 'baneshwor-hills'],
    relatedServiceSlugs: ['website-development', 'content-creation', 'event-marketing', 'photography-videography'],
    faqs: [
      {
        question: 'Can you refresh our existing brand without changing our logo?',
        answer:
          'Yes. Many clients keep their core logo while we modernize their typography, color hierarchy, social templates, photography style, and campaign key visuals.',
      },
      {
        question: 'Do we receive editable source files and brand guidelines?',
        answer:
          'Yes. Upon project completion, we hand over organized print and digital exports alongside a clear brand usage guide.',
      },
    ],
  },
  {
    number: '11',
    slug: 'event-marketing',
    title: 'Event Marketing & Brand Activations',
    shortTitle: 'Event Marketing',
    h1: 'Event Marketing & Experiential Brand Activations in Nepal',
    primaryKeyword: 'Event Marketing Agency Nepal',
    secondaryKeywords: [
      'Event Promotion Kathmandu',
      'Brand Activation Agency Nepal',
      'Concert & Festival Marketing Nepal',
    ],
    seoTitle: 'Event Marketing & Brand Activations in Nepal | Funmedia',
    seoDescription:
      'Sell out events and amplify brand activations across Kathmandu and Pokhara with pre-event hype campaigns, ticketing funnels, creator push, and live coverage.',
    shortDescription:
      'Pre-event buzz, ticketing ad funnels, sponsor integration, on-ground activations, and rapid-turnaround live reels and aftermovies.',
    overview:
      'Having built and marketed flagship Nepali properties like Creator Summit Nepal, Himalayan Moto Enduro, and Right to Protein Run, we know exactly how to pack venues and extend event impact long after lights out.',
    iconKey: 'ticket',
    deliverables: [
      'Event brand identity, countdown visuals & lineup graphics',
      'Early-bird & general ticket paid ad funnels',
      'Creator, partner & community hype distribution',
      'Sponsor visibility & on-ground activation concepts',
      'Same-night reels, live stories & crowd photography',
      'Flagship post-event aftermovie & sponsor recap deck',
    ],
    approachPoints: [
      'Proven playbook built from operating our own large-scale events in Nepal.',
      'Phased launch pacing: tease, lineup drop, urgency countdown, live coverage, recap.',
      'On-ground editing workflows publish high-energy Reels while buzz is peaking.',
      'Sponsor ROI captured visually so partners return year after year.',
    ],
    benefits: [
      'Stronger ticket sales, participant registrations, and venue attendance',
      'Maximum social media reach before, during, and after event day',
      'Higher sponsor satisfaction through professional brand integration',
      'Evergreen aftermovie assets to launch next year’s edition',
    ],
    useCases: [
      'National marathons, community runs, and motorsport rallies',
      'Conferences, creator summits, and corporate launches',
      'Nightlife guest DJ nights and festive club calendars',
      'Automotive roadshows and mall brand activations',
    ],
    relatedProjectSlugs: ['creator-summit-nepal', 'himalayan-moto-enduro'],
    relatedServiceSlugs: ['video-production', 'influencer-marketing', 'meta-ads', 'branding-creative-design'],
    faqs: [
      {
        question: 'How early should we engage Funmedia before an event?',
        answer:
          'For flagship runs, summits, and launches, engaging us 6 to 8 weeks ahead gives enough runway for identity design, early-bird ad funnels, and creator hype. For nightlife or rapid activations, we can move within days.',
      },
      {
        question: 'Do you also provide live same-day reels and photography?',
        answer:
          'Yes. Our on-ground photo and vertical video crews capture and edit real-time reels and stories during the event so online momentum peaks alongside the live crowd.',
      },
    ],
  },
  {
    number: '12',
    slug: 'website-development',
    title: 'Website Design & Development',
    shortTitle: 'Web Development',
    h1: 'SEO-Ready Website Design & Development in Nepal',
    primaryKeyword: 'Website Development Nepal',
    secondaryKeywords: [
      'Web Design Agency Kathmandu',
      'Business Website Development Nepal',
      'SEO Website Design Pokhara',
    ],
    seoTitle: 'Website Design & Development Agency in Nepal | Funmedia',
    seoDescription:
      'Fast, mobile-first, SEO-engineered brand websites, landing pages, and booking portals built by Funmedia for businesses in Kathmandu, Pokhara, and across Nepal.',
    shortDescription:
      'Modern, mobile-first, SEO-engineered websites and conversion landing pages built for speed, brand authority, and effortless enquiries.',
    overview:
      'Every social profile, Google search, and paid ad leads back to your website. We design and engineer clean, lightning-fast websites that look world-class on mobile, rank cleanly on Google, and convert visitors into WhatsApp enquiries, test drives, or direct bookings.',
    iconKey: 'globe',
    deliverables: [
      'Custom UI/UX design aligned with your brand identity',
      'Mobile-first, fast-loading responsive development',
      'On-page SEO architecture, schema & clean URL structure',
      'Lead capture forms, booking flows & WhatsApp integration',
      'GA4 & Meta Pixel conversion tracking setup',
      'Launch deployment, speed optimization & training',
    ],
    approachPoints: [
      'Built mobile-first for Nepal’s predominantly smartphone audience.',
      'Clean technical SEO foundations (headings, metadata, sitemaps, structured data) baked in from day one.',
      'Integrated directly with your paid ads and WhatsApp sales workflows.',
      'Zero bloated templates—focused on clarity, speed, and conversion.',
    ],
    benefits: [
      'Stronger Google Search visibility and organic enquiries',
      'Higher conversion rates from Meta Ads and Google Ads traffic',
      'Premium digital flagship that elevates investor and buyer confidence',
      'Easy scalability for new products, branches, or campaigns',
    ],
    useCases: [
      'Automotive and EV brand portals with model galleries & test-drive forms',
      'Hotels and resorts driving commission-free direct bookings',
      'Corporate, FMCG, and service companies establishing search authority',
      'Campaign landing pages built specifically for paid ad funnels',
    ],
    relatedProjectSlugs: ['31-park-hotel', 'pokhara-lakeside-hospitality'],
    relatedServiceSlugs: ['branding-creative-design', 'google-ads', 'digital-marketing-agency-nepal', 'photography-videography'],
    faqs: [
      {
        question: 'Are Funmedia websites optimized for Google SEO?',
        answer:
          'Yes. Every website we build includes clean semantic HTML, fast mobile performance, custom meta tags, sitemap configuration, and Schema.org structured data.',
      },
      {
        question: 'Can you integrate WhatsApp enquiries and lead tracking?',
        answer:
          'Yes. We wire direct WhatsApp buttons, custom enquiry forms, GA4 analytics, and Meta Pixel tracking so you know exactly which campaigns generate website leads.',
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((service) => service.slug === slug);
}
