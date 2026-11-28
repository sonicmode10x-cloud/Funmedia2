export interface ArcfoxStrategyGroup {
  code: string;
  title: string;
  intro: string;
  items: string[];
}

export interface ArcfoxDeliverableRow {
  deliverable: string;
  quantity: string;
}

export interface ArcfoxContentPillar {
  number: string;
  title: string;
  description: string;
}

export interface ArcfoxAddOnService {
  code: string;
  title: string;
  intro: string;
  items: string[];
  pricing: string;
  note?: string;
}

export interface ArcfoxInvestmentRow {
  particular: string;
  investment: string;
  isTotal?: boolean;
}

export interface ArcfoxVehicleRow {
  component: string;
  lv2: string;
  lv3: string;
  isDiscount?: boolean;
  isTotal?: boolean;
}

export const ARCFOX_PROPOSAL = {
  title: 'DIGITAL MARKETING & BRAND GROWTH PROPOSAL',
  clientName: 'ARCFOX NEPAL',
  preparedBy: 'FUNMEDIA',
  referenceId: 'FM-ARCFOX-2026',
  subtitle:
    'A comprehensive digital marketing, cinema-grade content production, owned-media amplification, and strategic growth partnership tailored for ARCFOX Nepal.',

  introduction: [
    'Electric mobility in Nepal is accelerating rapidly, and modern car buyers now research design, real-world range, charging convenience, and brand credibility digitally long before stepping into a showroom. To establish ARCFOX Nepal as a standout premium electric vehicle brand across Kathmandu, Pokhara, and beyond, your digital presence must combine sharp automotive storytelling with consistent, high-trust execution.',
    'Funmedia proposes a comprehensive monthly digital marketing and creative production partnership engineered to elevate ARCFOX Nepal’s brand identity, educate EV buyers, showcase vehicle technology through cinema-grade video, and generate sustained showroom and test-drive momentum.',
  ],

  objectives: [
    'Position ARCFOX Nepal as a modern, trustworthy, and aspirational electric vehicle brand across Nepal.',
    'Educate prospective EV buyers on real-world range, charging ease, safety, and long-term ownership savings.',
    'Showcase ARCFOX vehicle design, cabin technology, and driving performance through cinema-grade visual storytelling.',
    'Maintain a cohesive, premium brand identity across Instagram, Facebook, TikTok, and digital touchpoints.',
    'Build strong organic engagement, shares, and brand recall among urban professionals and families in Kathmandu and Pokhara.',
    'Support showroom teams with high-intent test-drive enquiries and launch campaign assets.',
    'Leverage Funmedia’s owned motorsport and creator platforms to multiply brand visibility beyond paid feeds.',
    'Establish a modern, conversion-ready official website experience that turns digital curiosity into test-drive bookings.',
  ],

  strategyGroups: [
    {
      code: 'A',
      title: 'Social Media Management',
      intro:
        'Consistent, high-trust digital brand management designed to turn ARCFOX Nepal’s official channels into an engaging automotive showroom online.',
      items: [
        'Monthly content strategy & structured publishing calendar',
        'Cohesive visual feed direction aligned with global EV brand standards',
        'Caption copywriting tailored for Nepali & English-speaking buyers',
        'Active community monitoring, comment replies & DM enquiry routing',
        'Showroom delivery highlights, customer stories & festive brand posts',
        'Monthly performance review & audience growth insights',
      ],
    },
    {
      code: 'B',
      title: 'Professional Video Production & Content Creation',
      intro:
        'Cinema-grade automotive reels, feature walkthroughs, and lifestyle shoots produced by Funmedia’s in-house production crews in Kathmandu and Pokhara.',
      items: [
        '8 professionally shot & edited short-form vertical Reels per month',
        '8 custom graphic/carousel posts covering specs, offers & EV education',
        'Exterior styling, interior cockpit & smart-tech highlight edits',
        'Real-world Kathmandu & Pokhara road-test storytelling',
        'EV myth-busting, charging & cost-of-ownership explainers',
        'Clean motion graphics, color grading & platform-ready sound design',
      ],
    },
    {
      code: 'C',
      title: 'Brand Campaigns & Creative Direction',
      intro:
        'Unified creative direction supporting model launches, showroom events, festive offers, and seasonal sales pushes across Nepal.',
      items: [
        'Campaign key visuals for launches, test-drive weekends & seasonal offers',
        'Consistent typography, grid rules & premium automotive tone',
        'Showroom display & digital announcement adaptations',
        'Coordinated cross-platform storytelling across Kathmandu & Pokhara',
        'Test-drive call-to-action flows integrated into reels and posts',
        'Strategic creative alignment with optional paid ads & creators',
      ],
    },
  ] as ArcfoxStrategyGroup[],

  monthlyDeliverables: [
    { deliverable: 'Custom Designed Social Media Posts & Carousels', quantity: '8' },
    { deliverable: 'Professionally Shot & Edited Video Reels (IG / TikTok / FB)', quantity: '8' },
    { deliverable: 'Monthly Content Strategy & Editorial Calendar', quantity: 'Included' },
    { deliverable: 'Copywriting, Hashtag Architecture & Publishing', quantity: 'Included' },
    { deliverable: 'Community Management & Enquiry Routing', quantity: 'Included' },
    { deliverable: 'Monthly Shoot Planning & Creative Direction', quantity: 'Included' },
    { deliverable: 'Monthly Analytics & Performance Reporting', quantity: 'Included' },
  ] as ArcfoxDeliverableRow[],

  deliverablesNote:
    'Every monthly deliverable calendar is shared in advance for smooth review and approval by the ARCFOX Nepal team, ensuring timely alignment with showroom promotions, vehicle arrivals, and festive milestones.',

  contentPillars: [
    {
      number: '01',
      title: 'Design, Luxury & Cockpit Technology',
      description:
        'Cinematic visual highlights showcasing ARCFOX exterior lines, interior comfort, infotainment intelligence, and build quality.',
    },
    {
      number: '02',
      title: 'EV Education & Ownership Confidence',
      description:
        'Clear, relatable explainers addressing real-world range, home & highway charging in Nepal, maintenance savings, and battery reliability.',
    },
    {
      number: '03',
      title: 'Nepali Roads & Lifestyle Storytelling',
      description:
        'Authentic everyday driving reels across Kathmandu city commutes and scenic Pokhara highways showing how ARCFOX fits modern Nepali lifestyles.',
    },
    {
      number: '04',
      title: 'Customer Stories & Showroom Moments',
      description:
        'Happy owner handovers, first-drive reactions, and showroom walkarounds that build immediate social proof and buyer confidence.',
    },
    {
      number: '05',
      title: 'Campaigns, Test Drives & Festive Offers',
      description:
        'High-clarity promotional creatives, test-drive invitations, and festive bursts engineered to drive direct showroom enquiries.',
    },
  ] as ArcfoxContentPillar[],

  mediaPartnership: {
    intro: [
      'Beyond standard agency execution, Funmedia owns and operates flagship youth, automotive, and digital-culture platforms across Nepal.',
      'As a retained partner, ARCFOX Nepal gains preferential brand-exposure opportunities across our owned community properties—amplifying awareness among high-affinity motorsport enthusiasts, creators, and modern urban buyers.',
    ],
    platforms: [
      {
        name: 'Himalayan Moto Enduro',
        role: 'Nepal’s premier motorsport & adventure racing platform connecting automotive enthusiasts, riders, and outdoor audiences.',
      },
      {
        name: 'Creator Summit Nepal',
        role: 'Flagship gathering of Nepal’s leading digital creators, storytellers, and youth culture voices across Kathmandu and Pokhara.',
      },
    ],
    benefits: [
      'Preferential brand showcase opportunities across owned event seasons',
      'Vehicle display & experiential test-drive zone integration options',
      'Digital logo & brand mention visibility across selected event reels',
      'Organic creator exposure and behind-the-scenes vehicle features',
      'Direct access to automotive and lifestyle community audiences',
      'Priority partner rates on flagship title or co-sponsorship tiers',
    ],
    termsNote:
      'Note: Owned-media promotional integrations are offered as a strategic partnership value-add with zero additional placement fee for standard digital mentions; dedicated on-ground stage builds or physical fabrication costs, if requested, are mutually agreed in advance.',
    closingNote:
      'This owned-media ecosystem gives ARCFOX Nepal cultural reach that traditional marketing agencies cannot replicate.',
  },

  addOnServices: [
    {
      code: 'A',
      title: 'Meta & Digital Paid Advertising',
      intro:
        'Precision Facebook, Instagram, and Google lead-generation campaigns engineered to drive showroom visits and qualified test-drive bookings.',
      items: [
        'Full-funnel Meta Ads Manager setup (Awareness + Lead Gen + Retargeting)',
        'Geo-targeted campaigns for Kathmandu Valley & Pokhara buyers',
        'Click-to-WhatsApp & Instant Lead Form test-drive funnels',
        'A/B creative hook testing & weekly cost-per-lead optimization',
        'Transparent monthly ad spend & conversion reporting',
      ],
      pricing: 'Ad spend paid directly at actuals; optional ad management fee scoped by monthly media budget.',
      note: 'Recommended alongside the monthly content retainer during vehicle launches and festive sales windows.',
    },
    {
      code: 'B',
      title: 'Influencer & Creator Collaborations',
      intro:
        'Curated automotive reviewers, tech voices, and lifestyle creators producing authentic test-drive reviews and first-impression reels.',
      items: [
        'Shortlisting verified Nepali automotive, tech & lifestyle creators',
        'Test-drive experience coordination at Kathmandu & Pokhara showrooms',
        'Creative briefing to ensure accurate spec & feature communication',
        'Coordinated multi-creator launch waves for maximum feed momentum',
        'Performance tracking of views, comments & buyer enquiries',
      ],
      pricing: 'Creator fees quoted transparently per shortlisted talent and approved prior to execution.',
      note: 'Leverages Funmedia’s direct Creator Summit Nepal network for authentic, high-trust partnerships.',
    },
  ] as ArcfoxAddOnService[],

  investment: {
    packageTitle: 'Monthly Digital Marketing Retainer',
    retainerHeadline: 'NPR 1,00,000 + 13% VAT / Month',
    rows: [
      {
        particular: 'Monthly Digital Marketing Retainer (8 Posts + 8 Reels + Full Social Management)',
        investment: 'NPR 1,00,000',
      },
      {
        particular: 'VAT @ 13%',
        investment: 'NPR 13,000',
      },
      {
        particular: 'Total Monthly Investment',
        investment: 'NPR 1,13,000',
        isTotal: true,
      },
    ] as ArcfoxInvestmentRow[],
    notes: [
      'Monthly retainer covers strategy, creative direction, in-house production of 8 custom posts and 8 professionally edited Reels, full social media management, and monthly reporting.',
      'Paid advertising spend (Meta/Google), third-party influencer talent fees, and major outstation production travel expenses (if required outside Kathmandu/Pokhara) are billed separately upon prior approval.',
    ],
  },

  vehiclePurchaseArrangement: {
    title: 'Commercial & Vehicle Purchase Arrangement (Pokhara Branch)',
    intro:
      'As part of our long-term strategic partnership and brand ambassadorship alignment, this proposal incorporates a special Funmedia partner discount of NPR 7,00,000 toward the purchase of an ARCFOX T1 (LV2 or LV3 variant) through the ARCFOX Nepal Pokhara branch.',
    columns: {
      component: 'Commercial Component',
      lv2: 'ARCFOX T1 (LV2)',
      lv3: 'ARCFOX T1 (LV3)',
    },
    rows: [
      {
        component: 'Standard Retail Price (Nepal)',
        lv2: 'Rs. 34,96,000',
        lv3: 'Rs. 37,96,000',
      },
      {
        component: 'Special Funmedia Partner Discount',
        lv2: '- Rs. 7,00,000',
        lv3: '- Rs. 7,00,000',
        isDiscount: true,
      },
      {
        component: 'Net Payable Vehicle Price',
        lv2: 'Rs. 27,96,000',
        lv3: 'Rs. 30,96,000',
        isTotal: true,
      },
    ] as ArcfoxVehicleRow[],
    partnerBenefitHeadline: 'Partner Benefit: NPR 7,00,000',
    notes: [
      'Applicable on the purchase of either the ARCFOX T1 (LV2) at Net Payable Rs. 27,96,000 or the ARCFOX T1 (LV3) at Net Payable Rs. 30,96,000 through the ARCFOX Nepal Pokhara branch.',
      'This commercial arrangement deepens mutual alignment—putting Funmedia’s leadership directly behind the wheel of an ARCFOX EV for authentic everyday brand advocacy and real-world Pokhara/Kathmandu content opportunities.',
    ],
  },

  complimentaryWebsite: {
    title: 'Complimentary Website Development',
    investmentHeadline: 'Investment: Complimentary',
    intro: [
      'To ensure every social reel, showroom referral, and Google search lands on a digital flagship worthy of the ARCFOX brand, Funmedia will design and develop a modern, SEO-ready official brand website for ARCFOX Nepal at zero development fee as a strategic partnership benefit.',
      'Engineered for mobile speed, clean vehicle exploration, and instant test-drive lead capture, the website acts as your 24/7 digital showroom across Nepal.',
    ],
    features: [
      'Modern, mobile-first automotive UI/UX design',
      'Dedicated ARCFOX model showcase & spec sheets',
      'Interactive variant comparison (LV2 vs. LV3)',
      'Instant Test-Drive & Brochure Request forms',
      'Direct WhatsApp & Pokhara/Kathmandu showroom routing',
      'EV range, charging & ownership FAQ hub',
      'SEO-ready architecture & local Google schema',
      'High-resolution photo & video reel gallery',
      'GA4 & Meta Pixel conversion tracking setup',
      'Fast cloud hosting deployment & handover training',
    ],
    notes: [
      'Complimentary website design and development is included exclusively as part of this retained digital marketing partnership with Funmedia.',
      'Third-party domain renewal and external hosting infrastructure fees (if billed directly to the client account) remain at standard actuals.',
    ],
  },

  expectedOutcomes: [
    'Stronger premium brand recognition for ARCFOX Nepal across Kathmandu and Pokhara.',
    'Consistent, cinema-grade visual presence across Instagram, Facebook, and TikTok.',
    'Higher EV buyer confidence through clear range, charging, and feature education.',
    'Increased profile visits, video watch time, shares, and organic brand discovery.',
    'Steady flow of qualified test-drive and showroom enquiries via social and website.',
    'Expanded cultural visibility through Himalayan Moto Enduro & Creator Summit Nepal.',
    'A fast, conversion-ready official website turning online interest into showroom leads.',
    'A long-term creative partner operating in sync with your Pokhara and Kathmandu teams.',
  ],

  whyFunmedia: [
    'Funmedia operates at the intersection of cinema-grade visual storytelling, strategic digital marketing, and youth culture in Nepal. With permanent offices and production crews in both Lazimpat (Kathmandu) and Damside (Pokhara), we combine national brand perspective with rapid on-ground execution.',
    'Our team understands automotive visual language—how light moves across bodywork, how to communicate EV technology without overwhelming buyers, and how to turn short-form video into measurable showroom interest.',
    'By pairing our monthly creative retainer with complimentary website development and access to our owned motorsport and creator platforms, Funmedia delivers unmatched strategic value for ARCFOX Nepal.',
  ],

  closingParagraphs: [
    'We are excited by the opportunity to partner with ARCFOX Nepal during this defining chapter of electric mobility growth in Nepal. Our team is ready to kick off strategy, content production, and website architecture immediately upon confirmation.',
    'Let’s build a digital presence that makes ARCFOX Nepal impossible to ignore on every screen and every road.',
  ],

  signatureMotto: 'Creative Storytelling. Strategic Marketing. Measurable Growth.',
  signatureWebsite: 'https://www.funmedianp.com',
  signatureWebsiteDisplay: 'funmedianp.com',
} as const;
