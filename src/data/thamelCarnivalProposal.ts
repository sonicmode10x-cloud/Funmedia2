import coverImg from '../assets/images/thamel_carnival_cover_1797447696106.jpg';
import stageHimalayanImg from '../assets/images/stage_himalayan_main_1797447695176.jpg';
import stageHeritageImg from '../assets/images/stage_cultural_heritage_1797447696836.jpg';
import stageElectronicImg from '../assets/images/stage_electronic_night_1797447695718.jpg';
import stageAcousticImg from '../assets/images/stage_acoustic_world_1797447697833.jpg';
import foodMarketImg from '../assets/images/thamel_food_art_market_1797447695183.jpg';

export type StageKey = 'himalayan' | 'heritage' | 'electronic' | 'acoustic' | 'street';

export interface CarnivalStageSpec {
  id: StageKey;
  number: string;
  name: string;
  subtitle: string;
  accentHex: string;
  image?: string;
  imageAlt?: string;
  identity: string;
  visualReference: string;
  programming: string[];
  audienceProfile: string;
  productionRequirements: string[];
  capacityEstimate: string;
  operatingWindow: string;
}

export interface CarnivalExperienceZone {
  number: string;
  title: string;
  subtitle: string;
  items: string[];
  economicBenefit: string;
}

export interface GovBudgetRow {
  code: string;
  category: string;
  amount: number;
  amountLabel: string;
  sharePct: number;
  notes: string;
}

export interface CommercialRevenueRow {
  source: string;
  target: number;
  targetLabel: string;
  sharePct: number;
  basis: string;
}

export interface SponsorshipTier {
  name: string;
  investment: string;
  slots: string;
  accent: 'gold' | 'amber' | 'crimson' | 'charcoal';
  benefits: string[];
  culturalSafeguard: string;
}

export interface TimelinePhase {
  window: string;
  title: string;
  tasks: string[];
  marketingFocus: string;
}

export const THAMEL_CARNIVAL_IMAGES = {
  cover: coverImg,
  himalayanStage: stageHimalayanImg,
  heritageStage: stageHeritageImg,
  electronicStage: stageElectronicImg,
  acousticStage: stageAcousticImg,
  foodMarket: foodMarketImg,
} as const;

