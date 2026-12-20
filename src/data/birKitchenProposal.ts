export interface BirKitchenTitledItem {
  title: string;
  description: string;
}

export interface BirKitchenServiceRow {
  service: string;
  scope: string;
}

export interface BirKitchenDeliverableRow {
  deliverable: string;
  quantity: string;
}

export interface BirKitchenPhase {
  phase: string;
  title: string;
  items: string[];
}

export interface BirKitchenSetupPricingRow {
  service: string;
  pricing: string;
}

export interface BirKitchenMonthlyServiceRow {
  service: string;
  deliverables: string;
}

export const BIR_KITCHEN_PROPOSAL = {
  title: 'DIGITAL MARKETING, BRANDING & LAUNCH PROPOSAL',
  partnershipTitle: 'BIR KITCHEN POKHARA × FUNMEDIA',
  clientName: 'BIR Kitchen Pokhara',
  preparedBy: 'Funmedia',
  industry: 'Premium Indian Dining & Bar',
  location: 'Prithvi Chowk, Pokhara',
  platforms: 'Instagram, Facebook, TikTok, YouTube and Google',
  referenceId: 'FM-BIRKITCHEN-2026',
  subtitle:
    'An integrated branding, website development, local Google SEO, and social media launch roadmap designed to position BIR Kitchen as one of Pokhara’s signature premium Indian dining and bar destinations.',

  // 01. INTRODUCTION
  introduction: [
    'BIR Kitchen is an upcoming premium Indian dining and bar destination in Pokhara, offering authentic Indian flavours and soulful dining experiences.',
    'As a new restaurant, BIR Kitchen needs a strong brand identity, professional digital presence and strategic marketing to establish itself in the local hospitality market.',
    'Funmedia proposes an integrated solution covering branding, website development, Google SEO and social media marketing to build awareness, attract customers and establish BIR Kitchen as a recognizable dining destination.',
  ],

  // 02. MARKETING OBJECTIVES
  objectives: [
    {
      title: 'Brand Identity',
      description: 'Establish a distinctive and premium restaurant identity.',
    },
    {
      title: 'Brand Awareness',
      description: 'Generate awareness before and after opening.',
    },
    {
      title: 'Digital Presence',
      description: 'Build a professional website and Google visibility.',
    },
    {
      title: 'Customer Engagement',
      description: 'Build an active social media audience.',
    },
    {
      title: 'Customer Acquisition',
      description: 'Generate reservations, inquiries and restaurant visits.',
    },
    {
      title: 'Brand Growth',
      description: 'Establish long-term recognition in Pokhara.',
    },
  ] as BirKitchenTitledItem[],

  // 03. SUMMARY OF SERVICES
  summaryOfServicesIntro:
    'Funmedia will provide an integrated branding and digital marketing solution covering the following services:',
  summaryOfServices: [
    {
      service: 'Branding & Identity',
      scope: 'Logo, visual identity and brand guidelines',
    },
    {
      service: 'Website Development',
      scope: 'Professional, mobile-friendly restaurant website',
    },
    {
      service: 'Google SEO',
      scope: 'Local SEO and search visibility optimization',
    },
    {
      service: 'Google Business Profile',
      scope: 'Initial setup and optimization',
    },
    {
      service: 'Social Media Management',
      scope: 'Instagram and Facebook management',
    },
    {
      service: 'TikTok Marketing',
      scope: 'Short-form video content and distribution',
    },
    {
      service: 'Content Production',
      scope: '6 videos and 10 static/carousel posts monthly',
    },
    {
      service: 'Performance Reporting',
      scope: 'Monthly analytics and performance reports',
    },
  ] as BirKitchenServiceRow[],
  summaryOfServicesClosing:
    'This approach will establish BIR Kitchen’s brand foundation while maintaining consistent digital marketing and customer engagement.',

  // 04. BRANDING & IDENTITY DEVELOPMENT
  branding: {
    intro:
      'Develop a consistent visual identity reflecting BIR Kitchen’s premium positioning and Indian culinary heritage.',
    scopeOfWork: [
      'Brand positioning and creative direction.',
      'Logo development or refinement.',
      'Brand colours and typography.',
      'Brand guidelines.',
      'Menu design.',
      'Social media visual identity.',
      'Business cards and stationery.',
      'Promotional and basic packaging designs.',
    ],
    creativeDirection:
      'Black and gold, warm amber tones, elegant typography and premium hospitality-inspired visuals.',
    paletteSwatches: [
      { name: 'Obsidian Black', hex: '#0B0A09', role: 'Primary luxury canvas' },
      { name: 'Burnished Gold', hex: '#C89B3C', role: 'Signature metallic accent' },
      { name: 'Warm Amber', hex: '#A45D21', role: 'Spice & candlelight warmth' },
      { name: 'Parchment Cream', hex: '#F6F1E7', role: 'Editorial menu contrast' },
    ],
  },

  // 05. WEBSITE DESIGN & DEVELOPMENT
  website: {
    intro:
      'Develop a professional, mobile-friendly website that allows customers to explore the restaurant and make inquiries.',
    sections: [
      'Homepage and restaurant introduction.',
      'About Us.',
      'Food and beverage menu.',
      'Restaurant gallery.',
      'Contact information.',
      'Reservation inquiries.',
      'Location and Google Maps integration.',
    ],
    additionalFeatures: [
      'WhatsApp integration.',
      'Social media integration.',
      'Basic SEO optimization.',
      'Google Analytics and Search Console setup.',
      'Mobile responsiveness.',
    ],
  },

  // 06. GOOGLE SEO & LOCAL SEARCH
  googleSeo: {
    intro: 'Improve BIR Kitchen’s visibility on Google Search and Google Maps.',
    googleBusinessProfile: [
      'Initial profile setup and optimization.',
      'Restaurant description and business information.',
      'Menu, photos and contact details.',
      'Location and opening hours.',
    ],
    localKeywords: [
      'Indian restaurant in Pokhara',
      'Best Indian restaurant in Pokhara',
      'Premium restaurant in Pokhara',
      'Indian food in Pokhara',
      'Restaurant near Prithvi Chowk',
    ],
    websiteSeo: [
      'Keyword research.',
      'SEO-friendly page titles and descriptions.',
      'Website content and image optimization.',
      'Technical SEO checks.',
      'Search Console monitoring.',
      'Monthly performance reporting.',
    ],
  },

  // 07. SOCIAL MEDIA MARKETING
  socialMediaMarketing: {
    intro:
      'Funmedia will manage BIR Kitchen’s digital presence across Instagram and Facebook, with content distribution across TikTok and YouTube Shorts.',
    contentCategories: [
      {
        title: 'Food Showcase',
        description: 'Signature dishes, biryani, curries, kebabs and beverages.',
      },
      {
        title: 'Restaurant Experience',
        description: 'Interiors, ambience, bar and dining atmosphere.',
      },
      {
        title: 'Lifestyle',
        description: 'Date nights, group dining and social experiences.',
      },
      {
        title: 'Brand Storytelling',
        description: 'Restaurant concept, chefs and behind-the-scenes content.',
      },
      {
        title: 'Customer Engagement',
        description: 'Menu announcements, customer feedback and promotions.',
      },
    ] as BirKitchenTitledItem[],
  },

  // 08. VIDEO & TIKTOK MARKETING
  videoMarketing: {
    intro:
      'Create engaging short-form videos to showcase the restaurant and increase digital visibility.',
    categories: [
      'Cinematic food videos.',
      'Signature dish showcases.',
      'Food preparation and cooking.',
      'Restaurant walkthroughs.',
      'Chef and kitchen content.',
      'Dining and lifestyle experiences.',
      'Opening announcements.',
      'Trending food content.',
    ],
    tiktokNote:
      'TikTok will focus on entertaining, relatable and discovery-driven content rather than only promotional advertisements.',
  },

  // 09. STATIC & CAROUSEL CONTENT
  staticContent: {
    intro: 'Graphic content will maintain a consistent premium brand identity.',
    types: [
      'Signature dish highlights.',
      'Menu and promotional creatives.',
      'Food and restaurant photography.',
      'Opening announcements.',
      'Special offers.',
      'Restaurant information and location.',
      'Festive and seasonal designs.',
      'Menu introduction carousels.',
    ],
  },

  // 10. MONTHLY CONTENT DELIVERABLES
  monthlyDeliverables: {
    rows: [
      { deliverable: 'Reels / Short-form Videos', quantity: '6' },
      { deliverable: 'Static & Carousel Posts', quantity: '10' },
      { deliverable: 'Monthly Performance Report', quantity: '1' },
      { deliverable: 'Social Media Management', quantity: 'Full Management' },
      { deliverable: 'Content Strategy & Planning', quantity: 'Monthly' },
    ] as BirKitchenDeliverableRow[],
    totalHeadline: 'Total Monthly Feed Content: 16 Posts',
    videoAdaptationNote:
      'The six original videos will be adapted for Instagram Reels, TikTok and YouTube Shorts where suitable.',
    managementIncludes: [
      'Monthly content calendar.',
      'Content scheduling and publishing.',
      'Caption writing and hashtags.',
      'Page management.',
      'Brand communication.',
      'Performance monitoring.',
    ],
  },

  // 11. PRE-OPENING & GRAND OPENING MARKETING
  launchPhases: {
    intro: 'Funmedia will structure the initial marketing around four phases:',
    phases: [
      {
        phase: 'Phase 1',
        title: 'Brand Introduction',
        items: [
          'Introduce the restaurant and its identity.',
          'Showcase interiors and concept.',
          'Build initial social media presence.',
        ],
      },
      {
        phase: 'Phase 2',
        title: 'Pre-Opening',
        items: [
          'Introduce signature dishes and menu.',
          'Publish food and ambience videos.',
          'Generate local awareness.',
        ],
      },
      {
        phase: 'Phase 3',
        title: 'Grand Opening',
        items: [
          'Opening announcements.',
          'Restaurant and food showcases.',
          'Dining experience content.',
        ],
      },
      {
        phase: 'Phase 4',
        title: 'Ongoing Marketing',
        items: [
          'Regular content production.',
          'Menu highlights and promotions.',
          'Customer feedback and seasonal communication.',
        ],
      },
    ] as BirKitchenPhase[],
  },

  // 12. REPORTING & PERFORMANCE
  reporting: {
    intro: 'Monthly reporting will cover:',
    socialMedia: [
      'Reach and impressions.',
      'Video views and engagement.',
      'Follower growth.',
      'Profile visits and content performance.',
    ],
    googleSeo: [
      'Search visibility.',
      'Website traffic.',
      'Keyword ranking progress.',
      'Google Business Profile performance.',
      'Website clicks and direction requests.',
    ],
  },

  // 13. EXPECTED OUTCOMES
  expectedOutcomesIntro: 'The proposed strategy aims to:',
  expectedOutcomes: [
    'Establish a premium restaurant brand identity.',
    'Build a professional website and digital presence.',
    'Improve Google Search and Maps visibility.',
    'Generate pre-opening and post-opening awareness.',
    'Increase social media engagement.',
    'Attract potential customers and support reservations.',
    'Build long-term brand recognition in Pokhara.',
  ],

  // 14. INVESTMENT & PRICING
  investment: {
    headlineMetric: 'NPR 1,00,000 / Month (No VAT)',
    setupTitle: 'A. One-Time Setup Services',
    setupRows: [
      { service: 'Branding & Identity Development', pricing: 'Quoted Separately' },
      { service: 'Website Design & Development', pricing: 'Quoted Separately' },
      {
        service: 'Initial Google Business Profile Setup',
        pricing: 'Included with SEO onboarding',
      },
    ] as BirKitchenSetupPricingRow[],
    monthlyTitle: 'B. Monthly Marketing Services',
    monthlyRows: [
      { service: 'Social Media Management', deliverables: 'Full Management' },
      { service: 'Short-form Video Production', deliverables: '6 Videos' },
      { service: 'Static & Carousel Content', deliverables: '10 Posts' },
      { service: 'Content Strategy & Planning', deliverables: 'Monthly' },
      { service: 'Google SEO & Local SEO', deliverables: 'Monthly Management' },
      { service: 'Performance Reporting', deliverables: 'Monthly' },
    ] as BirKitchenMonthlyServiceRow[],
    socialMediaFeeLabel: 'Social Media Management Fee',
    socialMediaFeeValue: 'NPR 1,00,000/month',
    commercialNotes: [
      { label: 'Google SEO Management', value: 'Quoted separately.' },
      { label: 'Website Maintenance', value: 'Quoted separately, if required.' },
      { label: 'VAT', value: 'No VAT applicable.' },
    ],
    additionalExpensesTitle: 'Additional Expenses',
    additionalExpensesIntro: 'The following are not included in the monthly package:',
    additionalExpenses: [
      'Paid advertising management and media spend.',
      'Influencer collaborations.',
      'Domain and website hosting.',
      'Premium plugins and third-party subscriptions.',
      'Additional production and campaign expenses.',
    ],
  },

  // 15. NEXT STEPS
  nextStepsIntro: 'Following approval, Funmedia will:',
  nextSteps: [
    'Finalize branding and creative direction.',
    'Begin website planning and development.',
    'Set up Google Business Profile.',
    'Develop the SEO strategy.',
    'Establish social media content direction.',
    'Begin pre-opening content production.',
    'Launch ongoing digital marketing activities.',
  ],

  signature: {
    agency: 'FUNMEDIA',
    motto: 'Creative Marketing. Digital Growth. Brand Building.',
    website: 'https://funmedianp.com/',
    websiteDisplay: 'funmedianp.com',
    closingNote:
      'We look forward to partnering with BIR Kitchen to build a strong brand, establish its digital presence and make it one of Pokhara’s recognizable premium dining destinations.',
    billingDisclaimer:
      'One-time setup services and ongoing monthly services will be billed according to their respective commercial quotations.',
  },
} as const;
