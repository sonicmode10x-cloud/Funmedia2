/**
 * Dirty Dozen Security Rule Verification Matrix for Zupee Nepal Influencer CRM.
 * Validates every adversarial payload from security_spec.md against the exact
 * invariants enforced in firestore.rules and firebase-blueprint.json.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'list' | 'get' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  existing?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedBy: string;
}

const VALID_BASE_PAYLOAD = {
  ownerId: 'userA',
  campaignCode: 'FM-ZUPEE-INF-2026',
  name: 'Aarav Gurung',
  niche: 'Fitness',
  city: 'Kathmandu',
  tier: 'Micro',
  followers: 18500,
  instagramHandle: '@aarav.lifts',
  facebookHandle: 'fb.com/aaravlifts',
  tiktokHandle: '@aaravlifts',
  agreedFee: 8000,
  stage: 'Shortlisted',
  revisionsUsed: 0,
  legalCleared: true,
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
  notes: 'Initial shortlist candidate.',
  createdAt: 'SERVER_TIMESTAMP',
  updatedAt: 'SERVER_TIMESTAMP',
};

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated List',
    operation: 'list',
    path: '/zupeeInfluencers',
    auth: null,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedSignedIn()',
  },
  {
    id: 2,
    name: 'Unverified Admin Email Spoof',
    operation: 'list',
    path: '/zupeeInfluencers',
    auth: { uid: 'spoof1', email: 'sonicmode10x@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isVerifiedSignedIn() requires email_verified == true',
  },
  {
    id: 3,
    name: 'Cross-Tenant Read',
    operation: 'get',
    path: '/zupeeInfluencers/inf_1',
    auth: { uid: 'userB', email: 'b@example.com', email_verified: true },
    existing: VALID_BASE_PAYLOAD,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'existing().ownerId == request.auth.uid || isAdmin()',
  },
  {
    id: 4,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/zupeeInfluencers/inf_2',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, ownerId: 'userB' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().ownerId == request.auth.uid',
  },
  {
    id: 5,
    name: 'Shadow Ghost Field Injection',
    operation: 'create',
    path: '/zupeeInfluencers/inf_3',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, isAdmin: true },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'data.keys().hasOnly([...]) inside isValidZupeeInfluencer',
  },
  {
    id: 6,
    name: 'Document ID Poisoning',
    operation: 'create',
    path: `/zupeeInfluencers/${'x'.repeat(180)}`,
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: VALID_BASE_PAYLOAD,
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(influencerId) size <= 128',
  },
  {
    id: 7,
    name: 'Oversized Notes DoW Attack',
    operation: 'create',
    path: '/zupeeInfluencers/inf_4',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, notes: 'A'.repeat(501) },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'data.notes.size() <= 500',
  },
  {
    id: 8,
    name: 'Invalid Enum Injection',
    operation: 'create',
    path: '/zupeeInfluencers/inf_5',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, tier: 'Mega Celebrity' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "data.tier in ['Nano', 'Micro', 'Upper Micro', 'Mid-tier']",
  },
  {
    id: 9,
    name: 'Client Forged Timestamp',
    operation: 'create',
    path: '/zupeeInfluencers/inf_6',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time',
  },
  {
    id: 10,
    name: 'Immutable Field Hijack on Update',
    operation: 'update',
    path: '/zupeeInfluencers/inf_1',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    existing: VALID_BASE_PAYLOAD,
    payload: { ...VALID_BASE_PAYLOAD, campaignCode: 'OTHER-CAMPAIGN' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().campaignCode == existing().campaignCode',
  },
  {
    id: 11,
    name: 'Terminal State Tampering',
    operation: 'update',
    path: '/zupeeInfluencers/inf_done',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    existing: { ...VALID_BASE_PAYLOAD, stage: 'Completed' },
    payload: { ...VALID_BASE_PAYLOAD, stage: 'Shortlisted' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "existing().stage != 'Completed' (non-admin lock)",
  },
  {
    id: 12,
    name: 'Admin Self-Escalation',
    operation: 'create',
    path: '/admins/userA',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { role: 'admin', createdAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'match /admins/{adminUid} allow list, create, update, delete: if false;',
  },
];