export const THAMEL_CARNIVAL_PROPOSAL = {
  referenceId: 'FM-THAMEL-GOV-2026',
  eventName: 'THAMEL CARNIVAL',
  solidarityTheme: 'In Solidarity for Zenz Protest',
  mainObjective: 'Promoting Tourism & Culture',
  tagline: 'ONE THAMEL. FIVE STAGES. COUNTLESS CULTURES.',
  location: 'Thamel, Kathmandu, Nepal',
  preparedBy: 'Funmedia Nepal (Event Management & Production Partner)',
  fundingHeadline: 'NPR 1.10 Crore',
  fundingAmountLabel: 'NPR 1,10,00,000',
  commercialTargetLabel: 'NPR 1,30,00,000',
  totalEconomicValueLabel: 'NPR 2,40,00,000',

  stakeholders: [
    'Government of Nepal',
    'Kathmandu Metropolitan City (KMC)',
    'Nepal Tourism Board (NTB)',
    'Thamel Tourism Development Council (TTDC)',
    'District Administration & Security Authorities',
    'Institutional Cultural & Hospitality Partners',
  ],

  executiveSummary: {
    lead: 'THAMEL CARNIVAL is proposed as a landmark, government-supported public cultural, tourism, and multi-stage street festival designed to position Thamel as an internationally compelling cultural destination in Kathmandu.',
    paragraphs: [
      'Built around five curated performance stages alongside dedicated food, handicraft, art, tourism exhibition, and commercial brand activation zones, the two-day free-entry festival activates the heart of Kathmandu’s hospitality district while providing a peaceful, unifying civic platform in solidarity with the Zenz protest.',
      'By uniting domestic and international tourists, local residents, traditional cultural ensembles, contemporary Nepali musicians, hotels, restaurants, and creative youth communities, the festival channels direct visitor spend into Thamel’s hospitality economy and showcases Nepal’s living cultural heritage to global audiences.',
    ],
    strategicPillars: [
      {
        title: 'Tourism Acceleration',
        detail: 'Targets 20,000–30,000 unique visitors across two days, boosting off-peak and shoulder-season hotel occupancy, dining, and retail activity in Thamel.',
      },
      {
        title: 'Cultural Unity & Solidarity',
        detail: 'Pairs Nepal’s diverse ethnic heritage (Newari, Gurung, Magar, Tamang, Tharu) with peaceful civic expression in solidarity with the Zenz protest.',
      },
      {
        title: 'Transparent Dual-Track Finance',
        detail: 'Separates the 100% government-funded production budget (NPR 1.10 Crore) from commercial sponsorship targets (NPR 1.30 Crore) under strict audit controls.',
      },
      {
        title: 'Annual Global IP',
        detail: 'Establishes the foundational Year 1 blueprint for an annual flagship cultural carnival on Kathmandu’s international tourism calendar.',
      },
    ],
  },

  eventOverview: [
    { particulars: 'Event Name', details: 'THAMEL CARNIVAL' },
    { particulars: 'Location', details: 'Thamel, Kathmandu, Nepal (Precinct zones subject to KMC & site approval)' },
    { particulars: 'Main Theme', details: 'Promoting Tourism & Culture' },
    { particulars: 'Civic Solidarity', details: 'In Solidarity for Zenz Protest' },
    { particulars: 'Format', details: 'Multi-stage open-street cultural & music carnival' },
    { particulars: 'Number of Stages', details: '5 Distinct Curated Stages' },
    { particulars: 'Proposed Duration', details: '2 Full Festival Days' },
    { particulars: 'Public Entry', details: 'Free Public Access (Open to Citizens & Tourists)' },
    { particulars: 'Target Attendance', details: '20,000–30,000 unique visitors (planning target; subject to site capacity)' },
    { particulars: 'Funding Model', details: 'Government-Supported Production Budget (100% funded grant)' },
    { particulars: 'Proposed Government Budget', details: 'NPR 1.10 Crore (NPR 1,10,00,000)' },
    { particulars: 'Commercial Model', details: 'Sponsorships, F&B, Vendor Fees & Brand Activations (separate track)' },
  ],

  stages: [
    {
      id: 'himalayan',
      number: 'Stage 01',
      name: 'Himalayan Main Stage',
      subtitle: 'Headline Concerts · Opening & Closing Ceremonies',
      accentHex: '#F59E0B',
      image: stageHimalayanImg,
      imageAlt: 'Himalayan Main Stage festival lighting and live band performance in Kathmandu',
      identity:
        'The flagship concert anchor of Thamel Carnival—engineered with international festival scale, bold amber-and-crimson truss architecture, dual flanking LED imag-screens, and ceremonial hosting capacity.',
      visualReference:
        '16m × 10m heavy-duty aluminum box-truss roof system, centre high-pitch P3.9 LED wall with warm gold & crimson kinetic graphics, subtle Himalayan ridge silhouette framing, and full crowd barrier perimeter.',
      programming: [
        'Official Government & Civic Opening Ceremony with solidarity tribute',
        'Popular contemporary Nepali headline bands and chart-topping vocalists',
        'Cross-genre evening headline concert sets across both festival nights',
        'Grand Finale Unity Showcase & Closing Ceremony',
      ],
      audienceProfile:
        'Broadest cross-section of festivalgoers—domestic youth, international tourists, families, institutional guests, and media crews (peak congregation 3,500–5,000 per headline slot, subject to crowd-control clearance).',
      productionRequirements: [
        'Line-array PA concert sound system (32–48 cabinets + dual sub arrays)',
        '7.5m × 4.5m main LED backdrop + twin 3m × 4m side IMAG screens',
        'Time-coded moving-head beam, wash, and blinder rig on DMX network',
        '250 kVA synchronized acoustic silent generator + redundant backline riser',
        'MOJO/pit crowd-control barricades, FOH riser & dedicated ADA viewing pocket',
      ],
      capacityEstimate: '3,500–5,000 standing zone (subject to KMC safety clearance)',
      operatingWindow: 'Day 1 & Day 2 · 14:00 – 22:00 (noise curfew compliant)',
    },
    {
      id: 'heritage',
      number: 'Stage 02',
      name: 'Cultural Heritage Stage',
      subtitle: 'Ethnic Diversity · Traditional Dance, Folk & Living Heritage',
      accentHex: '#DC2626',
      image: stageHeritageImg,
      imageAlt: 'Cultural Heritage Stage featuring traditional Nepali dancers and musicians',
      identity:
        'An authentic cultural pavilion honoring Nepal’s multi-ethnic living heritage—transforming traditional temple-courtyard aesthetics into a dignified performance showcase for international visitors and local families.',
      visualReference:
        'Carved Newari timber-inspired proscenium portal, crimson pagoda drapery, warm brass oil-lamp motifs, terracotta backdrop accents, and soft tungsten theatrical wash lighting.',
      programming: [
        'Newari Lakhey, Dhime percussion, and classical Charya cultural performances',
        'Gurung Ghatu & Sorathi and Magar Kaura traditional dance ensembles',
        'Tamang Selo, Damphu ensembles, and Himalayan highland folk showcases',
        'Tharu stick & peacock dances alongside Panchai Baja & Sarangi orchestras',
      ],
      audienceProfile:
        'International cultural tourists, heritage photographers, multi-generational Nepali families, cultural scholars, and diplomats seeking authentic regional traditions.',
      productionRequirements: [
        '10m × 8m low-profile reinforced stage deck with non-slip dance marley surface',
        'Specialized acoustic instrument miking (Madal, Dhime, Sarangi, Bansuri, cymbals)',
        'Warm 3200K theatrical LED Par & Fresnel stage wash lighting',
        'Dedicated backstage green-room tent for traditional costume & prop prep',
        'Bilingual Nepali/English cultural MC lectern & narrative signage',
      ],
      capacityEstimate: '1,200–1,800 mixed seated & standing zone',
      operatingWindow: 'Day 1 & Day 2 · 11:00 – 20:30',
    },
    {
      id: 'electronic',
      number: 'Stage 03',
      name: 'Electronic Music Stage',
      subtitle: 'House, Techno & Contemporary Nepali DJ Collectives',
      accentHex: '#D97706',
      image: stageElectronicImg,
      imageAlt: 'Electronic Music Stage in an open courtyard in Kathmandu with amber light arrays',
      identity:
        'A sleek architectural nightlife destination spotlighting Kathmandu’s fast-growing electronic underground—delivering club-caliber acoustics inside an open-air courtyard aesthetic tuned to amber, gold, and crimson.',
      visualReference:
        'Minimalist matte-charcoal architectural monolith frame with recessed warm-amber LED tubes, laser-safe beam arrays, elevated central DJ command console, and clean spatial sightlines.',
      programming: [
        'Leading Nepali electronic DJs and live synth/percussion hybrid acts',
        'Curated House, Afro-House, Melodic Techno, and Downtempo collectives',
        'Sunrise/twilight warm-up grooves transitioning to high-energy night sets',
        'Potential guest appearances by regional/international touring DJs (subject to confirmation)',
      ],
      audienceProfile:
        'Nightlife enthusiasts, urban Nepali creatives, international backpackers, expats, and electronic music communities aged 20–35.',
      productionRequirements: [
        'High-headroom 4-point club/festival PA with tight sub-bass directional steering',
        'Industry-standard DJ booth (4× CDJ-3000 + DJM-A9/V10 + booth monitors)',
        'Time-synced pixel LED strips, warm strobe bars & haze dispersion control',
        'Acoustic directional baffling to respect surrounding hotel & curfew zones',
      ],
      capacityEstimate: '1,000–1,500 courtyard zone',
      operatingWindow: 'Day 1 & Day 2 · 16:00 – 22:00 (or permitted indoor transition)',
    },
    {
      id: 'acoustic',
      number: 'Stage 04',
      name: 'Acoustic & World Music Stage',
      subtitle: 'Indie Songwriters · Folk Fusion · International Collaborations',
      accentHex: '#EAB308',
      image: stageAcousticImg,
      imageAlt: 'Acoustic and World Music Stage with timber framing and warm lanterns',
      identity:
        'An intimate, artist-centric listening sanctuary designed for musical storytelling, cross-border world fusion, and acoustic craftsmanship away from high-decibel main-stage crowds.',
      visualReference:
        'Handcrafted timber-lattice pavilion illuminated by suspended tungsten Edison filaments, Lokta paper lanterns, woven Nepali dhaka rug floor seating, and warm natural wood acoustics.',
      programming: [
        'Independent Nepali singer-songwriters and unplugged ensemble sessions',
        'Contemporary Himalayan folk-fusion (Sarangi, Sitars, Acoustic Guitars, Cajon)',
        'Visiting international acoustic artists and Kathmandu expat musicians',
        'Collaborative world-music jam sessions celebrating cross-cultural solidarity',
      ],
      audienceProfile:
        'Trekkers, long-stay tourists, indie music fans, expats, café-culture regulars, and attentive listeners seeking relaxed evening ambiance.',
      productionRequirements: [
        '8m × 6m timber-dressed stage riser with woven carpet floor finish',
        'Warm-tone point-source PA system optimized for vocal & string clarity',
        'DI boxes, condenser mics, and studio-grade acoustic preamps',
        'Festoon lantern canopy, cushioned floor mats & perimeter café seating',
      ],
      capacityEstimate: '500–800 intimate courtyard setting',
      operatingWindow: 'Day 1 & Day 2 · 12:00 – 21:30',
    },
    {
      id: 'street',
      number: 'Stage 05',
      name: 'Street Culture & Community Stage',
      subtitle: 'Hip-Hop · Street Dance · Beatboxing · Spoken Word & Graffiti',
      accentHex: '#EF4444',
      identity:
        'The energetic voice of Kathmandu’s urban youth—uniting Nepali hip-hop, breaking crews, beatboxers, spoken-word poets, and live street muralists on a raw, high-interaction community floor.',
      visualReference:
        'Modular industrial steel scaffolding & shipping-container aesthetic dressed with live-painted graffiti panels, stencil solidarity banners, an open floor dance cypher circle, and street-lamp wash.',
      programming: [
        'Nepali hip-hop, conscious rap showcases & open-mic youth cyphers',
        '1v1 & crew street-dance / b-boy battles hosted by Kathmandu dance collectives',
        'Beatbox showcases and vocal percussion head-to-head rounds',
        'Spoken word & poetry sessions centered on youth solidarity and civic hope',
        'Live aerosol/brush mural panels created in real time beside the stage',
      ],
      audienceProfile:
        'Gen-Z Nepali youth, college students, urban dancers, independent artists, skateboarders, and street-culture content creators.',
      productionRequirements: [
        '8m × 6m elevated MC deck plus 8m × 8m sprung/vinyl ground dance-battle floor',
        'Punchy vocal-forward PA + dedicated wireless handheld mic array (6 channels)',
        'Live graffiti wall frames (plywood panels on weighted ballast bases)',
        'High-contrast amber & red architectural wash lighting for Reel/TikTok video capture',
      ],
      capacityEstimate: '800–1,200 open cypher plaza',
      operatingWindow: 'Day 1 & Day 2 · 11:30 – 21:00',
    },
  ] satisfies CarnivalStageSpec[],

  experiences: [
    {
      number: '01',
      title: 'Food Festival & Culinary Street',
      subtitle: 'Newari Heritage · Nepali Street Classics · Global Flavours',
      items: [
        'Curated Newari Samay Baji, Yomari, Chatamari & Choila stalls by local kitchens',
        'Regional Nepali street food specialties (Momo, Sekuwa, Sel Roti, Thakali bites)',
        'International culinary pop-ups reflecting Thamel’s cosmopolitan dining scene',
        'Non-alcoholic craft beverages, Himalayan tea/coffee bars & licensed beverage partners',
      ],
      economicBenefit:
        'Direct stall sales and footfall spill-over into permanent Thamel restaurants, bakeries, and rooftop cafés.',
    },
    {
      number: '02',
      title: 'Handicraft & Local Artisans Market',
      subtitle: 'Made in Nepal · Handmade Crafts · Youth Lifestyle Labels',
      items: [
        'Authentic Nepali handicrafts, woodcarvings, singing bowls, and Thangka art',
        'Handmade felt, pashmina, hemp accessories, and Lokta paper stationery',
        'Curated festival souvenirs and commemorative Thamel Carnival collectibles',
        'Independent Nepali streetwear, organic skincare, and youth lifestyle micro-brands',
      ],
      economicBenefit:
        'Channels tourist souvenir spending directly to local artisans, cooperatives, and small creative entrepreneurs.',
    },
    {
      number: '03',
      title: 'Tourism Promotion Zone',
      subtitle: 'Trekking · Adventure Operators · Hospitality Showcase',
      items: [
        'Nepal Tourism Board & TTDC official visitor hospitality and itinerary desks',
        'Licensed trekking companies and Himalayan expedition briefing booths',
        'Adventure tourism operators (paragliding, rafting, bungee, mountain biking)',
        'Thamel boutique hotels, hostels & heritage stays offering direct festival booking deals',
      ],
      economicBenefit:
        'Converts walk-in festival visitors into multi-day regional bookings across Pokhara, Chitwan, Lumbini, and Himalayan trails.',
    },
    {
      number: '04',
      title: 'Art & Culture Solidarity Zone',
      subtitle: 'Live Painting · Cultural Exhibitions · Visual Storytelling',
      items: [
        'Live canvas painting and collaborative community solidarity murals',
        'Traditional craft & heritage instrument demonstrations by master artisans',
        'Curated outdoor photography exhibition celebrating Nepal’s landscapes & people',
        'Interactive civic solidarity message wall in support of the Zenz protest movement',
      ],
      economicBenefit:
        'Extends visitor dwell time in Thamel from hours to a full two-day cultural itinerary and generates organic global media shares.',
    },
    {
      number: '05',
      title: 'Brand Activation Zone',
      subtitle: 'Sponsor Pavilions · Interactive Demos · Social Photo Hubs',
      items: [
        'Flagship experiential pavilions for Title, Powered-by & Associate sponsors',
        'Interactive product sampling, digital gamification & hospitality lounges',
        'Architecturally lit festival photo installations driving organic Instagram/TikTok reach',
        'Co-branded creator interview pods and media broadcasting desks',
      ],
      economicBenefit:
        'Generates commercial sponsorship & activation revenue that offsets ecosystem costs without compromising public free entry.',
    },
  ] satisfies CarnivalExperienceZone[],

  masterplanZones: [
    { code: 'S1', name: 'Himalayan Main Stage', zone: 'Primary Plaza Anchor (North/Central Hub)', note: 'High-capacity crowd envelope & dual emergency egress lanes' },
    { code: 'S2', name: 'Cultural Heritage Stage', zone: 'Heritage Courtyard Sector', note: 'Traditional dance floor & artisan backstage green room' },
    { code: 'S3', name: 'Electronic Music Stage', zone: 'Acoustic-Baffled Courtyard Zone', note: 'Sound-steered perimeter away from quiet guestrooms' },
    { code: 'S4', name: 'Acoustic & World Stage', zone: 'Intimate Garden / Café Pocket', note: 'Low-decibel acoustic orientation with rug seating' },
    { code: 'S5', name: 'Street Culture Stage', zone: 'Youth & Community Plaza', note: 'Open cypher floor & live mural framing' },
    { code: 'FB', name: 'Food & Beverage Zone', zone: 'Central Culinary Spine', note: 'Fire-safe cooking spacing, grease traps & water access' },
    { code: 'HM', name: 'Handicraft & Tourism Bazaar', zone: 'Pedestrian Connector Lanes', note: '3m+ clear emergency fire-lane maintained down centre' },
    { code: 'BA', name: 'Sponsor Activation Corridor', zone: 'High-Footfall Entry Nodes', note: 'Non-obstructive modular booths & photo landmarks' },
    { code: 'CC', name: 'Command, Security & Info HQ', zone: 'Central Intersection Control', note: 'Joint KMC, Nepal Police, Medical & Crowd CCTV desk' },
    { code: 'MED', name: 'Medical & First-Aid Stations (×2)', zone: 'North & South Perimeter', note: 'Ambulance standby bay + rapid stretcher corridor' },
  ],

  masterplanDisclaimer:
    'Conceptual Planning Diagram Only: No exact street addresses are fixed or claimed as approved for closure. Final stage coordinates, pedestrian diversions, operating hours, and structural footprints are strictly subject to joint physical site inspection, engineered crowd-flow modeling, and formal written approval from Kathmandu Metropolitan City (KMC), Traffic Police, District Administration Office, and local community bodies.',

  audiences: [
    {
      segment: 'International Tourists',
      share: '22% Target Mix',
      value: 'High per-capita spend on hotels, dining, trekking packages, and authentic Nepali handicrafts; organic global word-of-mouth.',
    },
    {
      segment: 'Domestic Tourists',
      share: '28% Target Mix',
      value: 'Weekend and festival travelers from Pokhara, Chitwan, Biratnagar, Butwal & Kathmandu Valley boosting hospitality occupancy.',
    },
    {
      segment: 'Nepali Youth & Students',
      share: '26% Target Mix',
      value: 'Core amplification engine across TikTok, Instagram, and YouTube; anchors Main, Electronic, and Street Culture stages.',
    },
    {
      segment: 'Expats & Foreign Residents',
      share: '8% Target Mix',
      value: 'Diplomatic, NGO, and international business community driving high-trust cultural exchange and World/Acoustic attendance.',
    },
    {
      segment: 'Families & Cultural Enthusiasts',
      share: '10% Target Mix',
      value: 'Daytime attendees prioritizing Heritage Stage programming, culinary street markets, and live art exhibitions.',
    },
    {
      segment: 'Artists, Media & Creatives',
      share: '6% Target Mix',
      value: 'Musicians, photographers, filmmakers, and cultural journalists documenting and multiplying festival visibility.',
    },
  ],

  governmentFundingModel: {
    principle:
      'THAMEL CARNIVAL is structured as a 100% government-supported public tourism and cultural event with free public admission. Every rupee of the proposed NPR 1.10 Crore government grant is strictly ring-fenced for verified production, infrastructure, safety, artist, and operational costs.',
    privatePartnerRole: [
      'End-to-end festival concept architecture, spatial planning & creative direction',
      'Artist & cultural troupe curation, contracting & stage-by-stage scheduling',
      'Five-stage technical production, audio, lighting, power & site installations',
      'National & international PR, digital campaigns & media management',
      'Commercial sponsorship acquisition, brand activation sales & vendor curation',
      'On-ground operations, volunteer marshals, safety coordination & post-event audit reporting',
    ],
    transparencyRules: [
      'Government grant funds (NPR 1,10,00,000) are accounted for against third-party vendor invoices, contracts, and audited financial statements.',
      'Government funding is NEVER classified as private organiser profit or commercial revenue.',
      'Commercial income (sponsorships, F&B, vendor stalls, activations, merchandise) is tracked in a separate commercial ledger governed by the signed funding agreement.',
      'Any unspent government grant balance is reconciled and handled strictly per the executed government funding agreement.',
    ],
  },

  govBudget: [
    {
      code: '01',
      category: 'Stage production, sound and lighting',
      amount: 3500000,
      amountLabel: 'NPR 35,00,000',
      sharePct: 31.8,
      notes: 'Full PA, lighting trusses, LED screens, and decks across all 5 festival stages.',
    },
    {
      code: '02',
      category: 'Artist and performer fees',
      amount: 2000000,
      amountLabel: 'NPR 20,00,000',
      sharePct: 18.2,
      notes: 'Headline musicians, ethnic cultural ensembles, DJs, indie acts & street performers.',
    },
    {
      code: '03',
      category: 'Contingency',
      amount: 1300000,
      amountLabel: 'NPR 13,00,000',
      sharePct: 11.8,
      notes: 'Weather protection, technical redundancy, crowd surges & unscheduled site compliance.',
    },
    {
      code: '04',
      category: 'Infrastructure and installations',
      amount: 1000000,
      amountLabel: 'NPR 10,00,000',
      sharePct: 9.1,
      notes: 'Truss entry arches, barricading, info desks, cultural street lighting & canopies.',
    },
    {
      code: '05',
      category: 'Security and crowd management',
      amount: 800000,
      amountLabel: 'NPR 8,00,000',
      sharePct: 7.3,
      notes: 'Licensed private security marshals, CCTV command monitors & police coordination support.',
    },
    {
      code: '06',
      category: 'Marketing, PR and media',
      amount: 800000,
      amountLabel: 'NPR 8,00,000',
      sharePct: 7.3,
      notes: '60-day digital campaign, press briefings, OOH visibility & official after-movie production.',
    },
    {
      code: '07',
      category: 'Power and technical support',
      amount: 500000,
      amountLabel: 'NPR 5,00,000',
      sharePct: 4.5,
      notes: 'Silent acoustic generators, armored cabling, distribution boards & 24/7 electrical engineers.',
    },
    {
      code: '08',
      category: 'Staff and logistics',
      amount: 500000,
      amountLabel: 'NPR 5,00,000',
      sharePct: 4.5,
      notes: 'Stage managers, zone coordinators, transport, crew hospitality & walkie-talkie comms.',
    },
    {
      code: '09',
      category: 'Permissions and insurance',
      amount: 300000,
      amountLabel: 'NPR 3,00,000',
      sharePct: 2.7,
      notes: 'Municipal fees, public-liability event insurance, structural safety & copyright clearances.',
    },
    {
      code: '10',
      category: 'Sanitation and waste management',
      amount: 300000,
      amountLabel: 'NPR 3,00,000',
      sharePct: 2.7,
      notes: 'Portable washrooms, segregated waste bins, green sweeps & post-event Thamel deep clean.',
    },
  ] satisfies GovBudgetRow[],

  paymentSchedule: [
    {
      stage: 'First Installment — Pre-Event',
      percentage: '80%',
      shortLabel: '80% PRE-EVENT · NPR 88 LAKHS',
      amount: 8800000,
      amountLabel: 'NPR 88,00,000',
      timing: 'Released upon agreement signing prior to campaign mobilization',
      purpose: [
        'Artist & performer confirmation advances and travel locks',
        'Stage fabrication, concert sound & LED screen production bookings',
        'Infrastructure procurement, generator & barricade reservations',
        'National & international marketing launch, PR & security mobilization',
      ],
    },
    {
      stage: 'Second Installment — Post-Event',
      percentage: '20%',
      shortLabel: '20% POST-EVENT · NPR 22 LAKHS',
      amount: 2200000,
      amountLabel: 'NPR 22,00,000',
      timing: 'Within 15 working days after acceptance of completion report & audit docs',
      purpose: [
        'Verification of successful two-day festival completion',
        'Submission of formal Event Completion & Impact Report',
        'Delivery of financial statements, VAT bills & supporting vendor invoices',
        'Verification of approved expenditure & fulfillment of government deliverables',
      ],
    },
  ],

  commercialRevenue: [
    { source: 'Title Sponsorship', target: 3000000, targetLabel: 'NPR 30,00,000', sharePct: 23.1, basis: '1 Exclusive Presenting Partner' },
    { source: 'Powered-by Sponsor', target: 2000000, targetLabel: 'NPR 20,00,000', sharePct: 15.4, basis: '1 Co-Headline Partner' },
    { source: 'Associate Sponsors', target: 2500000, targetLabel: 'NPR 25,00,000', sharePct: 19.2, basis: '3–5 Partners @ NPR 5–10L' },
    { source: 'Five Stage Sponsors', target: 2500000, targetLabel: 'NPR 25,00,000', sharePct: 19.2, basis: '5 Stage Naming Rights @ NPR 5L' },
    { source: 'Food & Beverage Partners', target: 1000000, targetLabel: 'NPR 10,00,000', sharePct: 7.7, basis: 'Exclusive Pouring & Culinary Partners' },
    { source: 'Vendor Participation Fees', target: 800000, targetLabel: 'NPR 8,00,000', sharePct: 6.2, basis: 'Food, Craft & Bazaar Stalls' },
    { source: 'Brand Activations', target: 700000, targetLabel: 'NPR 7,00,000', sharePct: 5.4, basis: 'Experiential Footprint Booths' },
    { source: 'Official Merchandise', target: 500000, targetLabel: 'NPR 5,00,000', sharePct: 3.8, basis: 'Commemorative Apparel & Crafts' },
  ] satisfies CommercialRevenueRow[],

  sponsorshipTiers: [
    {
      name: 'Title Sponsor',
      investment: 'NPR 30 Lakhs',
      slots: '1 Exclusive Slot',
      accent: 'gold',
      benefits: [
        'Official presenting entitlement: "THAMEL CARNIVAL Presented By [Partner]"',
        'Dominant logo presence across all festival arches, digital assets & stage backdrops',
        'Flagship branding prominence on the Himalayan Main Stage',
        'Full integration across press conferences, television, radio & influencer reels',
        'Prime central brand activation pavilion & VIP hospitality passes',
      ],
      culturalSafeguard: 'Subject to civic solidarity & cultural tone review.',
    },
    {
      name: 'Powered-by Sponsor',
      investment: 'NPR 20 Lakhs',
      slots: '1–2 Strategic Slots',
      accent: 'amber',
      benefits: [
        '"Powered By [Partner]" lockup across core campaign communication',
        'High-visibility secondary branding across festival precincts & entry portals',
        'Stage-level branding across key performance zones',
        'Integrated digital marketing campaign & creator collaboration tags',
        'Dedicated brand activation footprint in high-footfall pedestrian zone',
      ],
      culturalSafeguard: 'Branding balanced cleanly against heritage motifs.',
    },
    {
      name: 'Associate Sponsors',
      investment: 'NPR 5–10 Lakhs',
      slots: 'Target 3–5 Partners',
      accent: 'crimson',
      benefits: [
        'Official Associate Partner logo placement across site signage & press backdrops',
        'Media & PR acknowledgement across digital campaign rollouts',
        'Festival-wide screen loops between stage changeovers',
        'Promotional sampling or booth activation rights in the Brand Zone',
      ],
      culturalSafeguard: 'Aligned with tourism, hospitality, fintech, or lifestyle categories.',
    },
    {
      name: 'Stage Sponsors',
      investment: 'NPR 5 Lakhs / Stage',
      slots: '5 Stage Slots (1 per Stage)',
      accent: 'charcoal',
      benefits: [
        'Dedicated naming rights to 1 of the 5 curated stages (e.g., Acoustic, Electronic, Street)',
        'Custom architectural stage wings, DJ/MC mentions & side-scrim branding',
        'Targeted audience alignment with specific musical & cultural genres',
        'Digital highlight reel & stage-specific social content integration',
      ],
      culturalSafeguard: 'Cultural Heritage Stage branding remains strictly respectful & unobtrusive.',
    },
  ] satisfies SponsorshipTier[],

  pnlSummary: {
    govFundedExpenditure: 11000000,
    govFundedExpenditureLabel: 'NPR 1,10,00,000',
    additionalCommercialRevenue: 13000000,
    additionalCommercialRevenueLabel: 'NPR 1,30,00,000',
    additionalCommercialExpenses: 0,
    additionalCommercialExpensesLabel: 'NPR 0 (Preliminary Assumption)',
    potentialCommercialSurplus: 13000000,
    potentialCommercialSurplusLabel: 'NPR 1,30,00,000',
    totalEventEconomicValue: 24000000,
    totalEventEconomicValueLabel: 'NPR 2,40,00,000',
    rules: [
      'Government funding (NPR 1,10,00,000) is NOT classified as commercial revenue or organiser profit.',
      'Government-funded expenses are NEVER double-counted as private commercial expenses.',
      'Commercial expenses are assumed at NPR 0 in this preliminary model; actual sponsorship sales, collection, fulfillment, tax, and incremental operational costs may arise.',
      'The NPR 1.30 Crore potential commercial surplus is pre-tax, non-guaranteed, and retention is strictly subject to explicit allowance under the signed government funding agreement.',
      'Any unspent government grant funds will be reconciled and handled strictly according to the government funding agreement.',
    ],
  },

  economicImpact: {
    benefits: [
      'Surges tourist & domestic footfall into Thamel across two high-energy festival days',
      'Drives hotel, boutique stay & backpacker hostel occupancy in Kathmandu',
      'Directly increases table turnover for Thamel restaurants, cafés, and retail shops',
      'Elevates global visibility of Nepal’s diverse ethnic music, dance & living traditions',
      'Generates short-term employment for sound engineers, stagehands, security & performers',
      'Creates immediate stall revenue for local street-food entrepreneurs and craft cooperatives',
      'Showcases emerging Nepali bands, DJs, and youth street artists alongside heritage masters',
      'Attracts regional & international travel media coverage positioning Kathmandu as a festival hub',
    ],
    kpis: [
      { metric: 'Unique Festival Visitors', projected: '20,000 – 30,000', verificationMethod: 'Zone entry clickers & aerial density sampling (Verified Post-Event)' },
      { metric: 'International Tourist Share', projected: '4,500 – 6,500 visitors', verificationMethod: 'NTB/Hotel check-in surveys & Tourism Desk logs (Verified Post-Event)' },
      { metric: 'Participating Local Businesses', projected: '120+ hotels, cafés & shops', verificationMethod: 'TTDC member participation & hospitality partner registry' },
      { metric: 'Artists & Cultural Performers', projected: '60+ acts / 250+ performers', verificationMethod: 'Signed artist rosters & stage call-sheets across 5 stages' },
      { metric: 'Local Food & Craft Vendors', projected: '50–70 curated stalls', verificationMethod: 'Vendor permit ledger & municipal sanitation compliance checks' },
      { metric: 'Commercial Sponsorship Target', projected: 'NPR 1,30,00,000 (Target)', verificationMethod: 'Executed sponsor contracts & commercial bank audit (Not guaranteed)' },
      { metric: 'Digital & Social Impressions', projected: '5M+ campaign impressions', verificationMethod: 'Platform analytics across IG, TikTok, FB & YouTube' },
      { metric: 'Earned Media & Press Coverage', projected: '35+ national & travel outlets', verificationMethod: 'Press clipping dossier, TV/radio logs & post-event media report' },
      { metric: 'Visitor & Safety Satisfaction', projected: '90%+ positive rating / Zero major incidents', verificationMethod: 'Post-event QR intercept surveys & KMC/Police Command log' },
    ],
  },

  marketingStrategy: {
    primarySlogan: 'ONE THAMEL. FIVE STAGES. COUNTLESS CULTURES.',
    supportingMessages: [
      'Celebrate Nepal',
      'Celebrate Culture',
      'Music Beyond Borders',
      'One City. One Carnival.',
    ],
    channels: [
      {
        pillar: 'Digital & Creator Engine',
        items: [
          'Instagram & TikTok vertical teaser campaigns highlighting the 5 stages',
          'Facebook event hubs and geo-targeted Kathmandu/Pokhara/India travel ads',
          'YouTube artist spotlights & behind-the-scenes cultural rehearsal mini-docs',
          'Coordinated Nepali creator & travel-vlogger wave counting down to Carnival Day',
        ],
      },
      {
        pillar: 'National & International Media',
        items: [
          'Official Kathmandu Press Conference announcing the festival & solidarity theme',
          'Television & FM radio countdown partnerships across Kathmandu Valley',
          'Print & digital features in leading Nepali dailies and regional travel magazines',
          'International travel-press briefing kit distributed via tourism desks',
        ],
      },
      {
        pillar: 'Grassroots Tourism Network',
        items: [
          'In-lobby posters & QR schedules across 100+ Thamel hotels and hostels',
          'Co-branded festival itineraries shared via trekking & travel agencies',
          'Nepal Tourism Board digital information counters & airport arrival screens (subject to NTB)',
          'Expats, cultural institutes & university student ambassador outreach',
        ],
      },
    ],
  },

  safetyOperations: [
    { domain: 'Kathmandu Metropolitan City (KMC)', detail: 'Single-window municipal permit coordination, ward-level alignment & heritage precinct clearance.' },
    { domain: 'Public-Space Permissions', detail: 'Written authorization prior to any street pedestrianization, stage erection, or public plaza usage.' },
    { domain: 'Police & Traffic Coordination', detail: 'Joint deployment plan with Nepal Police & Metropolitan Traffic Police for perimeter diversions.' },
    { domain: 'Crowd Management & Capacity', detail: 'Zoned ingress/egress counters, one-way pedestrian loops, and anti-crush barricading around Stage 1.' },
    { domain: 'Emergency Evacuation', detail: 'Minimum 3m unobstructed central emergency lane and marked illuminated exit corridors.' },
    { domain: 'Medical Response', detail: 'Two staffed first-aid stations with EMT teams and dedicated ambulance standby bays.' },
    { domain: 'Fire Safety', detail: 'Mandatory ABC/CO2 extinguishers at every stage, generator enclosure, and food stall.' },
    { domain: 'Noise & Curfew Compliance', detail: 'Decibel monitoring and directional PA steering strictly respecting KMC evening sound cut-offs.' },
    { domain: 'Sanitation & Waste Management', detail: 'Segregated dry/wet waste stations, mobile toilets, and overnight cleaning brigades.' },
    { domain: 'Insurance & Public Liability', detail: 'Comprehensive event public liability, crew safety, and equipment risk coverage.' },
    { domain: 'Food Vendor Regulation', detail: 'Hygiene inspection, clean water sourcing, and LPG cylinder safety audits for all food kiosks.' },
    { domain: 'Stage Structural Safety', detail: 'Engineer-certified truss load sign-off, wind bracing, and weather-stop protocols.' },
    { domain: 'Central Command Centre', detail: 'Joint agency desk integrating security leads, stage managers, medical, and CCTV feeds.' },
  ],

  organisationalStructure: [
    { department: 'Event Director', responsibility: 'Overall executive leadership, government liaison & final sign-off' },
    { department: 'Production Director', responsibility: 'Five-stage design, rigging, sound, lighting & power engineering' },
    { department: 'Artist Management', responsibility: 'Headline bands, cultural troupes, DJs, indie & street rosters' },
    { department: 'Sponsorship Director', responsibility: 'Title, Powered-by, Associate & Stage commercial partnerships' },
    { department: 'Marketing Director', responsibility: '60-day digital campaign, PR press conferences & tourism outreach' },
    { department: 'Operations Manager', responsibility: 'Vendor zoning, F&B regulation, sanitation & site logistics' },
    { department: 'Security Coordinator', responsibility: 'Police liaison, marshal deployment, crowd flow & evacuation' },
    { department: 'Finance Manager', responsibility: 'Ring-fenced grant accounting, VAT invoicing & post-event audit' },
    { department: 'Cultural Committee', responsibility: 'Ethnic authenticity, heritage curation & Zenz solidarity alignment' },
  ],

  coordinationCouncil: [
    'Kathmandu Metropolitan City (KMC) Representatives',
    'Nepal Tourism Board (NTB) Tourism Liaison',
    'Thamel Tourism Development Council (TTDC) & Business Reps',
    'Cultural & Ethnic Heritage Advisors',
    'District Security & Traffic Police Liaison Officers',
  ],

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
      marketingFocus: 'Brand identity lockup, teaser visual assets & press kit drafting.',
    },
    {
      window: 'Days 8–20',
      title: 'Approvals, Grant Release & Commercial Outreach',
      tasks: [
        'Secure written municipal & public-space permissions',
        'Execute funding agreement & trigger 80% Pre-Event grant release (NPR 88L)',
        'Pitch Title, Powered-by, Associate & Stage sponsorships',
        'Open commercial negotiations with headline artists & cultural ensembles',
      ],
      marketingFocus: 'Save-the-date teasers & hotel/travel-agency partner onboarding.',
    },
    {
      window: 'Days 21–35',
      title: 'Contracts, Technical Lock & Vendor Curation',
      tasks: [
        'Sign artist, DJ, folk ensemble & street-culture performer contracts',
        'Confirm sound, lighting, LED & silent power production vendors',
        'Open and vet Food Festival, Handicraft & Tourism Zone vendor registrations',
        'Complete engineer-reviewed structural, fire & medical operations plan',
      ],
      marketingFocus: 'Media partner lock-in, influencer wave seeding & solidarity storytelling.',
    },
    {
      window: 'Days 36–50',
      title: 'Full Campaign Launch & Operational Readiness',
      tasks: [
        'Host official Press Conference with stakeholders & cultural leaders',
        'Roll out 5-stage lineup announcements across Instagram, TikTok, TV & Print',
        'Distribute hotel lobby QR maps & international traveler advisories',
        'Conduct marshal briefings, vendor safety workshops & police table-top drill',
      ],
      marketingFocus: 'Daily artist countdowns, stage reels, geo-targeted ads & PR interviews.',
    },
    {
      window: 'Days 51–60',
      title: 'Load-In, Safety Audits & Festival Execution',
      tasks: [
        'Stage rigging, power load-in, acoustic calibration & brand booth build (Days 51–56)',
        'Joint KMC, fire & structural engineer pre-opening safety sign-off (Day 57)',
        'Full technical soundchecks & cultural ensemble rehearsals (Day 58)',
        'Two-Day THAMEL CARNIVAL Live Execution & post-event cleanup (Days 59–60)',
      ],
      marketingFocus: 'Live multi-stage social coverage, creator pods & immediate highlight reel.',
    },
  ] satisfies TimelinePhase[],

  longTermVision: [
    { year: 'Year 1', milestone: 'Establish THAMEL CARNIVAL as Kathmandu’s landmark free-access, multi-stage cultural & solidarity festival.' },
    { year: 'Year 2', milestone: 'Expand national artist representation, regional provincial troupes, and Nepal Tourism Board package partnerships.' },
    { year: 'Year 3', milestone: 'Launch international cultural exchange collaborations welcoming South Asian & global world-music collectives.' },
    { year: 'Year 4', milestone: 'Scale multi-year international brand sponsorships, driving higher commercial self-sustainability.' },
    { year: 'Year 5', milestone: 'Cement THAMEL CARNIVAL as an internationally recognized annual cultural & tourism festival on the global calendar.' },
  ],

  finalClosing: {
    headline: 'THAMEL CARNIVAL IS MORE THAN A MUSIC FESTIVAL.',
    subheadline: 'IT IS A CELEBRATION OF NEPAL’S CULTURE, TOURISM, MUSIC, COMMUNITY AND UNITY.',
    tagline: 'ONE THAMEL. FIVE STAGES. COUNTLESS CULTURES.',
    requestNote:
      'Funmedia respectfully submits this 22-page blueprint for formal consideration of the NPR 1.10 Crore Government Production Grant (80% Pre-Event NPR 88 Lakhs / 20% Post-Event NPR 22 Lakhs within 15 working days of report acceptance), pledging transparent execution, audited expenditure reporting, and a safe, unforgettable cultural showcase for Kathmandu.',
  },
} as const;
