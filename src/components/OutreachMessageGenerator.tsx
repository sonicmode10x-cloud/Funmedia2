import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageSquareText,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  classifyInfluencerCategory,
  CURATED_NEPAL_BACKUP_ROSTER,
  CURATED_NEPAL_ROSTER,
  TIER_CONFIG,
  type InfluencerCategory,
  type InfluencerTier,
  type ZupeeInfluencerRecord,
} from '../services/zupeeInfluencerCrm';

type OutreachLanguage = 'en' | 'ne';
type OutreachChannel = 'dm' | 'whatsapp' | 'email';

interface CreatorOption {
  id: string;
  name: string;
  handle: string;
  category: InfluencerCategory;
  niche: string;
  tier: InfluencerTier;
  followers: number;
  agreedFee: number;
  city: string;
}

interface OutreachMessageGeneratorProps {
  records: ZupeeInfluencerRecord[];
  selectedRecord?: ZupeeInfluencerRecord | null;
  onClearSelected?: () => void;
}

const PREFS_STORAGE_KEY = 'zupee_crm_message_generator_prefs_v1';

const RATE_PRESETS: Array<{ tier: InfluencerTier; fee: number; label: string }> = [
  { tier: 'Nano', fee: TIER_CONFIG.Nano.defaultFee, label: 'Nano · NPR 5,000' },
  { tier: 'Micro', fee: TIER_CONFIG.Micro.defaultFee, label: 'Micro · NPR 8,000' },
  {
    tier: 'Upper Micro',
    fee: TIER_CONFIG['Upper Micro'].defaultFee,
    label: 'Upper Micro · NPR 12,000',
  },
  { tier: 'Mid-tier', fee: TIER_CONFIG['Mid-tier'].defaultFee, label: 'Mid-tier · NPR 20,000' },
];

function formatNpr(amount: number): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0;
  return `NPR ${safe.toLocaleString('en-US')}`;
}

function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'there';
  return trimmed.split(/\s+/)[0];
}

function formatHandle(handle: string): string {
  const clean = handle.trim().replace(/^@+/, '');
  return clean ? `@${clean}` : '';
}

function resolveTierByRate(fee: number): {
  tier: InfluencerTier;
  packageLabel: string;
  rangeNote: string;
} {
  if (fee <= 6500) {
    return {
      tier: 'Nano',
      packageLabel: 'Nano Creator Package',
      rangeNote: '≤ NPR 6,500',
    };
  }
  if (fee <= 10000) {
    return {
      tier: 'Micro',
      packageLabel: 'Micro Creator Package',
      rangeNote: 'NPR 6,501–10,000',
    };
  }
  if (fee <= 16000) {
    return {
      tier: 'Upper Micro',
      packageLabel: 'Upper Micro Campaign Package',
      rangeNote: 'NPR 10,001–16,000',
    };
  }
  return {
    tier: 'Mid-tier',
    packageLabel: 'Mid-tier Flagship Partnership',
    rangeNote: 'NPR 16,001+',
  };
}

function getCategoryHookEn(category: InfluencerCategory): string {
  switch (category) {
    case 'Dance':
      return 'your energetic dance reels and choreography';
    case 'Entertainment':
      return 'your engaging entertainment content and audience vibe';
    case 'Sports & Athletics':
      return 'your sports content and active community';
    case 'Fitness & Gym':
      return 'your fitness content and consistency';
    case 'Adventure & Outdoor':
      return 'your adventure storytelling and visuals';
    case 'Wellness & Nutrition':
      return 'your wellness tips and authentic style';
    default:
      return 'your content and strong engagement';
  }
}

function getCategoryHookNe(category: InfluencerCategory): string {
  switch (category) {
    case 'Dance':
      return 'tapai ko dance reels ra energy';
    case 'Entertainment':
      return 'tapai ko entertainment content ra vibe';
    case 'Sports & Athletics':
      return 'tapai ko sports content ra audience engagement';
    case 'Fitness & Gym':
      return 'tapai ko fitness videos ra consistency';
    case 'Adventure & Outdoor':
      return 'tapai ko travel ra adventure storytelling';
    case 'Wellness & Nutrition':
      return 'tapai ko wellness content ra authentic style';
    default:
      return 'tapai ko content ra ramro engagement';
  }
}

