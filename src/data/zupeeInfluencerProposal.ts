export interface ZupeeInfluencerPlatformRow {
  platform: string;
  deliverables: string;
  notes: string;
}

export interface ZupeeInfluencerTier {
  category: string;
  followerRange: string;
  quantity: number;
  feePerInfluencer: string;
  total: string;
  sharePercent: number;
}

export interface ZupeeInfluencerKpi {
  indicator: string;
  target: string;
}

export interface ZupeeInfluencerFeeRow {
  description: string;
  amount: string;
  isTotal?: boolean;
}

export interface ZupeeInfluencerMilestone {
  instalment: string;
  milestone: string;
  percentage: string;
  amount: string;
}

export interface ZupeeInfluencerGovernanceItem {
  title: string;
  points: string[];
}

export const ZUPEE_INFLUENCER_PROPOSAL = {
  brandName: 'ZUPEE NEPAL',
  clientCompany: 'SKY DREAM EVENT',
  clientRegistrationNo: 'PG0482552-A',
  clientAddress: '74 Gat Lebuh Presgrave, 10300 Georgetown, Pulau Pinang, Malaysia',
  clientContacts: [
    { name: 'Pek Min Han', role: 'Event Director (Authorised Signatory)', phone: '+60 1111872771' },
    { name: 'Joseph Ng', role: 'Marketing Director (Authorised Witness)', phone: '+60 1699097374' },
  ],
  preparedBy: 'Funmedia',
  agencyRepresentative: 'Samir Gurung, Director',
  agencyAddress: 'Damside, Pokhara, Nepal',
  title: 'Influencer Marketing & Digital Campaign Proposal',
  partnershipTitle: 'ZUPEE NEPAL (SKY DREAM EVENT) × FUNMEDIA',
  industry: 'Sports, Fitness & Lifestyle Brand Awareness',
  platforms: 'Instagram Reels, Facebook Reels & TikTok',
  campaignCommitment: 'Single Campaign Cycle (No 6-Month Lock-In)',
  currency: 'NPR',
  referenceId: 'FM-ZUPEE-INF-2026',
  totalInvestmentAmount: 'NPR 430,000',
  totalInvestmentHeadline: 'NPR 430,000 / Campaign (30 Creators · 90 Placements)',
  subtitle:
    'A structured 30-creator influencer marketing campaign for Zupee Nepal focused on lawful sports, fitness, and lifestyle brand awareness—delivering 30 original short-form videos and 90 cross-platform placements across Instagram, Facebook, and TikTok.',

  // 01. EXECUTIVE OVERVIEW
  overview: [
    'Funmedia proposes a managed influencer marketing and digital awareness campaign for the approved Zupee Nepal brand on behalf of Sky Dream Event. The campaign focuses exclusively on approved sports, fitness, lifestyle, and related brand-awareness storytelling across Instagram, Facebook, and TikTok.',
    'Designed around 30 vetted Nepali creators spanning Nano to Mid-tier segments, the program delivers 30 original short-form videos distributed across 90 platform placements—combining curated creator selection, creative direction, quality control, and transparent creator-level performance reporting.',
    'The engagement covers one complete campaign cycle with no mandatory six-month lock-in. Any extension, renewal, or subsequent campaign wave is mutually agreed in writing based on campaign performance.',
  ],

  // 02. CAMPAIGN OBJECTIVES & PLANNING TARGETS
  objectives: [
    'Build strong Zupee Nepal brand recognition across Nepal’s sports, fitness, and youth lifestyle communities.',
    'Deploy a balanced 30-creator mix (Nano, Micro, Upper Micro, and Mid-tier) to combine niche trust with broad reach.',
    'Deliver 90 consistent cross-platform video placements across Instagram Reels, Facebook Reels, and TikTok.',
    'Maintain strict brand safety, creative consistency, and full compliance with Nepalese law and platform policies.',
    'Provide consolidated, creator-level performance reporting to guide future scaling decisions.',
  ],
  planningTargets: [
    { indicator: 'Original Short-Form Videos', target: '30' },
    { indicator: 'Total Platform Placements', target: '90' },
    { indicator: 'Gross Impressions Target', target: '450,000' },
    { indicator: 'Initial Unique Audience Objective', target: '150,000–200,000' },
  ] as ZupeeInfluencerKpi[],
  targetsDisclaimer:
    'Impression and unique-reach figures represent campaign planning objectives rather than guaranteed outcomes. Actual performance varies with platform algorithms, creator audience behavior, audience overlap, and geographic distribution.',

  // 03. SCOPE OF SERVICES
  scopePillars: [
    {
      code: 'A',
      title: 'Influencer Sourcing & Coordination',
      items: [
        'Identify and shortlist 30 suitable Nepali creators aligned with sports, fitness, and lifestyle themes.',
        'Evaluate creators on audience demographics, engagement quality, and content craft.',
        'Negotiate creator compensation within the approved tier budget.',
        'Submit the full proposed influencer shortlist for Client sign-off before onboarding.',
        'Coordinate creator participation, communication, and publishing timelines.',
      ],
    },
    {
      code: 'B',
      title: 'Content Production & Distribution',
      items: [
        'Each approved creator produces 1 original short-form video tailored to the approved creative brief.',
        'Cross-platform publishing across Instagram Reels (30), Facebook Reels (30), and TikTok Videos (30).',
        'Total output of 30 influencer collaborations, 30 original videos, and 90 platform placements.',
        'Cross-posting subject to each creator maintaining active, suitable accounts on each respective platform.',
      ],
    },
    {
      code: 'C',
      title: 'End-to-End Campaign Management',
      items: [
        'Campaign strategy, rollout sequencing, and publishing calendar planning.',
        'Creative direction, messaging guardrails, and individual creator briefs.',
        'Pre-publication content review, quality control, and revision coordination.',
        'Deliverable verification, live tracking, and active campaign supervision.',
      ],
    },
    {
      code: 'D',
      title: 'Consolidated Performance Reporting',
      items: [
        'Complete archive of published content links and verification status.',
        'Video views, gross impressions, and available audience reach metrics.',
        'Engagement performance and creator-level comparative breakdown.',
        'Actionable recommendations for subsequent campaign waves.',
      ],
    },
  ],

  // 04. PLATFORM DELIVERABLES MATRIX
  platformDeliverables: [
    {
      platform: 'Instagram Reels',
      deliverables: '30',
      notes: 'Vertical short-form creator Reels with approved brand messaging',
    },
    {
      platform: 'Facebook Reels',
      deliverables: '30',
      notes: 'Broad Nepal demographic reach across creator Facebook pages',
    },
    {
      platform: 'TikTok Videos',
      deliverables: '30',
      notes: 'High-discovery youth & lifestyle short-form video distribution',
    },
  ] as ZupeeInfluencerPlatformRow[],
  platformSummaryHeadline: 'Total Platform Placements: 90 (30 Original Videos × 3 Platforms)',
  platformNote:
    'Publishing across all three platforms is subject to each creator having an active and suitable account on the respective platform.',

  // 05. INFLUENCER TIER STRUCTURE & COMPENSATION ALLOCATION
  influencerTiers: [
    {
      category: 'Nano',
      followerRange: '2K–10K',
      quantity: 8,
      feePerInfluencer: 'NPR 5,000',
      total: 'NPR 40,000',
      sharePercent: 14.3,
    },
    {
      category: 'Micro',
      followerRange: '10K–30K',
      quantity: 12,
      feePerInfluencer: 'NPR 8,000',
      total: 'NPR 96,000',
      sharePercent: 34.3,
    },
    {
      category: 'Upper Micro',
      followerRange: '30K–75K',
      quantity: 7,
      feePerInfluencer: 'NPR 12,000',
      total: 'NPR 84,000',
      sharePercent: 30.0,
    },
    {
      category: 'Mid-tier',
      followerRange: '75K–150K',
      quantity: 3,
      feePerInfluencer: 'NPR 20,000',
      total: 'NPR 60,000',
      sharePercent: 21.4,
    },
  ] as ZupeeInfluencerTier[],
  influencerTotals: {
    quantity: 30,
    amount: 'NPR 280,000',
  },
  influencerTerms: [
    'Amounts represent the proposed creator compensation allocation across all 30 collaborations.',
    'Final creator roster and individual creator rates remain subject to negotiation and Client approval.',
    'If a shortlisted creator becomes unavailable, Funmedia will propose a comparable replacement in the same audience tier and value bracket for Client approval.',
    'Any material increase in creator fees or structural tier changes requires prior written approval from the Client.',
  ],

  // 06. COMMERCIAL INVESTMENT & PAYMENT SCHEDULE
  commercialRows: [
    { description: 'Influencer Compensation Allocation (30 Creators)', amount: 'NPR 280,000' },
    { description: 'Funmedia Professional & Campaign Management Fee', amount: 'NPR 150,000' },
    { description: 'Total Monthly Campaign Investment', amount: 'NPR 430,000', isTotal: true },
  ] as ZupeeInfluencerFeeRow[],

  paymentSchedule: [
    {
      instalment: 'First Instalment',
      milestone: 'Upon signing Agreement, prior to campaign commencement.',
      percentage: '40%',
      amount: 'NPR 172,000',
    },
    {
      instalment: 'Second Instalment',
      milestone:
        'Upon completion and Client approval of influencer shortlist, prior to content production and publishing.',
      percentage: '30%',
      amount: 'NPR 129,000',
    },
    {
      instalment: 'Third Instalment',
      milestone: 'Prior to campaign completion and final deliverable handover.',
      percentage: '30%',
      amount: 'NPR 129,000',
    },
  ] as ZupeeInfluencerMilestone[],

  paymentConditions: [
    'Funmedia issues a formal invoice for each of the three milestone instalments.',
    'Campaign preparation commences upon receipt of the 40% First Instalment (NPR 172,000), brief approval, and legal clearance.',
    'Content production and publishing commence upon receipt of the 30% Second Instalment (NPR 129,000) following shortlist approval.',
    'Applicable statutory tax deductions or withholdings are handled per law with supporting tax certificates provided where required.',
    'Additional expenses outside the agreed scope require prior written Client approval.',
  ],

  // 07. APPROVAL WORKFLOW, USAGE RIGHTS & COMPLIANCE
  governance: [
    {
      title: 'Content Approval & Revisions',
      points: [
        'Funmedia coordinates pre-publication review for every creator video.',
        'Consolidated Client feedback is provided within 2 business days of submission.',
        'Up to 2 reasonable rounds of revisions per original video within the approved creative brief are included prior to publication.',
        'Reshoots or major creative pivots after final approval may incur additional costs.',
      ],
    },
    {
      title: 'Intellectual Property & Content Usage',
      points: [
        'Creators retain ownership of their original content unless separately agreed in writing.',
        'The Client may organically repost or share campaign videos on its own social channels within creator and platform permissions.',
        'Paid boosting, whitelisting, ad licensing, or commercial edits outside organic publishing require prior written creator consent and agreed licensing fees.',
      ],
    },
    {
      title: 'Legal & Regulatory Compliance (Nepal)',
      points: [
        'Campaign strictly promotes lawful, independently operated sports, fitness, and lifestyle activities compliant with Nepalese law and platform policies.',
        'No content may promote, encourage, or indirectly facilitate prohibited gambling or betting services.',
        'Written legal clearance from qualified Nepalese legal counsel is required prior to publishing branded content.',
      ],
    },
    {
      title: 'Confidentiality & Governance',
      points: [
        'Mutual confidentiality applies to all commercial, financial, and campaign information for 2 years post-engagement.',
        'Either party may terminate with 7 calendar days’ written notice, with fair reconciliation for completed work and non-cancellable creator commitments.',
        'Governed by the laws of Nepal with good-faith resolution prior to formal remedies.',
      ],
    },
  ] as ZupeeInfluencerGovernanceItem[],

  // 08. IMPLEMENTATION ROADMAP & NEXT STEPS
  nextSteps: [
    'Approve proposal scope, tier structure, and commercial milestones and execute the Campaign Services Agreement.',
    'Confirm campaign brief, supply official Zupee Nepal brand assets, provide Nepalese legal clearance, and release First Instalment (40% · NPR 172,000).',
    'Review and approve Funmedia’s curated 30-creator shortlist (Nano, Micro, Upper Micro & Mid-tier) and release Second Instalment (30% · NPR 129,000).',
    'Execute creator briefing, short-form video production, 2-round pre-publication QC, and synchronized publishing across 90 Instagram, Facebook & TikTok placements.',
    'Release Third Instalment (30% · NPR 129,000) and receive the final consolidated campaign performance report and recommendations.',
  ],

  signature: {
    agency: 'FUNMEDIA',
    motto: 'Creative Marketing. Digital Growth. Brand Building.',
    website: 'https://www.funmedianp.com/',
    websiteDisplay: 'funmedianp.com',
    closingNote:
      'Funmedia looks forward to partnering with Sky Dream Event to deliver a compliant, high-impact 30-creator influencer campaign for Zupee Nepal across Instagram, Facebook, and TikTok.',
  },
} as const;
