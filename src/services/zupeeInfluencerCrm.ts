import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export const COLLECTION_NAME = 'zupeeInfluencers';
export const CAMPAIGN_CODE = 'FM-ZUPEE-INF-2026';
export const PUBLIC_WORKSPACE_OWNER_ID = 'public-workspace';

export const INFLUENCER_TIERS = ['Nano', 'Micro', 'Upper Micro', 'Mid-tier'] as const;
export type InfluencerTier = (typeof INFLUENCER_TIERS)[number];

export const CAMPAIGN_STAGES = [
  'Shortlisted',
  'Client Approved',
  'Briefed',
  'In Production',
  'In Review',
  'Published',
  'Completed',
] as const;
export type CampaignStage = (typeof CAMPAIGN_STAGES)[number];

export const PAYMENT_STATUSES = ['Pending', 'Partial', 'Paid'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const LIST_SECTIONS = ['research', 'tracking'] as const;
export type InfluencerListSection = (typeof LIST_SECTIONS)[number];

export const INFLUENCER_CATEGORIES = [
  'Dance',
  'Entertainment',
  'Sports & Athletics',
  'Fitness & Gym',
  'Adventure & Outdoor',
  'Wellness & Nutrition',
  'General',
] as const;
export type InfluencerCategory = (typeof INFLUENCER_CATEGORIES)[number];

export type RgbColor = readonly [number, number, number];

export interface CategoryStyle {
  label: InfluencerCategory;
  /** True when the category should be visually color-coded. General stays uncoded. */
  coded: boolean;
  /** Tailwind classes for non-coded or color-coded badge display. */
  badgeClass: string;
  /** Dot/swatch class for legend indicators. */
  dotClass: string;
  /** PDF RGB colors (unused when coded is false). */
  pdfText: RgbColor;
  pdfFill: RgbColor;
  pdfBorder: RgbColor;
}

export const CATEGORY_STYLE_MAP: Record<InfluencerCategory, CategoryStyle> = {
  Dance: {
    label: 'Dance',
    coded: true,
    badgeClass: 'border-[#F472B6] bg-[#FCE7F3] text-[#BE185D]',
    dotClass: 'bg-[#BE185D]',
    pdfText: [190, 24, 93],
    pdfFill: [252, 231, 243],
    pdfBorder: [244, 114, 182],
  },
  Entertainment: {
    label: 'Entertainment',
    coded: true,
    badgeClass: 'border-[#A78BFA] bg-[#EDE9FE] text-[#6D28D9]',
    dotClass: 'bg-[#6D28D9]',
    pdfText: [109, 40, 217],
    pdfFill: [237, 233, 254],
    pdfBorder: [167, 139, 250],
  },
  'Sports & Athletics': {
    label: 'Sports & Athletics',
    coded: true,
    badgeClass: 'border-[#60A5FA] bg-[#DBEAFE] text-[#1D4ED8]',
    dotClass: 'bg-[#1D4ED8]',
    pdfText: [29, 78, 216],
    pdfFill: [219, 234, 254],
    pdfBorder: [96, 165, 250],
  },
  'Fitness & Gym': {
    label: 'Fitness & Gym',
    coded: true,
    badgeClass: 'border-[#34D399] bg-[#D1FAE5] text-[#047857]',
    dotClass: 'bg-[#047857]',
    pdfText: [4, 120, 87],
    pdfFill: [209, 250, 229],
    pdfBorder: [52, 211, 153],
  },
  'Adventure & Outdoor': {
    label: 'Adventure & Outdoor',
    coded: true,
    badgeClass: 'border-[#FBBF24] bg-[#FEF3C7] text-[#B45309]',
    dotClass: 'bg-[#B45309]',
    pdfText: [180, 83, 9],
    pdfFill: [254, 243, 199],
    pdfBorder: [251, 191, 36],
  },
  'Wellness & Nutrition': {
    label: 'Wellness & Nutrition',
    coded: true,
    badgeClass: 'border-[#2DD4BF] bg-[#CCFBF1] text-[#0F766E]',
    dotClass: 'bg-[#0F766E]',
    pdfText: [15, 118, 110],
    pdfFill: [204, 251, 241],
    pdfBorder: [45, 212, 191],
  },
  General: {
    label: 'General',
    coded: false,
    badgeClass: 'text-[#524F62]',
    dotClass: '',
    pdfText: [82, 79, 98],
    pdfFill: [255, 255, 255],
    pdfBorder: [255, 255, 255],
  },
};

export function classifyInfluencerCategory(niche: string): InfluencerCategory {
  const text = String(niche ?? '').trim();
  if (!text) return 'General';

  if (/\b(dance|dancer|dancing|choreograph\w*|hip[- ]?hop|b[- ]?boy\w*|zumba|folk dance|contemporary)\b/i.test(text)) {
    return 'Dance';
  }
  if (
    /\b(entertainment|comedy|comedian|stand-?up|actor|actress|acting|cinema|music|singer|rapper|meme\w*|skit\w*|prank\w*|parody|roast|host\w*|emcee|vj|rj|variety|drama|pop culture)\b/i.test(
      text,
    )
  ) {
    return 'Entertainment';
  }
  if (
    /\b(mountaineering|trekking|climbing|alpine|himalaya\w*|expedition|adventure|outdoor|exploration|nature|riding|motovlog\w*)\b/i.test(
      text,
    )
  ) {
    return 'Adventure & Outdoor';
  }
  if (
    /\b(football|cricket|taekwondo|mma|boxing|muay thai|combat|athlete|athletic\w*|marathon|trail running|ultra-trail|running|mountain biking|cycling|mtb|downhill|dirt biking|action sports|gymnastics|hyrox|sports)\b/i.test(
      text,
    )
  ) {
    return 'Sports & Athletics';
  }
  if (/\b(wellness|yoga|pilates|nutrition\w*|healthy habits|exercise science)\b/i.test(text)) {
    return 'Wellness & Nutrition';
  }
  if (
    /\b(fitness|gym|bodybuilding|physique|powerlifting|calisthenics|crossfit|strength|conditioning|fat[- ]?loss|toning|hybrid|personal training|transformation)\b/i.test(
      text,
    )
  ) {
    return 'Fitness & Gym';
  }
  return 'General';
}

export function isDanceOrEntertainment(nicheOrCategory: string): boolean {
  const cat = INFLUENCER_CATEGORIES.includes(nicheOrCategory as InfluencerCategory)
    ? (nicheOrCategory as InfluencerCategory)
    : classifyInfluencerCategory(nicheOrCategory);
  return cat === 'Dance' || cat === 'Entertainment';
}

export const DANCE_ENTERTAINMENT_TARGET_COUNT = 49;
export const DANCE_ENTERTAINMENT_TARGET_PCT = 70;

export function getDanceEntertainmentStats(items: Array<{ niche: string }>) {
  const total = items.length;
  let dance = 0;
  let entertainment = 0;
  for (const item of items) {
    const cat = classifyInfluencerCategory(item.niche);
    if (cat === 'Dance') dance += 1;
    else if (cat === 'Entertainment') entertainment += 1;
  }
  const combined = dance + entertainment;
  const percentage = total > 0 ? Math.round((combined / total) * 1000) / 10 : 0;
  const meetsTarget = total > 0 && combined * 100 >= total * DANCE_ENTERTAINMENT_TARGET_PCT;
  return { total, dance, entertainment, combined, percentage, meetsTarget };
}

export const TIER_CONFIG: Record<
  InfluencerTier,
  { quota: number; defaultFee: number; budgetCap: number; range: string }
> = {
  Nano: { quota: 8, defaultFee: 5000, budgetCap: 40000, range: '2K–10K' },
  Micro: { quota: 12, defaultFee: 8000, budgetCap: 96000, range: '10K–30K' },
  'Upper Micro': { quota: 7, defaultFee: 12000, budgetCap: 84000, range: '30K–75K' },
  'Mid-tier': { quota: 3, defaultFee: 20000, budgetCap: 60000, range: '75K–150K' },
};

export const CAMPAIGN_TARGETS = {
  totalCreators: 30,
  totalPlacements: 90,
  platformQuota: 30,
  creatorPoolNpr: 280000,
  agencyFeeNpr: 150000,
  totalInvestmentNpr: 430000,
  impressionsTarget: 450000,
  uniqueReachMin: 150000,
  uniqueReachMax: 200000,
  includedRevisions: 2,
} as const;

// Verbatim maxLength limits from firebase-blueprint.json
export const FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  nicheMax: 60,
  cityMax: 60,
  handleMax: 80,
  urlMax: 300,
  notesMax: 500,
  maxFee: 500000,
  maxMetric: 50000000,
  maxRevisions: 5,
} as const;