function buildIntroMessage(params: {
  name: string;
  handle: string;
  category: InfluencerCategory;
  brand: string;
  sender: string;
  language: OutreachLanguage;
  channel: OutreachChannel;
}): string {
  const { name, handle, category, brand, sender, language, channel } = params;
  const firstName = getFirstName(name);
  const formattedHandle = formatHandle(handle);
  const handleMention = formattedHandle ? ` (${formattedHandle})` : '';
  const signOffName = sender.trim() || 'Funmedia Nepal Team';
  const brandName = brand.trim() || 'Zupee Nepal';

  if (language === 'ne') {
    const hook = getCategoryHookNe(category);
    if (channel === 'email') {
      return [
        `Subject: Paid Collaboration Inquiry — ${brandName} × ${name.trim() || 'Creator'}`,
        '',
        `Namaste ${firstName}${handleMention},`,
        '',
        `Ma ${signOffName} bata boldai chhu. Hami ${hook} follow gardai aayeka chau ra dherai ramro lagyo.`,
        '',
        `Hami ahile ${brandName} ko Nepal campaign ko lagi creators sanga paid short-form video collaboration gardai chau (Instagram Reels, Facebook Reels ra TikTok).`,
        '',
        `Tapai ko style yo campaign sanga ekdam match hunchha jasto lagyo. K tapai yasto paid collab ko lagi interested ra upcoming weeks ma available hunuhunchha?`,
        '',
        `Interest bhaye reply garnu hola, ma detail brief, deliverables ra budget proposal pathaidinchhu.`,
        '',
        `Dhanyabad,`,
        signOffName,
      ].join('\n');
    }
    if (channel === 'whatsapp') {
      return [
        `Namaste ${firstName}${handleMention} 👋`,
        '',
        `Ma ${signOffName} bata boldai chhu. Tapai ko ${hook} ekdam ramro lagyo.`,
        '',
        `Hami ahile ${brandName} ko Nepal campaign ko lagi paid short-form video collab gardai chau (Instagram Reels, Facebook Reels & TikTok).`,
        '',
        `K tapai upcoming weeks ma yo campaign ko lagi available hunuhunchha? Reply garnu bhaye ma deliverables ra rate details pathaidinchhu.`,
        '',
        `Thanks!`,
        signOffName,
      ].join('\n');
    }
    return [
      `Namaste ${firstName}! 👋`,
      '',
      `Ma ${signOffName} bata. Hami ${hook} follow garchau, ekdam ramro lagyo.`,
      '',
      `Hami ahile ${brandName} ko upcoming Nepal campaign ko lagi paid reel collaboration gardai chau. K tapai interested ra available hunuhunchha?`,
      '',
      `Yes bhane reply garnu hola — ma deliverables ra budget share gardinchhu!`,
      `— ${signOffName}`,
    ].join('\n');
  }

  const hook = getCategoryHookEn(category);
  if (channel === 'email') {
    return [
      `Subject: Paid Collaboration Opportunity — ${brandName} × ${name.trim() || 'Creator'}`,
      '',
      `Hi ${firstName}${handleMention},`,
      '',
      `I'm reaching out from ${signOffName}. We've been following ${hook} and would love to feature you in an upcoming paid campaign for ${brandName} in Nepal.`,
      '',
      `We are partnering with selected Nepali creators for short-form video placements across Instagram Reels, Facebook Reels, and TikTok, and your profile is a great fit for the brief.`,
      '',
      `Are you interested and available over the next 2–3 weeks? Once you confirm, I'll share the exact deliverables, timeline, and budget proposal right away.`,
      '',
      `Best regards,`,
      signOffName,
    ].join('\n');
  }

  if (channel === 'whatsapp') {
    return [
      `Hi ${firstName}${handleMention}!`,
      '',
      `I'm reaching out from ${signOffName}. We've been enjoying ${hook} and think you'd be a great fit for an upcoming paid campaign with ${brandName} in Nepal.`,
      '',
      `It involves 1 short-form video cross-posted on Instagram Reels, Facebook Reels, and TikTok.`,
      '',
      `Are you interested and available for a collab soon? Reply here and I'll share the deliverables and offered budget!`,
      '',
      `Best,`,
      signOffName,
    ].join('\n');
  }

  return [
    `Hi ${firstName}! 👋`,
    '',
    `I'm reaching out from ${signOffName} — we love ${hook} and are casting creators for a paid ${brandName} campaign.`,
    '',
    `Would you be open to a quick paid short-form video collab? Reply here and I'll share the deliverables and rate details!`,
    '',
    `— ${signOffName}`,
  ].join('\n');
}

