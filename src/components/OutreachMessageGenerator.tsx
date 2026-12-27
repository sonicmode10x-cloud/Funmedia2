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

function buildIntroMessage(params: {
  name: string;
  handle: string;
  category: InfluencerCategory;
  brand: string;
  sender: string;
  language: OutreachLanguage;
  channel: OutreachChannel;
}): string {
  const { name, handle, brand, sender, language, channel } = params;
  const firstName = getFirstName(name);
  const formattedHandle = formatHandle(handle);
  const handleMention = formattedHandle ? ` (${formattedHandle})` : '';
  const signOffName = sender.trim() || 'Funmedia Nepal Team';
  const brandName = brand.trim() || 'Zupee Nepal';

  if (language === 'ne') {
    if (channel === 'email') {
      return [
        `Subject: Simple Paid Lower-Third Placement — ${brandName} × ${name.trim() || 'Creator'}`,
        '',
        `Namaste ${firstName}${handleMention},`,
        '',
        `Ma ${signOffName} bata ho.`,
        '',
        `Hami ${brandName} ko lagi paid promotion gardai chau — tapai le afno regular video ma hami le pathayeko lower third insert garne ho, ra Instagram post ma @zupeenepal sanga collaboration (collab post) garnu parcha.`,
        '',
        `Video Instagram, Facebook ra TikTok ma post garnu parne hunchha. ${brandName} ko barema thaha pauna yaha hernu hola: https://www.instagram.com/zupeenepal/`,
        '',
        `Interested bhaye reply garnu hola, ma rate ra sabai details pathaidinchhu.`,
        '',
        `Thanks,`,
        signOffName,
      ].join('\n');
    }
    if (channel === 'whatsapp') {
      return [
        `Namaste ${firstName}${handleMention} 👋`,
        '',
        `Ma ${signOffName} bata ho.`,
        '',
        `Hami ${brandName} ko lagi paid promotion gardai chau — afno regular video ma hami le dine lower third insert garne ho, ra Instagram post ma @zupeenepal sanga collaboration garnu parcha.`,
        '',
        `${brandName} ko barema yaha herna saknuhunchha: https://www.instagram.com/zupeenepal/`,
        '',
        `Interested hunuhunchha? Reply garnu bhaye ma rate ra details pathaidinchhu!`,
        '',
        `Thanks,`,
        signOffName,
      ].join('\n');
    }
    return [
      `Namaste ${firstName}! 👋`,
      '',
      `Ma ${signOffName} bata ho.`,
      '',
      `${brandName} ko lagi tapai ko regular video ma hami le dine lower third insert garne paid kaam ho. Instagram post ma @zupeenepal sanga collaboration garnu parne hunchha.`,
      '',
      `Thap jankari: https://www.instagram.com/zupeenepal/`,
      '',
      `Interested hunuhunchha? Reply garnu hola, ma rate ra details pathaidinchhu!`,
      `— ${signOffName}`,
    ].join('\n');
  }

  if (channel === 'email') {
    return [
      `Subject: Simple Paid Lower-Third Placement — ${brandName} × ${name.trim() || 'Creator'}`,
      '',
      `Hi ${firstName}${handleMention},`,
      '',
      `I'm from ${signOffName}.`,
      '',
      `We have a simple paid promotion for ${brandName}. You just insert the lower third we send into your regular video, and add @zupeenepal as a collaborator on the Instagram post.`,
      '',
      `You post it on Instagram, Facebook, and TikTok. No script or extra filming needed.`,
      '',
      `You can see more about ${brandName} here: https://www.instagram.com/zupeenepal/`,
      '',
      `Are you interested? Just reply and I will send the rate and details.`,
      '',
      `Thanks,`,
      signOffName,
    ].join('\n');
  }

  if (channel === 'whatsapp') {
    return [
      `Hi ${firstName}${handleMention}!`,
      '',
      `I'm from ${signOffName}.`,
      '',
      `We have a simple paid promotion for ${brandName}. Just insert the lower third we send into your regular video, and collaborate with @zupeenepal on the Instagram post.`,
      '',
      `See more about ${brandName} here: https://www.instagram.com/zupeenepal/`,
      '',
      `Are you interested? Reply here and I'll send the rate and details!`,
      '',
      `Thanks,`,
      signOffName,
    ].join('\n');
  }

  return [
    `Hi ${firstName}! 👋`,
    '',
    `I'm from ${signOffName}.`,
    '',
    `We have a simple paid promotion for ${brandName}. Just insert the lower third we send into your regular video, and collaborate with @zupeenepal on the Instagram post.`,
    '',
    `More about ${brandName}: https://www.instagram.com/zupeenepal/`,
    '',
    `Interested? Reply and I'll send the rate and details!`,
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
    const extraLine =
      bracket.tier === 'Upper Micro'
        ? '• Extra: Post pachi 1 Story ra views screenshot share garnu hola.'
        : bracket.tier === 'Mid-tier'
          ? '• Extra: 1 Story ra post pachi basic views screenshot share garnu hola.'
          : '';

    const openingLine =
      bracket.tier === 'Mid-tier'
        ? `Tapai ko reach herera hamro offer ${rateText} ho. Sabai details ekdam simple chha:`
        : bracket.tier === 'Upper Micro'
          ? `Yo lower-third placement ko lagi hamro offer ${rateText} ho. Details yaha chha:`
          : `Yo lower-third placement ko lagi hami ${rateText} dinchau. Details yaha chha:`;

    const lines = [
      ...(channel === 'email'
        ? [`Subject: Rate & Details (${rateText}) — ${brandName} × ${name.trim() || 'Creator'}`, '']
        : []),
      `Reply ko lagi thanks, ${firstName}${handleMention}!`,
      '',
      openingLine,
      '',
      `• Kaam: ${customDeliverable || 'Tapai ko regular video ma lower third insert garne (jasto pani length)'}`,
      '• Instagram Collab: Instagram post ma @zupeenepal sanga collaboration (collab invite) garnu parne hunchha.',
      '• Post garne thau: Instagram Reels, Facebook Reels & TikTok',
      '• Hashtag: Post caption ma #zupeenepal hashtag rakhnu parne hunchha.',
      ...(extraLine ? [extraLine] : []),
      '• Content Style: Tapai afno style ra content category ma video banauna saknuhunchha — natural ra engaging rakhnus.',
      `• Branding: Official ${brandName} lower-third hami pathaidinchau ra video ma kunai change nagari rakhnu parne hunchha.`,
      '• Payment: Kaam complete bhayepachhi 100% payment.',
      '',
      'Thik lagyo bhane confirm garnu hola, ma lower-third file pathaidinchhu!',
      '',
      channel === 'email' ? `Thanks,\n${signOffName}` : `— ${signOffName}`,
    ];
    return lines.join('\n');
  }

  const extraLine =
    bracket.tier === 'Upper Micro'
      ? '• Extra: Please also share 1 Story and a views screenshot after posting.'
      : bracket.tier === 'Mid-tier'
        ? '• Extra: Please also share 1 Story and basic views screenshots after posting.'
        : '';

  const openingLine =
    bracket.tier === 'Mid-tier'
      ? `For this lower-third placement, we can offer you ${rateText}. Everything is very simple:`
      : bracket.tier === 'Upper Micro'
        ? `Our rate for you is ${rateText}. Here are the simple details:`
        : `We can pay ${rateText} for this lower-third placement. Here are the simple details:`;

  return [
    ...(channel === 'email'
      ? [`Subject: Rate & Details (${rateText}) — ${brandName} × ${name.trim() || 'Creator'}`, '']
      : []),
    `Thanks for the reply, ${firstName}${handleMention}!`,
    '',
    openingLine,
    '',
    `• Task: ${customDeliverable || 'Just insert the lower third into your regular video (any length)'}`,
    '• Instagram Collab: Collaboration is required on the Instagram post (invite @zupeenepal as a collaborator).',
    '• Post on: Instagram Reels, Facebook Reels & TikTok',
    '• Hashtag: Please add #zupeenepal in the post caption.',
    ...(extraLine ? [extraLine] : []),
    '• Content Style: You can create the video in your own style and content category, keeping it natural and engaging for your audience.',
    `• Branding: An official ${brandName} lower-third will be provided and must be incorporated into the video without modifications.`,
    '• Payment: 100% payment after completion.',
    '',
    'Let me know if this works for you and I will send the lower-third file!',
    '',
    channel === 'email' ? `Thanks,\n${signOffName}` : `— ${signOffName}`,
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
        agreedFee: r.adjustedFee ?? r.agreedFee,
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
    setRateNpr(selectedRecord.adjustedFee ?? selectedRecord.agreedFee);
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
                  Simple intro explaining the lower-third placement & Instagram collab with @zupeenepal.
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
