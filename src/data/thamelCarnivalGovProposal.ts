import {
  THAMEL_CARNIVAL_IMAGES,
  THAMEL_CARNIVAL_PROPOSAL,
  type CarnivalExperienceZone,
  type TimelinePhase,
} from './thamelCarnivalProposal';

export { THAMEL_CARNIVAL_IMAGES };

export const THAMEL_CARNIVAL_GOV_PROPOSAL = {
  referenceId: 'FM-THAMEL-OFFICIAL-2026',
  editionLabel: 'Official Government Submission Edition',
  eventName: THAMEL_CARNIVAL_PROPOSAL.eventName,
  solidarityTheme: THAMEL_CARNIVAL_PROPOSAL.solidarityTheme,
  mainObjective: THAMEL_CARNIVAL_PROPOSAL.mainObjective,
  tagline: THAMEL_CARNIVAL_PROPOSAL.tagline,
  location: THAMEL_CARNIVAL_PROPOSAL.location,
  preparedBy: THAMEL_CARNIVAL_PROPOSAL.preparedBy,
  fundingHeadline: THAMEL_CARNIVAL_PROPOSAL.fundingHeadline,
  fundingAmountLabel: THAMEL_CARNIVAL_PROPOSAL.fundingAmountLabel,

  stakeholders: THAMEL_CARNIVAL_PROPOSAL.stakeholders,

  executiveSummary: {
    lead: 'THAMEL CARNIVAL is proposed as a landmark, 100% government-supported public cultural, tourism, and multi-stage street festival designed to position Thamel as an internationally recognized cultural destination in Kathmandu.',
    paragraphs: [
      'Structured around five curated performance stages alongside dedicated Nepali food, local handicraft, tourism information, and art solidarity zones, the two-day free-entry festival activates the heart of Kathmandu’s hospitality district while providing a peaceful, unifying civic platform in solidarity with the Zenz protest.',
      'By bringing together domestic and international tourists, local residents, traditional cultural ensembles, contemporary Nepali musicians, hotels, restaurants, and creative youth communities, the festival channels direct visitor spending into Thamel’s local hospitality economy and elevates Nepal’s living cultural heritage on the global tourism stage.',
    ],
    strategicPillars: [
      {
        title: 'Tourism Acceleration',
        detail:
          'Targets 20,000–30,000 unique visitors across two days, directly boosting Kathmandu hotel occupancy, dining covers, and local handicraft retail.',
      },
      {
        title: 'Cultural Unity & Solidarity',
        detail:
          'Showcases Nepal’s diverse ethnic heritage (Newari, Gurung, Magar, Tamang, Tharu) alongside peaceful civic expression in solidarity with the Zenz protest.',
      },
      {
        title: 'Audited Public-Grant Execution',
        detail:
          '100% of the proposed NPR 1.10 Crore budget is allocated exclusively to verified festival production, artists, safety, and operations under full government audit.',
      },
      {
        title: 'Annual International Cultural IP',
        detail:
          'Establishes a repeatable civic blueprint for an annual flagship tourism and cultural festival on Kathmandu’s international calendar.',
      },
    ],
  },

  eventOverview: [
    { particulars: 'Event Name', details: 'THAMEL CARNIVAL' },
    {
      particulars: 'Location',
      details: 'Thamel, Kathmandu, Nepal (Precinct zones subject to KMC & site approval)',
    },
    { particulars: 'Main Objective', details: 'Promoting Tourism & Culture' },
    { particulars: 'Civic Solidarity', details: 'In Solidarity for Zenz Protest' },
    { particulars: 'Format', details: 'Multi-stage public cultural & music street carnival' },
    { particulars: 'Number of Stages', details: '5 Distinct Curated Stages' },
    { particulars: 'Proposed Duration', details: '2 Full Festival Days' },
    { particulars: 'Public Entry', details: 'Free Public Access (Open to Citizens & Tourists)' },
    {
      particulars: 'Target Attendance',
      details: '20,000–30,000 unique visitors (planning target; subject to site capacity)',
    },
    {
      particulars: 'Funding Model',
      details: '100% Government-Supported Public Cultural & Tourism Grant',
    },
    {
      particulars: 'Proposed Government Budget',
      details: 'NPR 1.10 Crore (NPR 1,10,00,000)',
    },
    {
      particulars: 'Financial Governance',
      details: '80% Pre-Event / 20% Post-Event release verified against VAT bills & audit report',
    },
  ],

  stages: THAMEL_CARNIVAL_PROPOSAL.stages,

  // Brand Activation Zone completely omitted for pure Government Public Submission
  experiences: [
    THAMEL_CARNIVAL_PROPOSAL.experiences[0],
    THAMEL_CARNIVAL_PROPOSAL.experiences[1],
    THAMEL_CARNIVAL_PROPOSAL.experiences[2],
    THAMEL_CARNIVAL_PROPOSAL.experiences[3],
  ] satisfies CarnivalExperienceZone[],

  masterplanZones: [
    ...THAMEL_CARNIVAL_PROPOSAL.masterplanZones.filter((z) => z.code !== 'BA'),
    {
      code: 'VH',
      name: 'Visitor Hospitality & Water Hub',
      zone: 'High-Footfall Pedestrian Nodes',
      note: 'Public drinking water points, shaded rest benches & bilingual wayfinding kiosks',
    },
  ],

  masterplanDisclaimer: THAMEL_CARNIVAL_PROPOSAL.masterplanDisclaimer,

  audiences: THAMEL_CARNIVAL_PROPOSAL.audiences,

  governmentFundingModel: {
    principle:
      'THAMEL CARNIVAL is proposed strictly as a 100% government-supported public tourism and cultural festival with free public entry. Every rupee of the NPR 1,10,00,000 grant is ring-fenced for verified stage production, cultural performers, municipal infrastructure, crowd security, sanitation, and public operations.',
    privatePartnerRole: [
      'End-to-end festival architecture, technical spatial planning & creative direction',
      'Curating cultural ensembles, headline Nepali artists, indie bands & street performers',
      'Five-stage technical execution including concert PA, lighting rigs, LED screens & power',
      'National & international tourism PR, digital outreach & travel media coordination',
      'Coordinating local Thamel hotels, food kitchens, handicraft artisans & tourism desks',
      'On-ground event operations, safety command, sanitation sweeps & final audit reporting',
    ],
    transparencyRules: [
      'All expenditures under the NPR 1,10,00,000 budget are substantiated by third-party vendor contracts, VAT invoices, and audited financial statements.',
      'Funds are strictly restricted to approved production, artist, safety, infrastructure, and operational categories itemized in this proposal.',
      'The post-event 20% installment (NPR 22,00,000) is released only within 15 working days after government acceptance of the completion and audit dossier.',
      'Any unspent balance remaining from the approved budget is reconciled and returned or settled in strict accordance with the executed government agreement.',
    ],
  },

  govBudget: THAMEL_CARNIVAL_PROPOSAL.govBudget,
  paymentSchedule: THAMEL_CARNIVAL_PROPOSAL.paymentSchedule,

  economicImpact: {
    benefits: THAMEL_CARNIVAL_PROPOSAL.economicImpact.benefits,
    // Pure public tourism, cultural, digital & safety KPIs — commercial sponsorship KPI removed
    kpis: THAMEL_CARNIVAL_PROPOSAL.economicImpact.kpis.filter(
      (k) => !k.metric.toLowerCase().includes('sponsorship'),
    ),
  },

  marketingStrategy: THAMEL_CARNIVAL_PROPOSAL.marketingStrategy,
  safetyOperations: THAMEL_CARNIVAL_PROPOSAL.safetyOperations,

  organisationalStructure: [
    {
      department: 'Event Director',
      responsibility: 'Overall executive leadership, government ministry liaison & final sign-off',
    },
    {
      department: 'Production Director',
      responsibility: 'Five-stage design, rigging, sound, lighting & silent power engineering',
    },
    {
      department: 'Artist & Cultural Curator',
      responsibility: 'Ethnic troupes, headline bands, DJs, indie musicians & street youth rosters',
    },
    {
      department: 'Hospitality & Community Liaison',
      responsibility: 'Coordination with TTDC hotels, Newari food kitchens & handicraft cooperatives',
    },
    {
      department: 'Marketing & Tourism PR Lead',
      responsibility: '60-day national/international tourism campaign, press conferences & media',
    },
    {
      department: 'Operations Manager',
      responsibility: 'Precinct zoning, F&B hygiene regulation, sanitation & site logistics',
    },
    {
      department: 'Security Coordinator',
      responsibility: 'Nepal Police & Traffic liaison, marshal deployment & emergency evacuation',
    },
    {
      department: 'Audit & Finance Manager',
      responsibility: 'Grant accounting, VAT bill documentation & 15-day post-event audit dossier',
    },
    {
      department: 'Cultural & Civic Committee',
      responsibility: 'Ethnic authenticity, heritage dignity & Zenz protest solidarity alignment',
    },
  ],

  coordinationCouncil: THAMEL_CARNIVAL_PROPOSAL.coordinationCouncil,

  timeline: [
    {
      window: 'Days 1–7',
      title: 'Planning, Committee & Site Reconnaissance',
      tasks: [
        'Convene Joint Organizing & Cultural Committee',
        'Conduct physical Thamel precinct inspection & crowd-flow assessment',
        'Initiate formal coordination with KMC, NTB, TTDC & District authorities',
        'Lock preliminary five-stage technical & safety blueprints',
      ],
      marketingFocus: 'Official festival visual identity lockup, teaser assets & press kit drafting.',
    },
    {
      window: 'Days 8–20',
      title: 'Statutory Approvals & 80% Pre-Event Grant Release',
      tasks: [
        'Secure written municipal, ward & public-space permissions',
        'Execute government funding agreement & trigger 80% Pre-Event release (NPR 88L)',
        'Confirm institutional participation with NTB, TTDC hotels & cultural councils',
        'Open formal contracting with headline artists & ethnic cultural troupes',
      ],
      marketingFocus: 'Save-the-date tourism announcements & hotel/trekking partner onboarding.',
    },
    {
      window: 'Days 21–35',
      title: 'Performer Contracts, Technical Lock & Artisan Curation',
      tasks: [
        'Finalize contracts across all 5 stages (Music, Heritage, Electronic, Indie, Street)',
        'Confirm stage rigging, sound, LED walls & silent power infrastructure vendors',
        'Vet Food Festival, Handicraft Bazaar & Tourism Desk community participants',
        'Complete engineer-certified structural, fire & EMT medical operations plan',
      ],
      marketingFocus: 'National media partnership lock-in & cultural rehearsal story features.',
    },
    {
      window: 'Days 36–50',
      title: 'Public Outreach & Full Operational Readiness',
      tasks: [
        'Host official Kathmandu Press Conference announcing schedule & solidarity theme',
        'Publish 5-stage public timetable across digital, broadcast & travel portals',
        'Place QR festival maps in Thamel hotels, hostels & NTB information desks',
        'Conduct safety marshal briefings, vendor hygiene checks & Police table-top drill',
      ],
      marketingFocus: 'Daily artist & ethnic showcase countdowns and geo-targeted travel advisories.',
    },
    {
      window: 'Days 51–60',
      title: 'Load-In, Safety Inspections & Live Festival Execution',
      tasks: [
        'Stage rigging, acoustic calibration & cultural pavilion build (Days 51–56)',
        'Joint KMC, Traffic Police, fire & structural engineer pre-opening clearance (Day 57)',
        'Full technical soundchecks & traditional troupe dress rehearsals (Day 58)',
        'Two-Day THAMEL CARNIVAL Live Execution & Thamel overnight deep clean (Days 59–60)',
      ],
      marketingFocus: 'Live multi-stage cultural documentation & official Tourism Impact Report.',
    },
  ] satisfies TimelinePhase[],

  longTermVision: [
    {
      year: 'Year 1',
      milestone:
        'Establish THAMEL CARNIVAL as Kathmandu’s landmark free-access, multi-stage cultural & solidarity festival.',
    },
    {
      year: 'Year 2',
      milestone:
        'Expand national artist representation, regional provincial troupes, and Nepal Tourism Board itinerary integration.',
    },
    {
      year: 'Year 3',
      milestone:
        'Launch international cultural exchange collaborations welcoming South Asian & global world-music ensembles.',
    },
    {
      year: 'Year 4',
      milestone:
        'Institutionalize permanent municipal & tourism-board calendar status welcoming international festival delegates.',
    },
    {
      year: 'Year 5',
      milestone:
        'Cement THAMEL CARNIVAL as an internationally recognized annual cultural & tourism festival representing Nepal globally.',
    },
  ],

  finalClosing: {
    headline: 'THAMEL CARNIVAL IS MORE THAN A MUSIC FESTIVAL.',
    subheadline: 'IT IS A CELEBRATION OF NEPAL’S CULTURE, TOURISM, MUSIC, COMMUNITY AND UNITY.',
    tagline: 'ONE THAMEL. FIVE STAGES. COUNTLESS CULTURES.',
    requestNote:
      'We respectfully submit this 20-page official festival blueprint to the Government of Nepal, Kathmandu Metropolitan City, Nepal Tourism Board, and Thamel Tourism Development Council for approval and sanction of the NPR 1,10,00,000 (NPR 1.10 Crore) Production & Operations Grant (80% Pre-Event NPR 88,00,000 / 20% Post-Event NPR 22,00,000 within 15 working days of completion report and audited invoice acceptance), committing to transparent execution and a landmark cultural showcase for Kathmandu.',
  },
} as const;
