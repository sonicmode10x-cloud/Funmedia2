export interface ZupeeZone {
  code: string;
  title: string;
  items: string[];
}

export interface ZupeePrizeRow {
  prize: string;
  amount: string;
  isTotal?: boolean;
}

export interface ZupeeBudgetLineItem {
  particulars: string;
  cost: string;
}

export interface ZupeeBudgetCategory {
  code: string;
  title: string;
  subtotal: string;
  sharePercent: number;
  items: ZupeeBudgetLineItem[];
}

export interface ZupeeSummaryRow {
  code: string;
  category: string;
  amount: string;
  sharePercent: number;
}

export const ZUPEE_PROPOSAL = {
  brandName: 'ZUPEE',
  clientName: 'Zupee',
  title: 'Nationwide Carnival Activation Proposal',
  partnershipTitle: 'ZUPEE × FUN MEDIA',
  preparedBy: 'Fun Media',
  industry: 'Gaming & Consumer App Activation',
  campaignDuration: '6–10 Days',
  campaignLocation: 'Selected Carnivals Across Nepal',
  currency: 'NPR',
  referenceId: 'FM-ZUPEE-2026',
  grandTotalHeadline: 'NPR 10,43,000 (incl. NPR 95,000 Prize Pool)',
  grandTotalAmount: 'NPR 10,43,000',
  prizePoolAmount: 'NPR 95,000',
  subtitle:
    'An interactive on-ground carnival activation booth positioned near carnival ticketing and visitor entry areas across Nepal—combining assisted QR app registration, live engagement, and a NPR 95,000 lucky draw.',

  // 1. CAMPAIGN OVERVIEW
  overview: [
    'Fun Media proposes an interactive Zupee activation booth at selected carnivals across Nepal to increase brand awareness, encourage app registrations, and create direct engagement with carnival visitors.',
    'The booth will be positioned near carnival ticketing and visitor entry areas to attract footfall and convert visitors through an engaging on-ground experience and lucky draw incentives.',
  ],

  // 2. CAMPAIGN OBJECTIVES
  objectives: [
    'Increase Zupee brand awareness.',
    'Generate new app registrations.',
    'Encourage visitor engagement with the Zupee platform.',
    'Create an interactive brand experience.',
    'Generate measurable user acquisition data.',
    'Strengthen brand visibility through on-ground branding and digital content.',
  ],

  // 3. ACTIVATION CONCEPT
  activationConceptIntro:
    'The Zupee activation booth is organized into three focused zones:',
  zones: [
    {
      code: 'A',
      title: 'Registration Zone',
      items: [
        'Dedicated counter.',
        'Staff assistance.',
        'QR code access.',
        'Registration guidance.',
      ],
    },
    {
      code: 'B',
      title: 'Engagement Zone',
      items: [
        'Interactive activities.',
        'Brand communication.',
        'Product awareness.',
        'Participation tracking.',
      ],
    },
    {
      code: 'C',
      title: 'Lucky Draw Zone',
      items: [
        'Prize promotion.',
        'Eligible visitor participation.',
        'Winner announcement.',
        'Prize distribution documentation.',
      ],
    },
  ] as ZupeeZone[],

  // 4. CAMPAIGN EXECUTION
  executionIntro: 'Fun Media will manage the complete activation process, including:',
  executionItems: [
    'Venue coordination and stall arrangements.',
    'Booth fabrication and branding installation.',
    'Recruitment, deployment, and training of activation staff.',
    'Internet, utilities, and equipment arrangements.',
    'Registration and visitor engagement operations.',
    'Lucky draw coordination and prize distribution.',
    'Photography, video documentation, and social media materials.',
    'Logistics, on-ground coordination, and final reporting.',
  ],

  // 5. LUCKY DRAW PRIZES
  prizes: [
    { prize: '1st Prize', amount: 'NPR 50,000' },
    { prize: '2nd Prize', amount: 'NPR 30,000' },
    { prize: '3rd Prize', amount: 'NPR 15,000' },
    { prize: 'Total Prize Pool', amount: 'NPR 95,000', isTotal: true },
  ] as ZupeePrizeRow[],
  prizesNote: 'Gift packaging and distribution: NPR 5,500.',

  // 6. DETAILED CAMPAIGN BUDGET
  budgetCategories: [
    {
      code: 'A',
      title: 'Venue and Stall Operations',
      subtotal: 'NPR 1,20,000',
      sharePercent: 11.5,
      items: [
        { particulars: 'Stall Charge', cost: 'NPR 71,500' },
        { particulars: 'Stall Duration / Management', cost: 'NPR 38,500' },
        { particulars: 'Event Permissions / Local Coordination', cost: 'NPR 10,000' },
      ],
    },
    {
      code: 'B',
      title: 'Manpower and Staff Operations',
      subtotal: 'NPR 3,59,000',
      sharePercent: 34.4,
      items: [
        { particulars: 'Front Table Staff', cost: 'NPR 50,000' },
        { particulars: 'Stall Host', cost: 'NPR 71,500' },
        { particulars: 'Staff Training', cost: 'NPR 1,71,500' },
        { particulars: 'Staff Uniforms / T-shirts', cost: 'NPR 21,500' },
        { particulars: 'Staff ID Cards and Lanyards', cost: 'NPR 4,500' },
        { particulars: 'Staff Transportation', cost: 'NPR 28,500' },
        { particulars: 'Additional Meals / Refreshments', cost: 'NPR 11,500' },
      ],
    },
    {
      code: 'C',
      title: 'Food, Internet and Utilities',
      subtotal: 'NPR 82,000',
      sharePercent: 7.9,
      items: [
        { particulars: 'Internet (Net) Charge', cost: 'NPR 36,000' },
        { particulars: 'Food and Drinking Water', cost: 'NPR 33,000' },
        { particulars: 'Lighting and Electrical Setup', cost: 'NPR 13,000' },
      ],
    },
    {
      code: 'D',
      title: 'Booth Setup and Branding',
      subtotal: 'NPR 1,33,000',
      sharePercent: 12.8,
      items: [
        { particulars: 'Booth Fabrication / Counter', cost: 'NPR 64,500' },
        { particulars: 'Backdrop Branding and Printing', cost: 'NPR 33,000' },
        { particulars: 'Roll-up Banners / Standees', cost: 'NPR 17,000' },
        { particulars: 'Table Branding and Coverings', cost: 'NPR 8,500' },
        { particulars: 'Signage and Direction Boards', cost: 'NPR 10,000' },
      ],
    },
    {
      code: 'E',
      title: 'Technology and Equipment',
      subtotal: 'NPR 26,000',
      sharePercent: 2.5,
      items: [
        { particulars: 'Tablet / Mobile Device Rental', cost: 'NPR 21,500' },
        { particulars: 'QR Code Stands and Printing', cost: 'NPR 4,500' },
      ],
    },
    {
      code: 'F',
      title: 'Lucky Draw and Prize Distribution',
      subtotal: 'NPR 1,00,500',
      sharePercent: 9.6,
      items: [
        { particulars: '1st Prize', cost: 'NPR 50,000' },
        { particulars: '2nd Prize', cost: 'NPR 30,000' },
        { particulars: '3rd Prize', cost: 'NPR 15,000' },
        { particulars: 'Gift Packaging and Distribution', cost: 'NPR 5,500' },
      ],
    },
    {
      code: 'G',
      title: 'Marketing and Documentation',
      subtotal: 'NPR 1,85,000',
      sharePercent: 17.7,
      items: [
        { particulars: 'Event Photography', cost: 'NPR 57,500' },
        { particulars: 'Video Documentation / Reels', cost: 'NPR 92,500' },
        { particulars: 'Social Media Promotional Materials', cost: 'NPR 35,000' },
      ],
    },
    {
      code: 'H',
      title: 'Logistics and Miscellaneous',
      subtotal: 'NPR 37,500',
      sharePercent: 3.6,
      items: [
        { particulars: 'Local Transportation and Loading', cost: 'NPR 14,500' },
        { particulars: 'Storage and Transportation of Materials', cost: 'NPR 11,500' },
        { particulars: 'Emergency / Miscellaneous Expenses', cost: 'NPR 11,500' },
      ],
    },
  ] as ZupeeBudgetCategory[],

  // 7. BUDGET SUMMARY
  budgetSummary: [
    { code: 'A', category: 'Venue and Stall Operations', amount: 'NPR 1,20,000', sharePercent: 11.5 },
    { code: 'B', category: 'Manpower and Staff Operations', amount: 'NPR 3,59,000', sharePercent: 34.4 },
    { code: 'C', category: 'Food, Internet and Utilities', amount: 'NPR 82,000', sharePercent: 7.9 },
    { code: 'D', category: 'Booth Setup and Branding', amount: 'NPR 1,33,000', sharePercent: 12.8 },
    { code: 'E', category: 'Technology and Equipment', amount: 'NPR 26,000', sharePercent: 2.5 },
    { code: 'F', category: 'Lucky Draw and Prize Distribution', amount: 'NPR 1,00,500', sharePercent: 9.6 },
    { code: 'G', category: 'Marketing and Documentation', amount: 'NPR 1,85,000', sharePercent: 17.7 },
    { code: 'H', category: 'Logistics and Miscellaneous', amount: 'NPR 37,500', sharePercent: 3.6 },
  ] as ZupeeSummaryRow[],
  budgetSummaryHeadline: 'Total Proposed Campaign Budget: NPR 10,43,000',
  budgetSummaryNote:
    'Includes the NPR 95,000 lucky draw prize pool and NPR 5,500 for gift packaging and distribution.',

  // 8. REPORTING AND PERFORMANCE MEASUREMENT
  reportingIntro: 'Fun Media will provide campaign performance reporting covering:',
  reportingItems: [
    'Total visitors engaged.',
    'Total registrations generated.',
    'Verified registrations, subject to agreed criteria and available data.',
    'Visitor engagement and participation.',
    'Lucky draw participation and prize distribution.',
    'Photography, video documentation, campaign highlights, and final execution report.',
  ],
  reportingClosingNote:
    'The campaign will focus on measurable user acquisition and cost per verified registration wherever the required tracking data is available.',

  // 9. EXPECTED OUTCOME
  expectedOutcome: [
    'The activation will give Zupee direct access to carnival audiences, improve brand visibility, encourage app adoption, and build stronger connections with potential users across Nepal.',
    'Fun Media will manage planning, setup, execution, documentation, and final reporting.',
  ],

  signature: {
    agency: 'FUN MEDIA',
    campaignLabel: 'Zupee Nationwide Carnival Activation',
    motto: 'Creative Marketing. Digital Growth. Brand Building.',
    website: 'https://www.funmedianp.com/',
    websiteDisplay: 'funmedianp.com',
  },
} as const;
