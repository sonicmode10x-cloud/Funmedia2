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

  return {
    name: cleanStr(input.name, FIELD_LIMITS.nameMax),
    niche: cleanStr(input.niche || 'Fitness & Lifestyle', FIELD_LIMITS.nicheMax),
    city: cleanStr(input.city || 'Kathmandu', FIELD_LIMITS.cityMax),
    tier,
    followers: clampInt(Number(input.followers), 0, FIELD_LIMITS.maxMetric),
    instagramHandle: cleanStr(input.instagramHandle, FIELD_LIMITS.handleMax),
    facebookHandle: cleanStr(input.facebookHandle, FIELD_LIMITS.handleMax),
    tiktokHandle: cleanStr(input.tiktokHandle, FIELD_LIMITS.handleMax),
    agreedFee: clampInt(Number(input.agreedFee), 0, FIELD_LIMITS.maxFee),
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
    Pick<ZupeeInfluencerInput, 'stage' | 'revisionsUsed' | 'legalCleared' | 'paymentStatus' | 'notes'>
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
 * 30 real, researched Nepal sports, fitness, athletics & active-lifestyle creators
 * matching the Zupee Nepal Agreement tier quotas and NPR 280,000 creator pool:
 * - Mid-tier (75K–150K): 3 creators @ NPR 20,000 = NPR 60,000
 * - Upper Micro (30K–75K): 7 creators @ NPR 12,000 = NPR 84,000
 * - Micro (10K–30K): 12 creators @ NPR 8,000 = NPR 96,000
 * - Nano (2K–10K): 8 creators @ NPR 5,000 = NPR 40,000
 */
export const CURATED_NEPAL_ROSTER: ZupeeInfluencerInput[] = [
  // --- Mid-tier (3 creators · 75K–150K · NPR 20,000 each) ---
  buildShortlistEntry({
    name: 'Sushil Shrestha',
    niche: 'Strength Training & Active Lifestyle',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 142900,
    instagramHandle: '@sushilshresthaofficial',
    agreedFee: 20000,
    notes: 'Actor & prominent fitness enthusiast sharing strength workouts and active lifestyle content in Nepal.',
  }),
  buildShortlistEntry({
    name: 'Neha Banu',
    niche: 'CrossFit & Functional Fitness',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 132000,
    instagramHandle: '@ne_hane',
    agreedFee: 20000,
    notes: 'CrossFit national champion, activewear & movement creator with strong youth & women sports reach.',
  }),
  buildShortlistEntry({
    name: 'Sukadev Karki',
    niche: 'Calisthenics & Strength Sports',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 110000,
    instagramHandle: '@sukadevkarki',
    agreedFee: 20000,
    notes: 'Founder of NYFA Nepal; fitness educator covering calisthenics, powerlifting, and conditioning.',
  }),

  // --- Upper Micro (7 creators · 30K–75K · NPR 12,000 each) ---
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
    name: 'Palesha Goverdhan',
    niche: 'Taekwondo & Combat Sports',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 48000,
    instagramHandle: '@paleshagoverdhan__',
    agreedFee: 12000,
    notes: 'Paris 2024 Paralympic bronze medalist in para-taekwondo; verify live IG count during outreach.',
  }),
  buildShortlistEntry({
    name: 'Eisha Megan Acton',
    niche: 'Wellness & Sports Lifestyle',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 40000,
    instagramHandle: '@eisha_megan_acton',
    agreedFee: 12000,
    notes: 'Health, wellness, and active lifestyle creator with urban Nepal audience.',
  }),
  buildShortlistEntry({
    name: 'Richard Tamang',
    niche: 'Bodybuilding & Physique',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 36400,
    instagramHandle: '@richard_tamang47',
    agreedFee: 12000,
    notes: 'Competitive physique athlete, fitness model, and Karma Fitness coach.',
  }),
  buildShortlistEntry({
    name: 'Bishwo Ghising',
    niche: 'Exercise Science & Nutrition',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 34600,
    instagramHandle: '@bishwo.ghising',
    agreedFee: 12000,
    notes: 'Sports nutritionist, calisthenics advocate, and online personal trainer (@trainwithbg).',
  }),
  buildShortlistEntry({
    name: 'Mira Rai',
    niche: 'Trail Running & Endurance',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 34400,
    instagramHandle: '@mira.rai',
    agreedFee: 12000,
    notes: 'International skyrunner & National Geographic Adventurer of the Year promoting trail sports in Nepal.',
  }),

  // --- Micro (12 creators · 10K–30K · NPR 8,000 each) ---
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
    name: 'Deba Raj Parajuli',
    niche: 'Competitive Bodybuilding',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 19000,
    instagramHandle: '@sureshdeba',
    agreedFee: 8000,
    notes: 'National bodybuilding champion and international physique competitor based in Kathmandu.',
  }),
  buildShortlistEntry({
    name: 'Julika Pradhan',
    niche: 'Fitness & Active Lifestyle',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 16900,
    instagramHandle: '@julikapradhan',
    agreedFee: 8000,
    notes: 'Fitness, travel, and activewear lifestyle creator (co-founder of @avyra.nepal).',
  }),
  buildShortlistEntry({
    name: 'Sabina Shrestha',
    niche: 'Women Fitness & Toning',
    city: 'Lalitpur',
    tier: 'Micro',
    followers: 16400,
    instagramHandle: '@fitness_with_sabina',
    agreedFee: 8000,
    notes: 'Online women fitness and body-toning coach with high-engagement workout reels.',
  }),
  buildShortlistEntry({
    name: 'Praveen Rana Magar',
    niche: 'Gym & Transformation Coaching',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 15000,
    instagramHandle: '@prana__fitness',
    agreedFee: 8000,
    notes: 'Fitness coach creating gym routines, strength breakdowns, and transformation guides.',
  }),
  buildShortlistEntry({
    name: 'Romika Neupane',
    niche: 'Powerlifting & Strength',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 14000,
    instagramHandle: '@romika_neupane',
    agreedFee: 8000,
    notes: 'Public health professional and one of Nepal top competitive female deadlifters.',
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
  buildShortlistEntry({
    name: 'Rajani Shrestha',
    niche: 'Bodybuilding & Gym Culture',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 12600,
    instagramHandle: '@rajani_stha01',
    agreedFee: 8000,
    notes: 'Competitive female bodybuilder sharing gym workouts and athletic prep content.',
  }),
  buildShortlistEntry({
    name: 'Suraj Dangol',
    niche: 'Strength & Conditioning',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 12000,
    instagramHandle: '@suraj_dgl',
    agreedFee: 8000,
    notes: 'International bodybuilder and online/offline fat-loss and muscle conditioning coach.',
  }),

  // --- Nano (8 creators · 2K–10K · NPR 5,000 each) ---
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
    name: 'Abinash Ghimire',
    niche: 'Natural Bodybuilding',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 5100,
    instagramHandle: '@avinass_ghimire',
    agreedFee: 5000,
    notes: 'Natural bodybuilder and youth physique content creator in Nepal.',
  }),
  buildShortlistEntry({
    name: 'Saprina Shrestha',
    niche: 'Para-Powerlifting & Fitness',
    city: 'Lalitpur',
    tier: 'Nano',
    followers: 5000,
    instagramHandle: '@sappfit',
    agreedFee: 5000,
    notes: 'Personal trainer, group fitness instructor, certified para-powerlifter & founder of Sapp Fitwear.',
  }),
  buildShortlistEntry({
    name: 'Kammal Raz',
    niche: 'Bodybuilding & Gym Training',
    city: 'Pokhara',
    tier: 'Nano',
    followers: 4300,
    instagramHandle: '@kammal_raz',
    agreedFee: 5000,
    notes: 'Award-winning bodybuilder and gym owner/trainer at Rise Fitness, Srijana Chowk, Pokhara.',
  }),
  buildShortlistEntry({
    name: 'Priya Baral',
    niche: 'Healthy Habits & Fitness',
    city: 'Pokhara',
    tier: 'Nano',
    followers: 3600,
    instagramHandle: '@priya__baral',
    agreedFee: 5000,
    notes: 'Healthy lifestyle & 1:1 online fitness coach (@getfit_withpriya) in Pokhara.',
  }),
  buildShortlistEntry({
    name: 'Sauray Guru',
    niche: 'Physique & Fat-Loss Coaching',
    city: 'Hetauda',
    tier: 'Nano',
    followers: 2800,
    instagramHandle: '@saurayguru',
    agreedFee: 5000,
    notes: 'Physique and fat-loss coach targeting working professionals in Hetauda & Bagmati.',
  }),
  buildShortlistEntry({
    name: 'Santosh Shrestha',
    niche: 'Sustainable Fitness Coaching',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 2300,
    instagramHandle: '@imsanstha',
    agreedFee: 5000,
    notes: 'Sustainable training and body transformation creator in Kathmandu.',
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
 * 30 real, researched Nepal BACKUP creators (Clause 4.3 replacement pool)
 * with zero overlap against the 30 Primary creators:
 * - Mid-tier (75K–150K): 3 backup creators @ NPR 20,000
 * - Upper Micro (30K–75K): 7 backup creators @ NPR 12,000
 * - Micro (10K–30K): 12 backup creators @ NPR 8,000
 * - Nano (2K–10K): 8 backup creators @ NPR 5,000
 */
export const CURATED_NEPAL_BACKUP_ROSTER: ZupeeInfluencerInput[] = [
  // --- Backup Mid-tier (3 creators · 75K–150K · NPR 20,000 each) ---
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
  buildBackupShortlistEntry({
    name: 'Kushal Bhurtel',
    niche: 'Cricket & Athletics',
    city: 'Bhairahawa',
    tier: 'Mid-tier',
    followers: 101000,
    instagramHandle: '@kushal_bhurtel14',
    agreedFee: 20000,
    notes: 'Nepal national cricket team opening batter with high reel engagement across Nepal.',
  }),
  buildBackupShortlistEntry({
    name: 'Indu Barma',
    niche: 'Women Cricket & Leadership',
    city: 'Kathmandu',
    tier: 'Mid-tier',
    followers: 90000,
    instagramHandle: '@indu_barma',
    agreedFee: 20000,
    notes: 'Nepal women national cricket team captain; strong sports-lifestyle credibility.',
  }),

  // --- Backup Upper Micro (7 creators · 30K–75K · NPR 12,000 each) ---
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
    name: 'Savya KC (Savya Rides)',
    niche: 'Adventure Riding & Travel',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 50000,
    instagramHandle: '@savya__rides',
    agreedFee: 12000,
    notes: 'Pioneering Nepali female adventure motovlogger covering scenic rides and outdoor lifestyle.',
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
    name: 'Bimal Gharti Magar',
    niche: 'Football & Youth Sports',
    city: 'Nawalparasi',
    tier: 'Upper Micro',
    followers: 45000,
    instagramHandle: '@magarbimalg',
    agreedFee: 12000,
    notes: 'Nepal national football forward; strong grassroots youth football fanbase.',
  }),
  buildBackupShortlistEntry({
    name: 'Dawa Yangzum Sherpa',
    niche: 'Alpine Climbing & Adventure',
    city: 'Kathmandu',
    tier: 'Upper Micro',
    followers: 42000,
    instagramHandle: '@dawayangzumsherpa',
    agreedFee: 12000,
    notes: 'IFMGA mountain guide and international outdoor athlete; verify live IG count on outreach.',
  }),
  buildBackupShortlistEntry({
    name: 'Rajkumar Thapa Magar',
    niche: 'Dirt Biking & Action Sports',
    city: 'Pokhara',
    tier: 'Upper Micro',
    followers: 38000,
    instagramHandle: '@rajkumar_thapa_magar2004',
    agreedFee: 12000,
    notes: 'Dirt bike athlete and adventure motovlogger; verify live IG count during outreach.',
  }),

  // --- Backup Micro (12 creators · 10K–30K · NPR 8,000 each) ---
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
    name: 'CJ Karki',
    niche: 'Outdoor & Adventure Lifestyle',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 16000,
    instagramHandle: '@cj_karki',
    agreedFee: 8000,
    notes: 'Documentary filmmaker and mountain lifestyle storyteller across Nepal.',
  }),
  buildBackupShortlistEntry({
    name: 'Sagar Giri',
    niche: 'Outdoor Exploration & Nature',
    city: 'Chitwan',
    tier: 'Micro',
    followers: 15000,
    instagramHandle: '@sagargiriofficial',
    agreedFee: 8000,
    notes: 'Outdoor nature and conservation visual creator based in Chitwan.',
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
    name: 'Yuki Angdembe',
    niche: 'MMA & Combat Sports',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 13500,
    instagramHandle: '@yuki_angd',
    agreedFee: 8000,
    notes: 'Professional Nepali MMA fighter competing internationally in combat sports.',
  }),
  buildBackupShortlistEntry({
    name: 'Trail Running Nepal',
    niche: 'Running & Marathon Community',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 12500,
    instagramHandle: '@trailrunningnepal',
    agreedFee: 8000,
    notes: 'Community hub organizing Pokhara & Kathmandu trail races and endurance running camps.',
  }),
  buildBackupShortlistEntry({
    name: 'Purnima Shrestha',
    niche: 'Mountaineering & Endurance',
    city: 'Gorkha',
    tier: 'Micro',
    followers: 12100,
    instagramHandle: '@purnima_sth',
    agreedFee: 8000,
    notes: 'Photojournalist and multiple-time Everest & 8,000m summitteer documenting Himalayan climbs.',
  }),
  buildBackupShortlistEntry({
    name: 'Fight Club Nepal',
    niche: 'MMA, Boxing & Muay Thai',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 11500,
    instagramHandle: '@fightclubnepal',
    agreedFee: 8000,
    notes: 'Kathmandu combat sports gym and fighter collective for MMA, Muay Thai, and boxing.',
  }),
  buildBackupShortlistEntry({
    name: 'Sarcasm Football Nepal',
    niche: 'Football & Youth Sports',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 10500,
    instagramHandle: '@sarcasmfootballnepal',
    agreedFee: 8000,
    notes: 'Active Nepali football meme and match-culture community page with strong Gen-Z engagement.',
  }),
  buildBackupShortlistEntry({
    name: 'Parag Limbu',
    niche: 'Youth Fitness & Nutrition',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 10400,
    instagramHandle: '@young_fit_nepal',
    agreedFee: 8000,
    notes: 'ACE Level-4 certified personal trainer, sports nutritionist, and strength coach.',
  }),

  // --- Backup Nano (8 creators · 2K–10K · NPR 5,000 each) ---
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
    name: 'Bikash (Gymedari)',
    niche: 'Powerlifting & Personal Training',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 9100,
    instagramHandle: '@beecash86',
    agreedFee: 5000,
    notes: 'Powerlifting and strength session coach in Kathmandu (@gymedari22).',
  }),
  buildBackupShortlistEntry({
    name: 'Baibhav Paudel',
    niche: 'Fitness & Active Lifestyle',
    city: 'Pokhara',
    tier: 'Nano',
    followers: 8600,
    instagramHandle: '@baibob_paudel',
    agreedFee: 5000,
    notes: 'Pokhara-based entrepreneur and fitness enthusiast active in local outdoor & gym culture.',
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
    name: 'Ashish Gurung',
    niche: 'CrossFit & Gymnastics',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 5500,
    instagramHandle: '@ashishofficial_fitness',
    agreedFee: 5000,
    notes: 'CrossFit Level-3 trainer, gymnastics specialist, and founder of CrossFit NPL (Tripureshwor).',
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
  buildBackupShortlistEntry({
    name: 'Usha Khanal',
    niche: 'Cross-Country Mountain Biking',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 3900,
    instagramHandle: '@ushakhanal_',
    agreedFee: 5000,
    notes: 'South Asian Games silver medalist and national cross-country/downhill mountain biker.',
  }),
  buildBackupShortlistEntry({
    name: 'Gaurav Man Sherchan',
    niche: 'Running, MTB & Fitness',
    city: 'Kathmandu',
    tier: 'Nano',
    followers: 2200,
    instagramHandle: '@gman.fitnes',
    agreedFee: 5000,
    notes: 'Kathmandu-based running, mountain biking, and endurance fitness coach.',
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
    'Roster Slot',
    'Tier',
    'Niche',
    'City',
    'Followers',
    'Agreed Fee (NPR)',
    'Stage',
    'Legal Cleared',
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
    isBackupCreator(r) ? 'Backup' : 'Primary',
    r.tier,
    r.niche,
    r.city,
    r.followers,
    r.agreedFee,
    r.stage,
    r.legalCleared ? 'Yes' : 'No',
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