export interface ZupeeInfluencerRecord {
  id: string;
  ownerId: string;
  campaignCode: string;
  name: string;
  niche: string;
  city: string;
  tier: InfluencerTier;
  followers: number;
  instagramHandle: string;
  facebookHandle: string;
  tiktokHandle: string;
  agreedFee: number;
  adjustedFee: number;
  listSection: InfluencerListSection;
  stage: CampaignStage;
  revisionsUsed: number;
  legalCleared: boolean;
  igPublished: boolean;
  fbPublished: boolean;
  ttPublished: boolean;
  igUrl: string;
  fbUrl: string;
  ttUrl: string;
  views: number;
  impressions: number;
  reach: number;
  engagements: number;
  paymentStatus: PaymentStatus;
  notes: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ZupeeInfluencerInput {
  name: string;
  niche: string;
  city: string;
  tier: InfluencerTier;
  followers: number;
  instagramHandle: string;
  facebookHandle: string;
  tiktokHandle: string;
  agreedFee: number;
  adjustedFee?: number;
  listSection?: InfluencerListSection;
  stage: CampaignStage;
  revisionsUsed: number;
  legalCleared: boolean;
  igPublished: boolean;
  fbPublished: boolean;
  ttPublished: boolean;
  igUrl: string;
  fbUrl: string;
  ttUrl: string;
  views: number;
  impressions: number;
  reach: number;
  engagements: number;
  paymentStatus: PaymentStatus;
  notes: string;
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function cleanStr(val: string, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function cleanUrl(val: string): string {
  const trimmed = cleanStr(val, FIELD_LIMITS.urlMax);
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`.slice(0, FIELD_LIMITS.urlMax);
}

export function sanitizeInfluencerInput(input: ZupeeInfluencerInput): ZupeeInfluencerInput {
  const tier: InfluencerTier = INFLUENCER_TIERS.includes(input.tier) ? input.tier : 'Micro';
  const stage: CampaignStage = CAMPAIGN_STAGES.includes(input.stage)
    ? input.stage
    : 'Shortlisted';
  const paymentStatus: PaymentStatus = PAYMENT_STATUSES.includes(input.paymentStatus)
    ? input.paymentStatus
    : 'Pending';

  const agreedFee = clampInt(Number(input.agreedFee), 0, FIELD_LIMITS.maxFee);
  const adjustedFee =
    input.adjustedFee !== undefined && Number.isFinite(Number(input.adjustedFee))
      ? clampInt(Number(input.adjustedFee), 0, FIELD_LIMITS.maxFee)
      : agreedFee;
  const listSection: InfluencerListSection = LIST_SECTIONS.includes(
    input.listSection as InfluencerListSection,
  )
    ? (input.listSection as InfluencerListSection)
    : 'research';

  return {
    name: cleanStr(input.name, FIELD_LIMITS.nameMax),
    niche: cleanStr(input.niche || 'Fitness & Lifestyle', FIELD_LIMITS.nicheMax),
    city: cleanStr(input.city || 'Kathmandu', FIELD_LIMITS.cityMax),
    tier,
    followers: clampInt(Number(input.followers), 0, FIELD_LIMITS.maxMetric),
    instagramHandle: cleanStr(input.instagramHandle, FIELD_LIMITS.handleMax),
    facebookHandle: cleanStr(input.facebookHandle, FIELD_LIMITS.handleMax),
    tiktokHandle: cleanStr(input.tiktokHandle, FIELD_LIMITS.handleMax),
    agreedFee,
    adjustedFee,
    listSection,
    stage,
    revisionsUsed: clampInt(Number(input.revisionsUsed), 0, FIELD_LIMITS.maxRevisions),
    legalCleared: Boolean(input.legalCleared),
    igPublished: Boolean(input.igPublished),
    fbPublished: Boolean(input.fbPublished),
    ttPublished: Boolean(input.ttPublished),
    igUrl: cleanUrl(input.igUrl),
    fbUrl: cleanUrl(input.fbUrl),
    ttUrl: cleanUrl(input.ttUrl),
    views: clampInt(Number(input.views), 0, FIELD_LIMITS.maxMetric),
    impressions: clampInt(Number(input.impressions), 0, FIELD_LIMITS.maxMetric),
    reach: clampInt(Number(input.reach), 0, FIELD_LIMITS.maxMetric),
    engagements: clampInt(Number(input.engagements), 0, FIELD_LIMITS.maxMetric),
    paymentStatus,
    notes: cleanStr(input.notes, FIELD_LIMITS.notesMax),
  };
}

export function validateInfluencerInput(input: ZupeeInfluencerInput): string | null {
  const s = sanitizeInfluencerInput(input);
  if (s.name.length < FIELD_LIMITS.nameMin) {
    return 'Creator name must be at least 2 characters.';
  }
  if (!s.niche) {
    return 'Please specify a content niche (e.g., Fitness, Sports, Lifestyle).';
  }
  if (!s.city) {
    return 'Please specify a city in Nepal.';
  }
  const urlChecks: Array<[string, string]> = [
    ['Instagram URL', s.igUrl],
    ['Facebook URL', s.fbUrl],
    ['TikTok URL', s.ttUrl],
  ];
  for (const [label, url] of urlChecks) {
    if (url && !/^https?:\/\/.+/.test(url)) {
      return `${label} must start with http:// or https://.`;
    }
  }
  return null;
}

function toMs(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (value && typeof value === 'object' && 'toMillis' in value) {
    const fn = (value as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  return Date.now();
}

export function subscribeToInfluencers(
  onData: (records: ZupeeInfluencerRecord[]) => void,
  onError: (err: Error) => void,
): () => void {
  const colRef = collection(db, COLLECTION_NAME);
  const q = query(colRef, where('campaignCode', '==', CAMPAIGN_CODE), limit(150));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ZupeeInfluencerRecord[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          ownerId: String(d.ownerId ?? PUBLIC_WORKSPACE_OWNER_ID),
          campaignCode: String(d.campaignCode ?? CAMPAIGN_CODE),
          name: String(d.name ?? ''),
          niche: String(d.niche ?? ''),
          city: String(d.city ?? ''),
          tier: (INFLUENCER_TIERS.includes(d.tier) ? d.tier : 'Micro') as InfluencerTier,
          followers: Number(d.followers ?? 0),
          instagramHandle: String(d.instagramHandle ?? ''),
          facebookHandle: String(d.facebookHandle ?? ''),
          tiktokHandle: String(d.tiktokHandle ?? ''),
          agreedFee: Number(d.agreedFee ?? 0),
          adjustedFee:
            d.adjustedFee !== undefined && Number.isFinite(Number(d.adjustedFee))
              ? Number(d.adjustedFee)
              : Number(d.agreedFee ?? 0),
          listSection: (d.listSection === 'tracking' ? 'tracking' : 'research') as InfluencerListSection,
          stage: (CAMPAIGN_STAGES.includes(d.stage) ? d.stage : 'Shortlisted') as CampaignStage,
          revisionsUsed: Number(d.revisionsUsed ?? 0),
          legalCleared: Boolean(d.legalCleared),
          igPublished: Boolean(d.igPublished),
          fbPublished: Boolean(d.fbPublished),
          ttPublished: Boolean(d.ttPublished),
          igUrl: String(d.igUrl ?? ''),
          fbUrl: String(d.fbUrl ?? ''),
          ttUrl: String(d.ttUrl ?? ''),
          views: Number(d.views ?? 0),
          impressions: Number(d.impressions ?? 0),
          reach: Number(d.reach ?? 0),
          engagements: Number(d.engagements ?? 0),
          paymentStatus: (PAYMENT_STATUSES.includes(d.paymentStatus)
            ? d.paymentStatus
            : 'Pending') as PaymentStatus,
          notes: String(d.notes ?? ''),
          createdAtMs: toMs(d.createdAt),
          updatedAtMs: toMs(d.updatedAt),
        };
      });
      items.sort((a, b) => {
        const aBackup = isBackupCreator(a) ? 1 : 0;
        const bBackup = isBackupCreator(b) ? 1 : 0;
        if (aBackup !== bBackup) return aBackup - bBackup;
        if (b.followers !== a.followers) return b.followers - a.followers;
        return b.createdAtMs - a.createdAtMs;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createInfluencer(input: ZupeeInfluencerInput): Promise<string> {
  const sanitized = sanitizeInfluencerInput(input);
  const ref = doc(collection(db, COLLECTION_NAME));
  try {
    await setDoc(ref, {
      ...sanitized,
      ownerId: PUBLIC_WORKSPACE_OWNER_ID,
      campaignCode: CAMPAIGN_CODE,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_NAME}/${ref.id}`);
  }
}

export async function createInfluencersBulk(
  inputs: ZupeeInfluencerInput[],
): Promise<{ added: number }> {
  if (inputs.length === 0) return { added: 0 };

  const CHUNK_SIZE = 200;
  let added = 0;

  for (let i = 0; i < inputs.length; i += CHUNK_SIZE) {
    const chunk = inputs.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const input of chunk) {
      const sanitized = sanitizeInfluencerInput(input);
      const ref = doc(collection(db, COLLECTION_NAME));
      batch.set(ref, {
        ...sanitized,
        ownerId: PUBLIC_WORKSPACE_OWNER_ID,
        campaignCode: CAMPAIGN_CODE,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      added += chunk.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, COLLECTION_NAME);
    }
  }

  return { added };
}

export async function updateInfluencerFull(
  id: string,
  input: ZupeeInfluencerInput,
): Promise<void> {
  const sanitized = sanitizeInfluencerInput(input);
  const ref = doc(db, COLLECTION_NAME, id);
  try {
    await updateDoc(ref, {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${id}`);
  }
}

export async function patchInfluencerWorkflow(
  id: string,
  patch: Partial<
    Pick<
      ZupeeInfluencerInput,
      | 'stage'
      | 'revisionsUsed'
      | 'legalCleared'
      | 'paymentStatus'
      | 'notes'
      | 'listSection'
      | 'agreedFee'
      | 'adjustedFee'
    >
  >,
): Promise<void> {
  const ref = doc(db, COLLECTION_NAME, id);
  try {
    await updateDoc(ref, {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${id}`);
  }
}

export async function patchInfluencerDeliverables(
  id: string,
  patch: Partial<
    Pick<
      ZupeeInfluencerInput,
      | 'igPublished'
      | 'fbPublished'
      | 'ttPublished'
      | 'igUrl'
      | 'fbUrl'
      | 'ttUrl'
      | 'views'
      | 'impressions'
      | 'reach'
      | 'engagements'
    >
  >,
): Promise<void> {
  const ref = doc(db, COLLECTION_NAME, id);
  try {
    await updateDoc(ref, {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${id}`);
  }
}

export async function deleteInfluencerRecord(id: string): Promise<void> {
  const ref = doc(db, COLLECTION_NAME, id);
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${id}`);
  }
}

function buildShortlistEntry(
  partial: Pick<
    ZupeeInfluencerInput,
    'name' | 'niche' | 'city' | 'tier' | 'followers' | 'instagramHandle' | 'agreedFee' | 'notes'
  >,
): ZupeeInfluencerInput {
  return {
    ...partial,
    facebookHandle: '',
    tiktokHandle: '',
    stage: 'Shortlisted',
    revisionsUsed: 0,
    legalCleared: false,
    igPublished: false,
    fbPublished: false,
    ttPublished: false,
    igUrl: '',
    fbUrl: '',
    ttUrl: '',
    views: 0,
    impressions: 0,
    reach: 0,
    engagements: 0,
    paymentStatus: 'Pending',
  };
}

/**
 * 30 real, researched Nepal PRIMARY creators matching the Zupee Nepal Agreement
 * tier quotas (NPR 280,000 creator pool) with EXACT 70.0% Dance & Entertainment share:
 * - Dance (11) + Entertainment (10) = 21 creators (70.0%)
 * - Sports, Fitness, Adventure, Wellness & General (uncoded) = 9 creators (30.0%)
 * - Mid-tier (75K–150K): 3 creators @ NPR 20,000 = NPR 60,000
 * - Upper Micro (30K–75K): 7 creators @ NPR 12,000 = NPR 84,000
 * - Micro (10K–30K): 12 creators @ NPR 8,000 = NPR 96,000
 * - Nano (2K–10K): 8 creators @ NPR 5,000 = NPR 40,000
 */
export const CURATED_NEPAL_ROSTER: ZupeeInfluencerInput[] = [
  // --- Mid-tier (3 creators · 75K–150K · NPR 20,000 each · 2 D&E + 1 Fitness) ---
  buildShortlistEntry({
    name: 'Sushil Shrestha',
    niche: 'Strength Training & Active Lifestyle',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 142900,
    instagramHandle: '@sushilshresthaofficial',
    agreedFee: 20000,
    notes: 'Fitness enthusiast sharing strength workouts and active lifestyle content in Nepal.',
  }),
  buildShortlistEntry({
    name: 'NAJ Entertainment',
    niche: 'Comedy Skits & Entertainment',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 125000,
    instagramHandle: '@najnepal',
    agreedFee: 20000,
    notes: 'Localized Nepali humor and comedy skit entertainment hub; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Aashma Bishwokarma',
    niche: 'Dance & Choreography',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 120000,
    instagramHandle: '@aashma_bishwokarma_official',
    agreedFee: 20000,
    notes: 'Cartoonz Crew dancer and choreographer; verify live IG follower count on outreach.',
  }),

  // --- Upper Micro (7 creators · 30K–75K · NPR 12,000 each · 5 D&E + 2 Sports) ---
  buildShortlistEntry({
    name: 'Sushant Khatri',
    niche: 'Lyrical Hip-Hop & Dance',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 72000,
    instagramHandle: '@sushant__khatri',
    agreedFee: 12000,
    notes: 'Internationally recognized Nepali lyrical hip-hop dancer; verify live IG count and tier on outreach.',
  }),
  buildShortlistEntry({
    name: 'Kiran Chemjong',
    niche: 'Football & National Sports',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 70000,
    instagramHandle: '@kc16kiran_chemjong',
    agreedFee: 12000,
    notes: 'Nepal national football team captain and goalkeeper; high nationwide sports credibility.',
  }),
  buildShortlistEntry({
    name: 'Sajan Shrestha',
    niche: 'Stand-Up Comedy & Entertainment',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 65000,
    instagramHandle: '@sajan.shrestha',
    agreedFee: 12000,
    notes: 'Prominent stand-up comedian and digital creator; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Teriya Phounja Magar',
    niche: 'Contemporary & Dance Performance',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 62000,
    instagramHandle: '@teriya_phounja_magar',
    agreedFee: 12000,
    notes: 'Celebrated Nepali dancer and reality TV winner; verify live IG count and tier on outreach.',
  }),
  buildShortlistEntry({
    name: 'Gulshan Jha',
    niche: 'Cricket & Youth Athletics',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 57000,
    instagramHandle: '@gulshanjha_15',
    agreedFee: 12000,
    notes: 'Nepal national cricket team all-rounder with strong Gen-Z cricket fan engagement.',
  }),
  buildShortlistEntry({
    name: 'Vibe & Wave Dance Studio',
    niche: 'Dance Studio & Crew',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 55000,
    instagramHandle: '@vibeandwave',
    agreedFee: 12000,
    notes: 'New Baneshwor dance studio and performance hub; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Suman Karki',
    niche: 'Comedy, Hosting & Entertainment',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 45000,
    instagramHandle: '@suman_karki_official',
    agreedFee: 12000,
    notes: 'Comedian, stage performer, and event host; verify live IG count on outreach.',
  }),

  // --- Micro (12 creators · 10K–30K · NPR 8,000 each · 8 D&E + 4 Other) ---
  buildShortlistEntry({
    name: 'Aayush Shrestha',
    niche: 'Stand-Up Comedy & Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 26000,
    instagramHandle: '@aayush_who',
    agreedFee: 8000,
    notes: 'Observational stand-up comedian on IG & TikTok; verify live IG follower count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Bharat Mani Poudel',
    niche: 'Stand-Up Comedy & Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 25000,
    instagramHandle: '@bharatmanipoudel',
    agreedFee: 8000,
    notes: 'Comedy Champion Season 2 winner and digital performer; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Astroboyz Crew',
    niche: 'B-Boying & Street Dance',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 24000,
    instagramHandle: '@astroboyz_official',
    agreedFee: 8000,
    notes: 'Kathmandu breaking and street-dance crew; verify live IG count and terms on outreach.',
  }),
  buildShortlistEntry({
    name: 'Shabana Khatun',
    niche: 'Women Strength & Fat Loss',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 23300,
    instagramHandle: '@getfitwith.shabana',
    agreedFee: 8000,
    notes: 'Founder of Shabana Fitness Studio; women strength coaching and active lifestyle transformations.',
  }),
  buildShortlistEntry({
    name: 'Ujjwal Rai',
    niche: 'Mountain Adventure & Trekking',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 22800,
    instagramHandle: '@lostinthehimalaya',
    agreedFee: 8000,
    notes: 'Himalayan mountain guide & visual storyteller focused on high-altitude trekking and outdoor sports.',
  }),
  buildShortlistEntry({
    name: 'Comedy Circle',
    niche: 'Stand-Up Comedy & Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 22000,
    instagramHandle: '@comedycircle.np',
    agreedFee: 8000,
    notes: 'Prominent Kathmandu stand-up showcase collective; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Bramand "Tyson" Moktan',
    niche: 'Powerlifting & CrossFit',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 21900,
    instagramHandle: '@tysonmoktann',
    agreedFee: 8000,
    notes: 'Competitive powerlifter and pioneering CrossFit Level-1 strength coach in Nepal.',
  }),
  buildShortlistEntry({
    name: 'Everest Crew',
    niche: 'Breaking & Hip-Hop Dance',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 21500,
    instagramHandle: '@everest_crew',
    agreedFee: 8000,
    notes: 'Pioneering Nepal b-boying and hip-hop crew; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Himesh Panta',
    niche: 'Stand-Up Comedy & Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 20500,
    instagramHandle: '@himeshpanta',
    agreedFee: 8000,
    notes: 'Comedy Champion Season 1 winner and stand-up comic; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Priyana Acharya',
    niche: 'Dance & Performance',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 18500,
    instagramHandle: '@priyana_acharya',
    agreedFee: 8000,
    notes: 'Dancer and performer associated with Cartoonz Crew; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Anjuli Gurung',
    niche: 'Running & Outdoor Lifestyle',
    city: 'Pokhara',
    tier: 'Micro',
    followers: 13100,
    instagramHandle: '@anjuli_i',
    agreedFee: 8000,
    notes: 'Running, outdoor adventure, and storytelling creator with strong Pokhara & youth lifestyle reach.',
  }),
  buildShortlistEntry({
    name: 'Jyoti Thapa',
    niche: 'Zumba, Fitness & Powerlifting',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 13000,
    instagramHandle: '@jjyyoottii3',
    agreedFee: 8000,
    notes: 'Certified fitness & Zumba instructor and competitive powerlifter in Kathmandu.',
  }),

  // --- Nano (8 creators · 2K–10K · NPR 5,000 each · 6 D&E + 2 Other) ---
  buildShortlistEntry({
    name: 'Nep-Gasm',
    niche: 'Comedy & Entertainment Collective',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 9200,
    instagramHandle: '@nepgasm',
    agreedFee: 5000,
    notes: 'Pioneering Kathmandu comedy platform and open-mic hub; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Lokesh Bajgain',
    niche: 'Dance & Choreography',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 8800,
    instagramHandle: '@lokeshbajgain',
    agreedFee: 5000,
    notes: 'Dancer and choreographer associated with Cartoonz Crew; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Rishav Kafle',
    niche: 'Stand-Up Comedy & Entertainment',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 8100,
    instagramHandle: '@rishavkaffle',
    agreedFee: 5000,
    notes: 'Emerging Nepali stand-up comedian from Comedy Champion; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Happy Club Nepal',
    niche: 'Stand-Up & Live Entertainment',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 7500,
    instagramHandle: '@happyclubnep',
    agreedFee: 5000,
    notes: 'Kathmandu live stand-up comedy and open-mic club; verify live IG count on outreach.',
  }),
  buildShortlistEntry({
    name: 'Sumi Shrestha',
    niche: 'Functional Exercise Coaching',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 7100,
    instagramHandle: '@sumi_fitnesscoach',
    agreedFee: 5000,
    notes: 'Certified Corrective Functional Exercise (CFEC) coach and personal trainer.',
  }),
  buildShortlistEntry({
    name: 'Rohit Shah',
    niche: 'Dance & Movement Coaching',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 6400,
    instagramHandle: '@rohit__shah',
    agreedFee: 5000,
    notes: 'Professional Nepali dancer and choreographer; verify live IG count and tier on outreach.',
  }),
  buildShortlistEntry({
    name: 'Sujita Tamang',
    niche: 'Pilates & Yoga Wellness',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 6200,
    instagramHandle: '@pilatespioneersuji',
    agreedFee: 5000,
    notes: 'Pilates educator, certified yoga teacher, and founder of Reform Body Nepal.',
  }),
  buildShortlistEntry({
    name: 'Sushmita Tamang',
    niche: 'Contemporary Dance & Performance',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 8500,
    instagramHandle: '@sushmita_gyaba_tamang',
    agreedFee: 5000,
    notes: 'Acclaimed Nepali contemporary dancer and performer; verify live IG follower count on outreach.',
  }),
];

function normalizeHandleKey(handle: string): string {
  return handle.trim().toLowerCase().replace(/^@+/, '');
}

export function getMissingCuratedCreators(
  existingRecords: ZupeeInfluencerRecord[],
): ZupeeInfluencerInput[] {
  const existingHandles = new Set(
    existingRecords
      .map((r) => normalizeHandleKey(r.instagramHandle))
      .filter((h) => h.length > 0),
  );
  return CURATED_NEPAL_ROSTER.filter(
    (c) => !existingHandles.has(normalizeHandleKey(c.instagramHandle)),
  );
}

export const BACKUP_PREFIX = '[BACKUP]';

export function isBackupCreator(record: { notes: string }): boolean {
  return record.notes.trimStart().startsWith(BACKUP_PREFIX);
}

export function stripBackupTag(notes: string): string {
  return notes.trimStart().replace(/^\[BACKUP\]\s*/i, '').trim();
}

export function addBackupTag(notes: string): string {
  const clean = stripBackupTag(notes);
  const tagged = clean ? `${BACKUP_PREFIX} ${clean}` : BACKUP_PREFIX;
  return tagged.slice(0, FIELD_LIMITS.notesMax);
}

function buildBackupShortlistEntry(
  partial: Pick<
    ZupeeInfluencerInput,
    'name' | 'niche' | 'city' | 'tier' | 'followers' | 'instagramHandle' | 'agreedFee' | 'notes'
  >,
): ZupeeInfluencerInput {
  return buildShortlistEntry({
    ...partial,
    notes: addBackupTag(partial.notes),
  });
}

/**
 * 40 real, researched Nepal BACKUP creators (Clause 4.3 replacement pool)
 * with zero overlap against the 30 Primary creators — EXACT 70.0% Dance & Entertainment share:
 * - Dance (13) + Entertainment (15) = 28 backup creators (70.0%)
 * - Sports, Fitness, Adventure, Wellness & General (uncoded) = 12 backup creators (30.0%)
 * Combined Master Directory: 70 creators total · 49 Dance & Entertainment (70.0%) · 21 Other (30.0%).
 */
export const CURATED_NEPAL_BACKUP_ROSTER: ZupeeInfluencerInput[] = [
  // --- Backup Mid-tier (4 creators · 75K–150K · 3 D&E + 1 Sports) ---
  buildBackupShortlistEntry({
    name: 'Meme Nepal',
    niche: 'Comedy, Memes & Entertainment',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 150000,
    instagramHandle: '@memenepal',
    agreedFee: 20000,
    notes: 'High-reach viral humor and entertainment page; confirm live tier details on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Cartoonz Crew',
    niche: 'Hip-Hop & Street Dance',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 140000,
    instagramHandle: '@cartoonzcrew',
    agreedFee: 20000,
    notes: 'Pioneering Kathmandu street dance crew; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Comedy Champion Nepal',
    niche: 'Comedy Show & Entertainment',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 132000,
    instagramHandle: '@comedychampionnepal',
    agreedFee: 20000,
    notes: 'Flagship Nepali comedy reality showcase page; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Sompal Kami',
    niche: 'Cricket & National Sports',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 128000,
    instagramHandle: '@sompal_kami10',
    agreedFee: 20000,
    notes: 'Nepal national cricket team fast bowler; strong youth sports following nationwide.',
  }),

  // --- Backup Upper Micro (12 creators · 30K–75K · 8 D&E + 4 Other) ---
  buildBackupShortlistEntry({
    name: 'Kedar Prasad Ghimire',
    niche: 'Comedy Acting & Entertainment',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 71000,
    instagramHandle: '@kedar_prasad_ghimire',
    agreedFee: 12000,
    notes: 'Veteran Nepali comedic actor and entertainer; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Rahul Shah',
    niche: 'Choreography & Dance Studio',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 68000,
    instagramHandle: '@rahulshahofficial',
    agreedFee: 12000,
    notes: 'Founder of Vibe & Wave Dance Studio; confirm live follower count and terms on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Aayush & Abhay (A Square Crew)',
    niche: 'Dance & Comedy Fusion',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 62000,
    instagramHandle: '@asquarecrew',
    agreedFee: 12000,
    notes: 'Family dance and entertainment crew; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'The Foodies Nepal',
    niche: 'Urban Lifestyle & Dining',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 60000,
    instagramHandle: '@thefoodiesnepal',
    agreedFee: 12000,
    notes: 'Popular Kathmandu lifestyle and food review creator page with broad urban reach.',
  }),
  buildBackupShortlistEntry({
    name: 'Rima Bishwokarma',
    niche: 'VJ Hosting & Entertainment',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 59000,
    instagramHandle: '@rimabishwokarma',
    agreedFee: 12000,
    notes: 'Popular Nepali VJ, television host, and stage presenter; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Mingma G (Mingma Gyalje)',
    niche: 'Mountaineering & Endurance',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 55000,
    instagramHandle: '@mingma.g',
    agreedFee: 12000,
    notes: 'Elite Nepali mountaineer and expedition leader; verify live IG follower count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Laure (Ashish Rana)',
    niche: 'Rap Music & Entertainment',
    city: 'Pokhara',
    tier: 'Upper Micro',
    followers: 54000,
    instagramHandle: '@the.laure',
    agreedFee: 12000,
    notes: 'Major Nepali rap artist and youth entertainer; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Apoorwa Kshitiz Singh',
    niche: 'Stand-Up Comedy & Entertainment',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 49000,
    instagramHandle: '@apoorwakshitizsingh',
    agreedFee: 12000,
    notes: 'Viral stand-up comedian via Comedy Circle; verify live IG follower count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Samarpan Lama',
    niche: 'Contemporary & Hip-Hop Dance',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 52000,
    instagramHandle: '@iamsamarpan77',
    agreedFee: 12000,
    notes: "India's Best Dancer Season 3 winner and Nepali dancer; verify live IG count and tier on outreach.",
  }),
  buildBackupShortlistEntry({
    name: 'Anjan Bista',
    niche: 'Football & National Sports',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 48000,
    instagramHandle: '@anjanbista14',
    agreedFee: 12000,
    notes: 'Star forward of Nepal national football team; verify live IG count during outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Mexam Gaudel',
    niche: 'Comedy, Hosting & Entertainment',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 43000,
    instagramHandle: '@mexamgaudel',
    agreedFee: 12000,
    notes: 'Stand-up comedian and Comedy Champion host; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Eisha Megan Acton',
    niche: 'Wellness & Sports Lifestyle',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 40000,
    instagramHandle: '@eisha_megan_acton',
    agreedFee: 12000,
    notes: 'Health, wellness, and active lifestyle creator with urban Nepal audience.',
  }),

  // --- Backup Micro (16 creators · 10K–30K · 12 D&E + 4 Other) ---
  buildBackupShortlistEntry({
    name: 'Saroj Adhikari',
    niche: 'Dance, Choreography & Direction',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 28000,
    instagramHandle: '@saroj_adhikari_official',
    agreedFee: 8000,
    notes: 'Cartoonz Crew co-lead, dancer, and choreographer; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Simpal Kharel',
    niche: 'Digital Entertainment & Video',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 27000,
    instagramHandle: '@simpal_kharel',
    agreedFee: 8000,
    notes: 'Popular Nepali digital creator and video producer; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Wild Ripperz Crew',
    niche: 'Hip-Hop & Breaking Dance',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 26500,
    instagramHandle: '@wildripperz_official',
    agreedFee: 8000,
    notes: 'Internationally acclaimed Nepali hip-hop dance crew; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'The Elements',
    niche: 'Music Band & Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 24500,
    instagramHandle: '@theelementsnepal',
    agreedFee: 8000,
    notes: 'Alternative youth rock band in Nepal; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Kabita Nepali',
    niche: 'Contemporary & Fusion Dance',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 23000,
    instagramHandle: '@kabita_nepali',
    agreedFee: 8000,
    notes: 'Contemporary dancer, choreographer, and reality show judge; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Yabesh Thapa',
    niche: 'Music & Youth Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 22500,
    instagramHandle: '@yabeshthapa',
    agreedFee: 8000,
    notes: 'Popular Nepali acoustic-pop singer-songwriter; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Wangden Sherpa',
    niche: 'Music & Indie Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 21000,
    instagramHandle: '@wangden_sherpa',
    agreedFee: 8000,
    notes: 'Indie singer-songwriter and digital music creator; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Ashmita Shrestha',
    niche: 'Active Lifestyle & Wellness',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 20000,
    instagramHandle: '@_ashmita.shrestha_',
    agreedFee: 8000,
    notes: 'Modeling, self-care, and urban lifestyle creator based in Kathmandu.',
  }),
  buildBackupShortlistEntry({
    name: 'Samir Shrestha',
    niche: 'Music & Indie Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 19500,
    instagramHandle: '@samirshrestha319',
    agreedFee: 8000,
    notes: 'Youth-focused pop singer and digital performer; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Alisha Rai',
    niche: 'Dance, Acting & Modeling',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 22000,
    instagramHandle: '@alisha_rai_official_',
    agreedFee: 8000,
    notes: 'Popular Nepali dancer, model, and music-video performer; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Samde Sherpa',
    niche: 'High-Altitude Trekking',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 18000,
    instagramHandle: '@samdesherpa_',
    agreedFee: 8000,
    notes: 'Veteran Himalayan trekking guide and outdoor photographer covering Mustang & Everest.',
  }),
  buildBackupShortlistEntry({
    name: 'Kanchan "Kay" Dangol',
    niche: 'Bodybuilding & Strength Coach',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 17000,
    instagramHandle: '@kaydangol',
    agreedFee: 8000,
    notes: 'Nepali bodybuilder, motivational coach, and certified trainer focusing on athletic conditioning.',
  }),
  buildBackupShortlistEntry({
    name: 'Unique Dance Academy',
    niche: 'Contemporary & Dance Covers',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 16500,
    instagramHandle: '@unique_dance_academy',
    agreedFee: 8000,
    notes: 'Kathmandu training academy for contemporary and commercial dance; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Bkey Agrawal',
    niche: 'Stand-Up Comedy & Entertainment',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 15500,
    instagramHandle: '@bkeyagrawal',
    agreedFee: 8000,
    notes: 'Comedy Champion runner-up and stand-up comic; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Sunmaya Budha',
    niche: 'Ultra-Trail Running',
    city: 'Jumla',
    tier: 'Micro',
    followers: 14500,
    instagramHandle: '@sunmayabudha',
    agreedFee: 8000,
    notes: 'Elite Nepali international ultra-trail runner representing Nepal across Asia mountain races.',
  }),
  buildBackupShortlistEntry({
    name: 'Ashish Malla (AK Dance Studio)',
    niche: 'Commercial Dance & Choreography',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 14000,
    instagramHandle: '@ashishmalla',
    agreedFee: 8000,
    notes: 'Choreographer leading AK Dance Studio commercial routines; verify live IG count on outreach.',
  }),

  // --- Backup Nano (8 creators · 2K–10K · 5 D&E + 3 Other) ---
  buildBackupShortlistEntry({
    name: 'Prisma & Princy Khatiwada',
    niche: 'Dance Reels & Pop Choreography',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 9500,
    instagramHandle: '@prisma_princy',
    agreedFee: 5000,
    notes: 'Popular twin dance-cover creators in Nepal; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Prakash KC',
    niche: 'Hyrox, CrossFit & Hybrid',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 9400,
    instagramHandle: '@prakashkc_fitness_coach',
    agreedFee: 5000,
    notes: 'International Level-4 certified hybrid, functional, and Hyrox trainer in Lazimpat/Thapathali.',
  }),
  buildBackupShortlistEntry({
    name: 'Gambhir Bista',
    niche: 'Film & Commercial Choreography',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 8900,
    instagramHandle: '@gambhirbista',
    agreedFee: 5000,
    notes: 'Veteran Nepali choreographer and reality-show judge; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Uniq Poet',
    niche: 'Rapper & Music Entertainment',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 8600,
    instagramHandle: '@uniqpoet',
    agreedFee: 5000,
    notes: 'Nepali lyricist and rap artist with strong Gen-Z youth following; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Sujan Chapagain',
    niche: 'Folk-Pop Music & Entertainment',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 7800,
    instagramHandle: '@sujanchapagain',
    agreedFee: 5000,
    notes: 'Renowned Nepali folk-pop singer and composer; verify live IG count and tier on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Raza Shrestha',
    niche: 'Outdoor & Street Lifestyle',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 6600,
    instagramHandle: '@razashrestha',
    agreedFee: 5000,
    notes: 'Visual storyteller capturing active street life and outdoor landscapes across Nepal.',
  }),
  buildBackupShortlistEntry({
    name: 'Wu Thangs Dance Studio',
    niche: 'Street Dance & Battle Crew',
    city: 'Pokhara',
    tier: 'Nano',
    followers: 5800,
    instagramHandle: '@wuthangs.dh',
    agreedFee: 5000,
    notes: 'Pokhara and Kathmandu street-dance battle studio; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Laxmi Magar',
    niche: 'Mountain Biking & Cycling',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 4800,
    instagramHandle: '@laxmimagar.official',
    agreedFee: 5000,
    notes: 'South Asian Games gold medalist and multiple-time national XC mountain bike champion.',
  }),
];

async function batchInsertMissingCreators(
  missing: ZupeeInfluencerInput[],
): Promise<number> {
  if (missing.length === 0) return 0;

  const batch = writeBatch(db);
  for (const creator of missing) {
    const sanitized = sanitizeInfluencerInput(creator);
    const ref = doc(collection(db, COLLECTION_NAME));
    batch.set(ref, {
      ...sanitized,
      ownerId: PUBLIC_WORKSPACE_OWNER_ID,
      campaignCode: CAMPAIGN_CODE,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    return missing.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COLLECTION_NAME);
  }
}

export function getMissingBackupCreators(
  existingRecords: ZupeeInfluencerRecord[],
): ZupeeInfluencerInput[] {
  const existingHandles = new Set(
    existingRecords
      .map((r) => normalizeHandleKey(r.instagramHandle))
      .filter((h) => h.length > 0),
  );
  return CURATED_NEPAL_BACKUP_ROSTER.filter(
    (c) => !existingHandles.has(normalizeHandleKey(c.instagramHandle)),
  );
}

export async function loadCuratedNepalRoster(
  existingRecords: ZupeeInfluencerRecord[] = [],
): Promise<number> {
  const missing = getMissingCuratedCreators(existingRecords);
  return batchInsertMissingCreators(missing);
}

export async function loadCuratedBackupRoster(
  existingRecords: ZupeeInfluencerRecord[] = [],
): Promise<number> {
  const missing = getMissingBackupCreators(existingRecords);
  return batchInsertMissingCreators(missing);
}

/**
 * Rebalances the live Firestore workspace to match the curated 70-creator roster
 * (30 Primary + 40 Backup = 70 creators, 49 Dance & Entertainment [70.0%] / 21 Other [30.0%]).
 * Deletes existing campaign records and writes the 70 curated entries in batched commits.
 */
export async function syncCurated50PercentRoster(
  existingRecords: ZupeeInfluencerRecord[],
): Promise<{ removed: number; added: number }> {
  const targetAll: ZupeeInfluencerInput[] = [
    ...CURATED_NEPAL_ROSTER,
    ...CURATED_NEPAL_BACKUP_ROSTER,
  ];
  const ops: Array<
    | { kind: 'delete'; id: string }
    | { kind: 'set'; data: ZupeeInfluencerInput }
  > = [
    ...existingRecords.map((r) => ({ kind: 'delete' as const, id: r.id })),
    ...targetAll.map((data) => ({ kind: 'set' as const, data })),
  ];

  // Stay comfortably under Firestore's 500-op batch limit
  const CHUNK_SIZE = 200;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const chunk = ops.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const op of chunk) {
      if (op.kind === 'delete') {
        batch.delete(doc(db, COLLECTION_NAME, op.id));
      } else {
        const sanitized = sanitizeInfluencerInput(op.data);
        const ref = doc(collection(db, COLLECTION_NAME));
        batch.set(ref, {
          ...sanitized,
          ownerId: PUBLIC_WORKSPACE_OWNER_ID,
          campaignCode: CAMPAIGN_CODE,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, COLLECTION_NAME);
    }
  }

  return { removed: existingRecords.length, added: targetAll.length };
}

function escapeCsvCell(val: string | number | boolean): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function exportInfluencersCsv(records: ZupeeInfluencerRecord[]) {
  const headers = [
    'Name',
    'List Section',
    'Roster Slot',
    'Tier',
    'Niche',
    'City',
    'Followers',
    'Real Price (NPR)',
    'Adjusted Price (NPR)',
    'Price Difference (NPR)',
    'Stage',
    'Revisions Used',
    'IG Handle',
    'IG Published',
    'IG URL',
    'FB Handle',
    'FB Published',
    'FB URL',
    'TikTok Handle',
    'TikTok Published',
    'TikTok URL',
    'Views',
    'Impressions',
    'Unique Reach',
    'Engagements',
    'Payment Status',
    'Notes',
  ];

  const rows = records.map((r) => [
    r.name,
    r.listSection === 'tracking' ? 'Tracking' : 'Research',
    isBackupCreator(r) ? 'Backup' : 'Primary',
    r.tier,
    r.niche,
    r.city,
    r.followers,
    r.agreedFee,
    r.adjustedFee,
    r.agreedFee - r.adjustedFee,
    r.stage,
    r.revisionsUsed,
    r.instagramHandle,
    r.igPublished ? 'Yes' : 'No',
    r.igUrl,
    r.facebookHandle,
    r.fbPublished ? 'Yes' : 'No',
    r.fbUrl,
    r.tiktokHandle,
    r.ttPublished ? 'Yes' : 'No',
    r.ttUrl,
    r.views,
    r.impressions,
    r.reach,
    r.engagements,
    r.paymentStatus,
    stripBackupTag(r.notes),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'zupee-nepal-influencer-tracking-crm.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