function buildRateMessage(params: {
  name: string;
  handle: string;
  category: InfluencerCategory;
  fee: number;
  brand: string;
  sender: string;
  deliverableNote: string;
  language: OutreachLanguage;
  channel: OutreachChannel;
}): string {
  const { name, handle, fee, brand, sender, deliverableNote, language, channel } = params;
  const firstName = getFirstName(name);
  const formattedHandle = formatHandle(handle);
  const handleMention = formattedHandle ? ` (${formattedHandle})` : '';
  const signOffName = sender.trim() || 'Funmedia Nepal Team';
  const brandName = brand.trim() || 'Zupee Nepal';
  const rateText = formatNpr(fee);
  const bracket = resolveTierByRate(fee);
  const customDeliverable = deliverableNote.trim();

  if (language === 'ne') {
    const scopeLines: string[] = [];
    const payoutLine = '• Payment: Campaign complete bhayepachhi 100% payment.';
    let toneLine = `Yo campaign ko lagi hamro budget ${rateText} ho.`;

    if (bracket.tier === 'Nano') {
      toneLine = `Hami tapai ko lagi ${rateText} ko Nano creator budget offer garna chahanchau.`;
      scopeLines.push(
        `• Deliverable: ${customDeliverable || '1 original short-form video (any length)'}`,
        '• Platforms: Instagram Reels, Facebook Reels & TikTok cross-post',
        '• Revisions: Up to 2 quick feedback edits (brand brief anusar)',
      );
    } else if (bracket.tier === 'Micro') {
      toneLine = `Tapai ko reach ra content quality herera hamro offered budget ${rateText} ho.`;
      scopeLines.push(
        `• Deliverable: ${customDeliverable || '1 engaging branded video (any length)'}`,
        '• Platforms: Instagram Reels, Facebook Reels & TikTok (3 placements)',
        '• Support & Edits: Campaign brief + up to 2 revision rounds included',
      );
    } else if (bracket.tier === 'Upper Micro') {
      toneLine = `Tapai ko strong audience engagement ko lagi hamro budget ${rateText} allocate gareko chau.`;
      scopeLines.push(
        `• Deliverable: ${customDeliverable || '1 hero campaign video (any length) + caption CTA'}`,
        '• Platforms: Instagram Reels, Facebook Reels & TikTok cross-post',
        '• Scope: Brief alignment, up to 2 revision rounds, 30-day organic repost rights',
        '• Timeline: Priority shoot & review coordination',
      );
    } else {
      toneLine = `Flagship creator collaboration ko roopma, hamro offered package ${rateText} ho.`;
      scopeLines.push(
        `• Deliverable: ${customDeliverable || '1 flagship campaign video (any length) + Story CTA'}`,
        '• Platforms: Multi-platform launch (Instagram Reels, Facebook Reels & TikTok)',
        '• Creative & Edits: Dedicated brief alignment + up to 2 revision rounds',
        '• Reporting & Usage: Basic insights screenshot + 30-day organic brand reshare rights',
      );
    }

    const lines = [
      ...(channel === 'email'
        ? [`Subject: Campaign Brief & Budget (${rateText}) — ${brandName} × ${name.trim() || 'Creator'}`, '']
        : []),
      `Thanks for the quick reply, ${firstName}${handleMention}!`,
      '',
      `${brandName} campaign ko details ra rate yaha chha:`,
      toneLine,
      '',
      ...scopeLines,
      `• Content Style: Tapai afno style ra content category ma video banauna saknuhunchha — audience ko lagi natural ra engaging rakhnus.`,
      `• Branding: Official ${brandName} lower-third animation hami pathaidinchau ra video ma kunai change nagari rakhnu parne hunchha.`,
      payoutLine,
      '',
      bracket.tier === 'Mid-tier'
        ? 'Yo terms ra budget tapai ko lagi comfortable bhaye confirmation dinu hola — hami official brief ra branding file pathaidinchau. Kunei feedback bhaye openly bhannu hola.'
        : 'Yo rate ra deliverables tapai ko lagi thik chha bhane confirm garnu hola, ma brief ra branding file pathaidinchhu!',
      '',
      channel === 'email' ? `Best regards,\n${signOffName}` : `— ${signOffName}`,
    ];
    return lines.join('\n');
  }

  let openingLine = '';
  let scopeLines: string[] = [];
  const payoutLine = '• Payment: 100% payment after completion.';
  let closingLine = '';

  if (bracket.tier === 'Nano') {
    openingLine = `For this campaign, we can offer ${rateText} for a straightforward collaboration:`;
    scopeLines = [
      `• Deliverable: ${customDeliverable || '1 original video (any length)'}`,
      '• Platforms: Cross-posted to Instagram Reels, Facebook Reels & TikTok',
      '• Edits: Up to 2 quick revisions before posting',
    ];
    closingLine =
      'Does this rate and scope work for you? If yes, I will send over the short creative brief and lower-third animation file right away.';
  } else if (bracket.tier === 'Micro') {
    openingLine = `Based on your content style and audience tier, our budget for this collaboration is ${rateText}:`;
    scopeLines = [
      `• Deliverable: ${customDeliverable || '1 engaging branded video (any length)'}`,
      '• Platforms: Instagram Reels, Facebook Reels & TikTok (3 placements)',
      '• Creative Support: Concept brief + up to 2 revision rounds included',
    ];
    closingLine =
      'Let me know if you are happy to lock this in and I will share the brief, branding asset, and timeline today.';
  } else if (bracket.tier === 'Upper Micro') {
    openingLine = `We've allocated ${rateText} for your creator package on the ${brandName} campaign:`;
    scopeLines = [
      `• Deliverable: ${customDeliverable || '1 polished hero video (any length) + Story/caption CTA'}`,
      '• Platforms: Instagram Reels, Facebook Reels & TikTok cross-posting',
      '• Revisions & Rights: Up to 2 revision rounds + 30-day organic reshare permission',
      '• Timeline: Coordinated shoot and review schedule with our campaign team',
    ];
    closingLine =
      'Please confirm if this budget aligns with your rates — or let us know your preferred timeline — and we will send over the final brief and branding file.';
  } else {
    openingLine = `For a flagship ${brandName} partnership, our allocated creator fee for you is ${rateText}:`;
    scopeLines = [
      `• Deliverable: ${customDeliverable || '1 flagship campaign video (any length) + Story amplification'}`,
      '• Platforms: Coordinated launch across Instagram Reels, Facebook Reels & TikTok',
      '• Creative Process: Dedicated brief alignment + up to 2 rounds of edits',
      '• Insights & Rights: Basic post-campaign performance screenshots + 30-day organic usage',
    ];
    closingLine =
      'Let us know if this proposal works for your schedule, or share any notes before we send the formal brief, branding animation, and lock your slot.';
  }

  return [
    ...(channel === 'email'
      ? [
          `Subject: Campaign Scope & Offer (${rateText}) — ${brandName} × ${name.trim() || 'Creator'}`,
          '',
        ]
      : []),
    `Thanks for getting back to us, ${firstName}${handleMention}!`,
    '',
    openingLine,
    '',
    ...scopeLines,
    '• Content Style: You can create the video in your own style and content category, keeping it natural and engaging for your audience.',
    `• Branding: An official ${brandName} lower-third animation will be provided and must be incorporated into the video without modifications.`,
    payoutLine,
    '',
    closingLine,
    '',
    channel === 'email' ? `Best regards,\n${signOffName}` : `— ${signOffName}`,
  ].join('\n');
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function OutreachMessageGenerator({
  records,
  selectedRecord,
  onClearSelected,
}: OutreachMessageGeneratorProps) {
  const [creatorSearch, setCreatorSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>('');
  const [customName, setCustomName] = useState('');
  const [customHandle, setCustomHandle] = useState('');
  const [customCategory, setCustomCategory] = useState<InfluencerCategory>('Dance');
  const [rateNpr, setRateNpr] = useState<number>(TIER_CONFIG.Micro.defaultFee);
  const [deliverableNote, setDeliverableNote] = useState('');

  const [language, setLanguage] = useState<OutreachLanguage>('en');
  const [channel, setChannel] = useState<OutreachChannel>('dm');
  const [senderName, setSenderName] = useState('Funmedia Nepal Team');
  const [brandName, setBrandName] = useState('Zupee Nepal');

  // Optional manual edits over generated drafts
  const [introOverride, setIntroOverride] = useState<string | null>(null);
  const [rateOverride, setRateOverride] = useState<string | null>(null);

  const [copiedKey, setCopiedKey] = useState<'intro' | 'rate' | 'both' | null>(null);

  // Restore user preferences once
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<{
        language: OutreachLanguage;
        channel: OutreachChannel;
        senderName: string;
        brandName: string;
      }>;
      if (parsed.language === 'en' || parsed.language === 'ne') setLanguage(parsed.language);
      if (parsed.channel === 'dm' || parsed.channel === 'whatsapp' || parsed.channel === 'email') {
        setChannel(parsed.channel);
      }
      if (typeof parsed.senderName === 'string' && parsed.senderName.trim()) {
        setSenderName(parsed.senderName);
      }
      if (typeof parsed.brandName === 'string' && parsed.brandName.trim()) {
        setBrandName(parsed.brandName);
      }
    } catch {
      // Ignore malformed prefs
    }
  }, []);

  // Persist user preferences
  useEffect(() => {
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({ language, channel, senderName, brandName }),
      );
    } catch {
      // Ignore storage errors
    }
  }, [language, channel, senderName, brandName]);

  const creatorOptions = useMemo<CreatorOption[]>(() => {
    if (records.length > 0) {
      return records.map((r) => ({
        id: r.id,
        name: r.name,
        handle: r.instagramHandle || r.tiktokHandle || r.facebookHandle || '',
        category: classifyInfluencerCategory(r.niche),
        niche: r.niche,
        tier: r.tier,
        followers: r.followers,
        agreedFee: r.agreedFee,
        city: r.city,
      }));
    }
    return [...CURATED_NEPAL_ROSTER, ...CURATED_NEPAL_BACKUP_ROSTER].map((r, idx) => ({
      id: `curated-${idx}`,
      name: r.name,
      handle: r.instagramHandle || r.tiktokHandle || r.facebookHandle || '',
      category: classifyInfluencerCategory(r.niche),
      niche: r.niche,
      tier: r.tier,
      followers: r.followers,
      agreedFee: r.agreedFee,
      city: r.city,
    }));
  }, [records]);

  const filteredCreatorOptions = useMemo(() => {
    const q = creatorSearch.trim().toLowerCase();
    if (!q) return creatorOptions;
    return creatorOptions.filter((c) => {
      const hay = `${c.name} ${c.handle} ${c.category} ${c.tier} ${c.city} ${c.agreedFee}`.toLowerCase();
      return hay.includes(q);
    });
  }, [creatorOptions, creatorSearch]);

  // Apply creator selected directly from a row in the CRM table
  useEffect(() => {
    if (!selectedRecord) return;
    setSelectedId(selectedRecord.id);
    setCustomName(selectedRecord.name);
    setCustomHandle(
      selectedRecord.instagramHandle ||
        selectedRecord.tiktokHandle ||
        selectedRecord.facebookHandle ||
        '',
    );
    setCustomCategory(classifyInfluencerCategory(selectedRecord.niche));
    setRateNpr(selectedRecord.agreedFee);
    setIntroOverride(null);
    setRateOverride(null);
  }, [selectedRecord]);

  function handleSelectCreator(id: string) {
    setSelectedId(id);
    if (!id) {
      onClearSelected?.();
      return;
    }
    const found = creatorOptions.find((c) => c.id === id);
    if (!found) return;
    setCustomName(found.name);
    setCustomHandle(found.handle);
    setCustomCategory(found.category);
    setRateNpr(found.agreedFee);
    setIntroOverride(null);
    setRateOverride(null);
  }

  function handleApplyRatePreset(fee: number) {
    setRateNpr(fee);
    setRateOverride(null);
  }

  const rateBracket = useMemo(() => resolveTierByRate(rateNpr), [rateNpr]);

  const generatedIntro = useMemo(
    () =>
      buildIntroMessage({
        name: customName,
        handle: customHandle,
        category: customCategory,
        brand: brandName,
        sender: senderName,
        language,
        channel,
      }),
    [customName, customHandle, customCategory, brandName, senderName, language, channel],
  );

  const generatedRate = useMemo(
    () =>
      buildRateMessage({
        name: customName,
        handle: customHandle,
        category: customCategory,
        fee: rateNpr,
        brand: brandName,
        sender: senderName,
        deliverableNote,
        language,
        channel,
      }),
    [
      customName,
      customHandle,
      customCategory,
      rateNpr,
      brandName,
      senderName,
      deliverableNote,
      language,
      channel,
    ],
  );

  const introText = introOverride ?? generatedIntro;
  const rateText = rateOverride ?? generatedRate;

  async function handleCopy(kind: 'intro' | 'rate' | 'both') {
    const payload =
      kind === 'intro'
        ? introText
        : kind === 'rate'
          ? rateText
          : `--- MESSAGE 1: INTRODUCTION ---\n\n${introText}\n\n--- MESSAGE 2: RATE & DELIVERABLES (${formatNpr(rateNpr)}) ---\n\n${rateText}`;
    const ok = await copyText(payload);
    if (!ok) return;
    setCopiedKey(kind);
    window.setTimeout(() => setCopiedKey((prev) => (prev === kind ? null : prev)), 2200);
  }

  const bracketBadgeClass =
    rateBracket.tier === 'Mid-tier'
      ? 'border-[#4C2BBF]/30 bg-[#EDE9FE] text-[#4C2BBF]'
      : rateBracket.tier === 'Upper Micro'
        ? 'border-[#B45309]/30 bg-[#FEF3C7] text-[#B45309]'
        : rateBracket.tier === 'Micro'
          ? 'border-[#1D4ED8]/30 bg-[#DBEAFE] text-[#1D4ED8]'
          : 'border-[#047857]/30 bg-[#D1FAE5] text-[#047857]';

  return (
    <section
      id="section-message-generator"
      className="scroll-mt-20 border-b border-[#110D24]/12 bg-white py-14 text-[#110D24] sm:py-16 print:hidden"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#110D24]/12 pb-6">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] text-[#4C2BBF] uppercase">
              <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy-Paste Outreach Scripts · Tier-Rate Tailored</span>
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#110D24] uppercase [text-wrap:balance] sm:text-4xl">
              Influencer Message Generator
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#524F62]">
              Pick any creator from the CRM or enter a custom rate to generate a ready-to-copy{' '}
              <strong>First Introduction Message</strong> and a{' '}
              <strong>2nd Rate &amp; Deliverables Message</strong> tailored to their fee tier.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleCopy('both')}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#110D24] px-5 py-2.5 text-xs font-bold tracking-wider text-[#F5C400] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#4C2BBF] hover:text-white"
          >
            {copiedKey === 'both' ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Copied Both Messages</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Both (1 + 2)</span>
              </>
            )}
          </button>
        </div>

        {/* Controls Panel */}
        <div className="mt-6 rounded-xl border border-[#110D24]/12 bg-[#F7F6FB] p-5">
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Creator Picker */}
            <div className="lg:col-span-5">
              <label
                htmlFor="msg-creator-select"
                className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
              >
                Pick Creator From CRM ({creatorOptions.length})
              </label>
              <div className="mt-1.5 flex gap-2">
                <div className="relative w-2/5 min-w-[115px]">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#524F62]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={creatorSearch}
                    onChange={(e) => setCreatorSearch(e.target.value)}
                    placeholder="Filter list..."
                    aria-label="Filter creators in message generator"
                    className="min-h-[40px] w-full rounded-lg border border-[#110D24]/15 bg-white pr-2 pl-8 text-xs text-[#110D24] placeholder:text-[#524F62]/65 focus:border-[#4C2BBF] focus:outline-none"
                  />
                </div>
                <select
                  id="msg-creator-select"
                  value={selectedId}
                  onChange={(e) => handleSelectCreator(e.target.value)}
                  className="min-h-[40px] min-w-0 flex-1 cursor-pointer rounded-lg border border-[#110D24]/15 bg-white px-3 text-xs font-semibold text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                >
                  <option value="">— Custom / Manual Entry —</option>
                  {filteredCreatorOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {c.tier} · {formatNpr(c.agreedFee)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Name */}
            <div className="sm:col-span-6 lg:col-span-3">
              <label
                htmlFor="msg-creator-name"
                className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
              >
                Creator Name
              </label>
              <input
                id="msg-creator-name"
                type="text"
                value={customName}
                onChange={(e) => {
                  setCustomName(e.target.value);
                  setIntroOverride(null);
                  setRateOverride(null);
                }}
                placeholder="e.g. Aarati Gurung"
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#110D24]/15 bg-white px-3 text-xs font-medium text-[#110D24] placeholder:text-[#524F62]/60 focus:border-[#4C2BBF] focus:outline-none"
              />
            </div>

            {/* Handle */}
            <div className="sm:col-span-6 lg:col-span-2">
              <label
                htmlFor="msg-creator-handle"
                className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
              >
                Handle
              </label>
              <input
                id="msg-creator-handle"
                type="text"
                value={customHandle}
                onChange={(e) => {
                  setCustomHandle(e.target.value);
                  setIntroOverride(null);
                  setRateOverride(null);
                }}
                placeholder="@handle"
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#110D24]/15 bg-white px-3 font-mono text-xs text-[#110D24] placeholder:text-[#524F62]/60 focus:border-[#4C2BBF] focus:outline-none"
              />
            </div>

            {/* Offered Rate */}
            <div className="lg:col-span-2">
              <label
                htmlFor="msg-creator-rate"
                className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
              >
                Rate (NPR)
              </label>
              <input
                id="msg-creator-rate"
                type="number"
                min={0}
                step={500}
                value={rateNpr}
                onChange={(e) => {
                  setRateNpr(Math.max(0, Number(e.target.value) || 0));
                  setRateOverride(null);
                }}
                className="mt-1.5 min-h-[40px] w-full rounded-lg border border-[#110D24]/15 bg-white px-3 font-mono text-xs font-bold text-[#110D24] tabular-nums focus:border-[#4C2BBF] focus:outline-none"
              />
            </div>
          </div>

          {/* Second row: Quick Rate Presets, Category, Language, Channel */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#110D24]/10 pt-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold tracking-wider text-[#524F62] uppercase">
                Rate Preset:
              </span>
              {RATE_PRESETS.map((preset) => {
                const active = rateNpr === preset.fee;
                return (
                  <button
                    key={preset.tier}
                    type="button"
                    onClick={() => handleApplyRatePreset(preset.fee)}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-colors tabular-nums ${
                      active
                        ? 'border-[#110D24] bg-[#110D24] text-[#F5C400]'
                        : 'border-[#110D24]/15 bg-white text-[#524F62] hover:border-[#4C2BBF] hover:text-[#4C2BBF]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={customCategory}
                onChange={(e) => {
                  setCustomCategory(e.target.value as InfluencerCategory);
                  setIntroOverride(null);
                }}
                aria-label="Creator category for message hook"
                className="min-h-[34px] cursor-pointer rounded-md border border-[#110D24]/15 bg-white px-2.5 text-[11px] font-semibold text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
              >
                <option value="Dance">Dance</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Sports & Athletics">Sports &amp; Athletics</option>
                <option value="Fitness & Gym">Fitness &amp; Gym</option>
                <option value="Adventure & Outdoor">Adventure &amp; Outdoor</option>
                <option value="Wellness & Nutrition">Wellness &amp; Nutrition</option>
                <option value="General">General</option>
              </select>

              <div
                role="group"
                aria-label="Message language"
                className="inline-flex rounded-md border border-[#110D24]/15 bg-white p-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setLanguage('en');
                    setIntroOverride(null);
                    setRateOverride(null);
                  }}
                  className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    language === 'en'
                      ? 'bg-[#4C2BBF] text-white'
                      : 'text-[#524F62] hover:text-[#110D24]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLanguage('ne');
                    setIntroOverride(null);
                    setRateOverride(null);
                  }}
                  className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    language === 'ne'
                      ? 'bg-[#4C2BBF] text-white'
                      : 'text-[#524F62] hover:text-[#110D24]'
                  }`}
                >
                  Nepali
                </button>
              </div>

              <div
                role="group"
                aria-label="Message channel"
                className="inline-flex rounded-md border border-[#110D24]/15 bg-white p-0.5"
              >
                {(
                  [
                    { key: 'dm', label: 'DM' },
                    { key: 'whatsapp', label: 'WhatsApp' },
                    { key: 'email', label: 'Email' },
                  ] as const
                ).map((ch) => (
                  <button
                    key={ch.key}
                    type="button"
                    onClick={() => {
                      setChannel(ch.key);
                      setIntroOverride(null);
                      setRateOverride(null);
                    }}
                    className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      channel === ch.key
                        ? 'bg-[#110D24] text-[#F5C400]'
                        : 'text-[#524F62] hover:text-[#110D24]'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Sender / Brand / Deliverable overrides */}
          <div className="mt-3 grid gap-3 border-t border-[#110D24]/10 pt-3 sm:grid-cols-3">
            <input
              type="text"
              value={senderName}
              onChange={(e) => {
                setSenderName(e.target.value);
                setIntroOverride(null);
                setRateOverride(null);
              }}
              placeholder="Sender name (e.g. Funmedia Nepal Team)"
              aria-label="Sender name"
              className="min-h-[36px] w-full rounded-md border border-[#110D24]/12 bg-white px-3 text-xs text-[#110D24] placeholder:text-[#524F62]/60 focus:border-[#4C2BBF] focus:outline-none"
            />
            <input
              type="text"
              value={brandName}
              onChange={(e) => {
                setBrandName(e.target.value);
                setIntroOverride(null);
                setRateOverride(null);
              }}
              placeholder="Campaign brand (e.g. Zupee Nepal)"
              aria-label="Campaign brand name"
              className="min-h-[36px] w-full rounded-md border border-[#110D24]/12 bg-white px-3 text-xs text-[#110D24] placeholder:text-[#524F62]/60 focus:border-[#4C2BBF] focus:outline-none"
            />
            <input
              type="text"
              value={deliverableNote}
              onChange={(e) => {
                setDeliverableNote(e.target.value);
                setRateOverride(null);
              }}
              placeholder="Custom deliverable line (optional)"
              aria-label="Custom deliverable note"
              className="min-h-[36px] w-full rounded-md border border-[#110D24]/12 bg-white px-3 text-xs text-[#110D24] placeholder:text-[#524F62]/60 focus:border-[#4C2BBF] focus:outline-none"
            />
          </div>
        </div>

        {/* Two Copy-Paste Message Cards */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Card 1: First Introduction Message */}
          <div className="flex flex-col rounded-xl border border-[#110D24]/12 bg-[#F7F6FB] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#110D24] font-mono text-xs font-extrabold text-[#F5C400]">
                    1
                  </span>
                  <h3 className="text-sm font-extrabold tracking-tight text-[#110D24] uppercase">
                    First Introduction Message
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#524F62]">
                  Warm outreach referencing their {customCategory.toLowerCase()} niche &amp; asking
                  availability.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {introOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setIntroOverride(null)}
                    title="Reset to template"
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#110D24]/15 bg-white px-2.5 text-[11px] font-bold text-[#524F62] hover:border-[#4C2BBF] hover:text-[#4C2BBF]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleCopy('intro')}
                  className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold uppercase whitespace-nowrap transition-colors ${
                    copiedKey === 'intro'
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#4C2BBF] text-white hover:bg-[#110D24] hover:text-[#F5C400]'
                  }`}
                >
                  {copiedKey === 'intro' ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Msg 1</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <textarea
              value={introText}
              onChange={(e) => setIntroOverride(e.target.value)}
              rows={11}
              aria-label="First introduction message"
              className="mt-4 w-full flex-1 resize-y rounded-lg border border-[#110D24]/15 bg-white p-4 font-sans text-sm leading-relaxed text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
            />
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#524F62] tabular-nums">
              <span>Editable — tweak any line before copying</span>
              <span>
                {introText.trim().split(/\s+/).filter(Boolean).length} words · {introText.length}{' '}
                chars
              </span>
            </div>
          </div>

          {/* Card 2: Rate-Based Follow-Up Message */}
          <div className="flex flex-col rounded-xl border border-[#4C2BBF]/25 bg-[#F7F6FB] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#4C2BBF] font-mono text-xs font-extrabold text-white">
                    2
                  </span>
                  <h3 className="text-sm font-extrabold tracking-tight text-[#110D24] uppercase">
                    Rate &amp; Deliverables Message
                  </h3>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${bracketBadgeClass}`}
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {rateBracket.packageLabel} · {formatNpr(rateNpr)}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#524F62]">({rateBracket.rangeNote})</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {rateOverride !== null && (
                  <button
                    type="button"
                    onClick={() => setRateOverride(null)}
                    title="Reset to template"
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#110D24]/15 bg-white px-2.5 text-[11px] font-bold text-[#524F62] hover:border-[#4C2BBF] hover:text-[#4C2BBF]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleCopy('rate')}
                  className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold uppercase whitespace-nowrap transition-colors ${
                    copiedKey === 'rate'
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#110D24] text-[#F5C400] hover:bg-[#4C2BBF] hover:text-white'
                  }`}
                >
                  {copiedKey === 'rate' ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Msg 2</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <textarea
              value={rateText}
              onChange={(e) => setRateOverride(e.target.value)}
              rows={11}
              aria-label="Second rate-based influencer message"
              className="mt-4 w-full flex-1 resize-y rounded-lg border border-[#110D24]/15 bg-white p-4 font-sans text-sm leading-relaxed text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
            />
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#524F62] tabular-nums">
              <span>Auto-adapts scope &amp; payment terms by rate bracket</span>
              <span>
                {rateText.trim().split(/\s+/).filter(Boolean).length} words · {rateText.length}{' '}
                chars
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
