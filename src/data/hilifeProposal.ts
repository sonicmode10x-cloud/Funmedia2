export interface HilifeTitledItem {
  title: string;
  description: string;
}

export interface HilifeContentCategory {
  code: string;
  title: string;
  bullets: string[];
}

export interface HilifeDeliverableRow {
  deliverable: string;
  quantity: string;
}

export interface HilifePricingRow {
  description: string;
  amount: string;
  isTotal?: boolean;
}

export const HILIFE_PROPOSAL = {
  title: 'DIGITAL MARKETING PROPOSAL',
  partnershipTitle: 'HILIFE FOODS × FUNMEDIA',
  clientName: 'Hilife Foods',
  brandLegalName: 'Hilife Agro and Foods Industries Ltd.',
  industry: 'FMCG | Food & Beverage',
  platforms: 'Facebook, Instagram, TikTok and YouTube',
  preparedBy: 'Funmedia',
  referenceId: 'FM-HILIFE-2026',
  subtitle:
    'A comprehensive digital marketing, creative content production, and social media growth strategy to strengthen Hilife Foods’ position as a relatable household FMCG brand across Nepal.',

  introduction: [
    'Hilife Foods has an extensive portfolio of food products catering to different consumer needs and lifestyles. With products ranging from oats, muesli, cornflakes and chiura to rice, pulses, peanut butter, honey, seeds and other everyday food essentials, Hilife has significant potential to strengthen its position in Nepal’s FMCG market.',
    'Funmedia proposes a comprehensive digital marketing strategy focused on increasing brand awareness, strengthening consumer engagement, showcasing the product portfolio and building a stronger digital brand identity.',
    'Our approach combines creative content production, strategic communication and consistent social media management to establish Hilife as a recognizable and relatable household brand.',
  ],

  objectivesIntro: 'The primary objectives of this partnership are:',
  objectives: [
    {
      title: 'Brand Awareness',
      description: 'Increase Hilife’s visibility and recognition across digital platforms.',
    },
    {
      title: 'Product Awareness',
      description:
        'Showcase the complete product portfolio and communicate individual product features.',
    },
    {
      title: 'Consumer Engagement',
      description:
        'Build an active online community through relatable and interactive content.',
    },
    {
      title: 'Brand Trust',
      description:
        'Strengthen consumer confidence through product education and brand storytelling.',
    },
    {
      title: 'Sales Support',
      description:
        'Encourage product trials, purchase consideration and repeat purchases.',
    },
    {
      title: 'Market Expansion',
      description:
        'Reach different consumer demographics and strengthen digital visibility across Nepal.',
    },
  ] as HilifeTitledItem[],

  targetAudienceIntro:
    'The marketing strategy will focus on the following consumer segments:',
  targetAudience: [
    {
      title: 'Families & Parents',
      description: 'Everyday household food products and family nutrition.',
    },
    {
      title: 'Young Professionals',
      description: 'Convenient breakfast options and quick meals.',
    },
    {
      title: 'Students & Young Adults',
      description: 'Affordable and convenient food choices.',
    },
    {
      title: 'Fitness Enthusiasts',
      description: 'Oats, seeds, peanut butter and nutritious snacks.',
    },
    {
      title: 'Home Cooks',
      description: 'Cooking inspiration, recipes and food ingredients.',
    },
    {
      title: 'Children & Teenagers',
      description: 'Breakfast options and snacks.',
    },
  ] as HilifeTitledItem[],

  contentStrategyIntro:
    'Funmedia will develop a structured content strategy consisting of five major categories.',
  contentCategories: [
    {
      code: 'A',
      title: 'Product Showcase',
      bullets: [
        'Individual product features and highlights.',
        'Product variants and specifications.',
        'Product benefits and usage.',
        'New product announcements.',
        'Product range highlights.',
      ],
    },
    {
      code: 'B',
      title: 'Recipe & Food Content',
      bullets: [
        'Quick breakfast recipes.',
        'Healthy snack ideas.',
        'Traditional Nepali recipes.',
        'Creative ways to use Hilife products.',
        'Easy everyday cooking ideas.',
      ],
    },
    {
      code: 'C',
      title: 'Lifestyle & Storytelling',
      bullets: [
        'Family breakfast moments.',
        'Morning routines.',
        'Everyday kitchen stories.',
        'Food and family connections.',
        'Healthy lifestyle inspiration.',
      ],
    },
    {
      code: 'D',
      title: 'Health & Nutrition Education',
      bullets: [
        'Nutritional information.',
        'Ingredient education.',
        'Healthy eating tips.',
        'Fitness-oriented food ideas.',
        'Expert-led informational content.',
      ],
    },
    {
      code: 'E',
      title: 'Brand Communication & Engagement',
      bullets: [
        'Company milestones and achievements.',
        'Product launches and announcements.',
        'Seasonal and festive communication.',
        'Interactive social media activities.',
        'Brand awareness content.',
      ],
    },
  ] as HilifeContentCategory[],

  videoStrategy: {
    intro:
      'Video content will focus on Instagram Reels, TikTok and YouTube Shorts, prioritizing engaging, informative and visually appealing short-form videos.',
    categoriesLabel: 'Proposed video categories:',
    categories: [
      {
        title: 'Recipe Videos',
        description: 'Quick and visually engaging food preparation.',
      },
      {
        title: 'Product Videos',
        description: 'Cinematic product-focused videos.',
      },
      {
        title: 'Food Hacks',
        description: 'Creative ways to use Hilife products.',
      },
      {
        title: 'Lifestyle Videos',
        description: 'Relatable everyday food moments.',
      },
      {
        title: 'Educational Videos',
        description: 'Nutrition and ingredient information.',
      },
      {
        title: 'Entertainment',
        description: 'Food challenges and trending concepts.',
      },
      {
        title: 'Brand Storytelling',
        description: 'Behind-the-scenes and brand-focused videos.',
      },
    ] as HilifeTitledItem[],
    creativeDirectionTitle: 'Creative Direction',
    creativeDirection: [
      'Every video is crafted with crisp food cinematography, vibrant natural lighting, strong 2-second visual hooks, and clean mobile-first pacing designed to maximize watch time, saves, and shares across Nepal.',
      'Production adapts seamlessly across breakfast staples, fitness essentials, and everyday Nepali kitchen favorites so Hilife looks both appetizing and unmistakably recognizable in every feed.',
    ],
  },

  staticStrategy: {
    intro:
      'Static graphics and swipeable carousels maintain a disciplined, recognizable feed presence while educating shoppers on Hilife’s diverse product lineup.',
    typesLabel: 'Core static & carousel content formats:',
    contentTypes: [
      'Individual product hero visuals & key benefit highlights',
      'Multi-slide recipe step-by-step carousels',
      'Nutritional comparison & ingredient breakdown cards',
      'Breakfast, snack & meal-prep pairing guides',
      'Festive, seasonal & Nepali cultural celebration graphics',
      'Interactive polls, quizzes & community conversation prompts',
      'Product range & pack-size awareness visuals',
      'Brand trust, quality assurance & milestone announcements',
    ],
    closingNote:
      'All static posts and carousels follow a cohesive Hilife visual language—balancing appetizing food photography with clean typography and instant mobile readability.',
  },

  deliverables: {
    rows: [
      { deliverable: 'Short-Form Video Reels (IG Reels / TikTok / YT Shorts)', quantity: '6 Videos / Month' },
      { deliverable: 'Custom Static Graphics & Product Showcase Posts', quantity: '14 Posts / Month' },
      { deliverable: 'Multi-Slide Educational & Recipe Carousels', quantity: '6 Carousels / Month' },
      { deliverable: 'Interactive Stories, Polls & Engagement Updates', quantity: 'Ongoing Weekly' },
      { deliverable: 'Monthly Strategy Calendar & Performance Reporting', quantity: 'Included' },
    ] as HilifeDeliverableRow[],
    totalHeadline: 'Total Monthly Feed Content: 26 Posts',
    videoProductionTitle: 'Video Production Scope',
    videoProduction: [
      'Concept development, hooks & monthly video scripting',
      'Professional food, recipe & lifestyle filming in-house',
      'Dynamic editing, sound design, music & color grading',
      'Vertical 9:16 exports optimized for Reels, TikTok & Shorts',
    ],
    staticProductionTitle: 'Static & Carousel Production Scope',
    staticProduction: [
      'Custom art direction & branded graphic design layouts',
      'Product photography integration & appetizing food styling',
      'Engaging English & Nepali caption copywriting + hashtags',
      'Consistent feed grid cohesion across Facebook & Instagram',
    ],
    closingNote:
      'A complete monthly content calendar will be submitted ahead of schedule for review and approval by the Hilife Foods marketing team before publishing.',
  },

  socialMediaManagement: {
    intro:
      'Funmedia provides end-to-end daily management across Hilife’s digital channels so your brand stays active, responsive, and consistent every week.',
    items: [
      'Cross-platform scheduling on Facebook, Instagram, TikTok & YouTube',
      'Optimized posting times tailored to Nepali consumer browsing habits',
      'Active comment moderation & timely audience interaction',
      'Inbox enquiry monitoring & routing for trade or consumer questions',
      'Trend monitoring & agile topical content opportunities',
      'Profile bio, highlight covers & playlist organization',
      'Consistent brand voice & quality control on every publish',
    ],
    objectiveNote:
      'Objective: Build a warm, responsive, and trusted household food brand community that keeps Hilife top-of-mind during everyday grocery decisions.',
  },

  reporting: {
    intro:
      'Transparent monthly performance reports track creative effectiveness and audience growth across all managed platforms.',
    kpisLabel: 'Core monthly KPIs tracked:',
    kpis: [
      'Total Reach & Brand Impressions across platforms',
      'Video Views, Watch Time & Short-Form Retention',
      'Engagement Rate (Likes, Comments, Shares & Saves)',
      'Follower & Subscriber Growth by channel',
      'Top-Performing Product & Content Pillars',
      'Audience Demographics & City-Level Insights',
      'Actionable Recommendations for Next Month’s Calendar',
    ],
    closingNote:
      'Insights from each monthly review directly refine next month’s recipes, product focus, and creative hooks for compounding growth.',
  },

  expectedOutcomes: [
    'Higher brand recall and everyday household visibility across Nepal.',
    'Stronger awareness across Hilife’s full multi-category food portfolio.',
    'Increased short-form video reach and organic discovery on Reels, TikTok & Shorts.',
    'More active consumer engagement through relatable recipes and kitchen storytelling.',
    'Elevated brand trust through clear health, nutrition, and ingredient education.',
    'Consistent, modern visual identity that stands out across Nepal’s FMCG landscape.',
    'Stronger digital demand supporting retail shelf pull and repeat purchases.',
  ],

  whyFunmedia: {
    intro: [
      'Funmedia is a full-service creative and digital marketing agency with dedicated studios and production teams in Kathmandu and Pokhara. We specialize in transforming consumer brands into culturally relevant, visually unmistakable names across Nepal.',
      'By uniting brand strategy, in-house food and lifestyle cinematography, graphic design, and disciplined social media management under one roof, we eliminate fragmented execution and keep Hilife’s digital presence consistently sharp.',
    ],
    bringsLabel: 'What Funmedia brings to Hilife Foods:',
    brings: [
      'In-house cinema-grade video & photography production',
      'Deep understanding of Nepali food culture & consumer habits',
      'Structured monthly calendars & reliable on-time delivery',
      'Platform-native Reels, TikTok & YouTube Shorts expertise',
      'Dedicated creative direction & cohesive FMCG brand design',
      'Transparent KPI reporting focused on measurable brand growth',
    ],
    closing:
      'We approach this partnership as an extension of Hilife’s internal brand team—committed to building lasting digital equity across every Nepali kitchen.',
  },

  investment: {
    totalHeadline: 'NPR 1,29,950 / Month (incl. 13% VAT)',
    tableRows: [
      {
        description: 'Monthly Digital Marketing & Content Retainer (26 Feed Posts: 6 Videos + 20 Static/Carousel)',
        amount: 'NPR 1,15,000',
      },
      {
        description: 'VAT @ 13%',
        amount: 'NPR 14,950',
      },
      {
        description: 'Total Monthly Investment',
        amount: 'NPR 1,29,950',
        isTotal: true,
      },
    ] as HilifePricingRow[],
    packageIncludesTitle: 'Retainer Package Includes',
    packageIncludes: [
      'Monthly digital & content strategy planning',
      '6 professionally produced & edited short-form videos',
      '20 custom static graphics & educational/recipe carousels',
      'Full social media management (FB, IG, TikTok & YouTube)',
      'Caption copywriting, hashtag strategy & scheduling',
      'Community management & audience engagement support',
      'Comprehensive monthly analytics & KPI performance report',
    ],
    additionalServicesTitle: 'Optional & Additional Services',
    additionalServices: [
      'Paid Social Media Advertising (Meta Ads, TikTok & YouTube boosting/campaigns) can be activated alongside this retainer with ad spend budgeted transparently at actuals.',
      'Influencer & creator collaborations, large-scale TVCs, or outstation factory shoots can be scoped separately as needed with prior approval.',
    ],
  },

  nextSteps: [
    'Review & confirm proposal scope and commercial terms.',
    'Kick-off onboarding meeting & complete Hilife product portfolio briefing.',
    'Receive product samples and finalize Month 1 content strategy & editorial calendar.',
    'Execute Month 1 video, recipe & product production shoots.',
    'Launch live publishing across Facebook, Instagram, TikTok & YouTube with monthly KPI reviews.',
  ],

  signature: {
    agency: 'FUNMEDIA',
    motto: 'Creative Marketing. Digital Growth. Brand Building.',
    website: 'https://www.funmedianp.com/',
    websiteDisplay: 'funmedianp.com',
    closingNote:
      'Thank you for considering Funmedia as your digital growth partner. We look forward to building Hilife Foods into one of Nepal’s most loved and engaging digital FMCG brands.',
  },
} as const;
