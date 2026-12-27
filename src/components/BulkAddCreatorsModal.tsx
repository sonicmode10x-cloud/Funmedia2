import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  addBackupTag,
  CATEGORY_STYLE_MAP,
  classifyInfluencerCategory,
  createInfluencersBulk,
  FIELD_LIMITS,
  INFLUENCER_TIERS,
  isDanceOrEntertainment,
  TIER_CONFIG,
  validateInfluencerInput,
  type InfluencerTier,
  type ZupeeInfluencerInput,
  type ZupeeInfluencerRecord,
} from '../services/zupeeInfluencerCrm';

interface BulkAddCreatorsModalProps {
  existingRecords: ZupeeInfluencerRecord[];
  onClose: () => void;
  onSuccess: (addedCount: number) => void;
}

type ModalTab = 'search' | 'csv';
type RowStatus = 'ready' | 'duplicate' | 'invalid';

interface ParsedRow {
  rowNumber: number;
  rawLine: string;
  input: ZupeeInfluencerInput;
  category: ReturnType<typeof classifyInfluencerCategory>;
  status: RowStatus;
  reason?: string;
}

interface SearchSource {
  url: string;
  title?: string;
}

interface SearchedCreator {
  name: string;
  niche: string;
  city: string;
  tier: InfluencerTier;
  followers: number;
  instagramHandle: string;
  tiktokHandle: string;
  facebookHandle: string;
  notes: string;
}

const SEARCH_CATEGORIES = [
  'Dance & Entertainment',
  'Dance',
  'Entertainment',
  'Sports & Athletics',
  'Fitness & Gym',
  'Adventure & Outdoor',
  'Wellness & Nutrition',
  'Any',
] as const;

const SEARCH_COUNTS = [5, 10, 15, 20, 25] as const;

const SAMPLE_CSV = [
  'Name,Niche,City,Tier,Followers,Instagram,TikTok,Facebook,Agreed Fee,Notes',
  'Rohan Thapa,Hip-Hop Dance & Reels,Kathmandu,Micro,22000,@rohan_moves,@rohanmoves,,8000,Strong youth dance audience',
  'Nisha Rai,Comedy Skits & Entertainment,Pokhara,Upper Micro,42000,@nisha_comedy,,fb.com/nishacomedy,12000,High reel completion rate',
  'Kiran Lama,Strength & Fitness,Lalitpur,Nano,7500,@kiran_fit,,,5000,Local gym coach',
].join('\n');

function normalizeHandle(handle: string): string {
  return handle.trim().toLowerCase().replace(/^@+/, '');
}

function parseCompactNumber(raw: string): number {
  const cleaned = raw.trim().toUpperCase().replace(/,/g, '').replace(/\s+/g, '');
  if (!cleaned) return 0;
  const match = cleaned.match(/^(\d+(?:\.\d+)?)([KMB])?$/);
  if (!match) {
    const digits = cleaned.replace(/[^\d.]/g, '');
    const n = Number(digits);
    return Number.isFinite(n) ? Math.round(n) : 0;
  }
  const value = Number(match[1]);
  const suffix = match[2];
  if (suffix === 'B') return Math.round(value * 1_000_000_000);
  if (suffix === 'M') return Math.round(value * 1_000_000);
  if (suffix === 'K') return Math.round(value * 1_000);
  return Math.round(value);
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function detectDelimiter(lines: string[]): string {
  const sample = lines[0] ?? '';
  if (sample.includes('\t')) return '\t';
  if (sample.includes('|')) return '|';
  return ',';
}

function looksLikeHeader(cells: string[]): boolean {
  const joined = cells.slice(0, 4).join(' ').toLowerCase();
  return (
    /\b(name|creator|influencer)\b/.test(joined) &&
    /\b(niche|city|tier|follower|handle|instagram|ig)\b/.test(joined)
  );
}

function resolveTier(rawTier: string, followers: number, fallback: InfluencerTier): InfluencerTier {
  const t = rawTier.trim().toLowerCase();
  if (t.includes('mid')) return 'Mid-tier';
  if (t.includes('upper')) return 'Upper Micro';
  if (t.includes('micro')) return 'Micro';
  if (t.includes('nano')) return 'Nano';
  if (followers >= 75_000) return 'Mid-tier';
  if (followers >= 30_000) return 'Upper Micro';
  if (followers >= 10_000) return 'Micro';
  if (followers > 0) return 'Nano';
  return fallback;
}

function normalizeHandlePrefix(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|fb\.com|facebook\.com|instagram\.com|tiktok\.com)/i.test(trimmed)) {
    return trimmed.slice(0, FIELD_LIMITS.handleMax);
  }
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

function downloadTemplateCsv() {
  const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'zupee-bulk-creators-template.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function searchedToInput(
  item: SearchedCreator,
  rosterSlot: 'PRIMARY' | 'BACKUP',
): ZupeeInfluencerInput {
  const tier = INFLUENCER_TIERS.includes(item.tier) ? item.tier : 'Micro';
  return {
    name: item.name,
    niche: item.niche,
    city: item.city,
    tier,
    followers: item.followers,
    instagramHandle: item.instagramHandle,
    facebookHandle: item.facebookHandle,
    tiktokHandle: item.tiktokHandle,
    agreedFee: TIER_CONFIG[tier].defaultFee,
    adjustedFee: TIER_CONFIG[tier].defaultFee,
    listSection: 'research',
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
    notes:
      rosterSlot === 'BACKUP'
        ? addBackupTag(item.notes)
        : item.notes.trim().slice(0, FIELD_LIMITS.notesMax),
  };
}

export function BulkAddCreatorsModal({
  existingRecords,
  onClose,
  onSuccess,
}: BulkAddCreatorsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeTab, setActiveTab] = useState<ModalTab>('search');

  // Shared slot setting
  const [rosterSlot, setRosterSlot] = useState<'PRIMARY' | 'BACKUP'>('PRIMARY');
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<string>('Dance & Entertainment');
  const [searchCity, setSearchCity] = useState('Any Nepal');
  const [searchTier, setSearchTier] = useState<string>('Any');
  const [searchCount, setSearchCount] = useState<number>(10);
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<ZupeeInfluencerInput[]>([]);
  const [selectedIndexes, setSelectedIndexes] = useState<Set<number>>(new Set());
  const [searchSources, setSearchSources] = useState<SearchSource[]>([]);
  const [searchStatus, setSearchStatus] = useState<string | null>(null);

  // CSV Paste / Upload state
  const [rawText, setRawText] = useState('');
  const [defaultNiche, setDefaultNiche] = useState('Dance & Entertainment');
  const [defaultCity, setDefaultCity] = useState('Kathmandu');
  const [defaultTier, setDefaultTier] = useState<InfluencerTier>('Micro');

  const existingHandles = useMemo(() => {
    const set = new Set<string>();
    for (const r of existingRecords) {
      const h = normalizeHandle(r.instagramHandle);
      if (h) set.add(h);
    }
    return set;
  }, [existingRecords]);

  // --- AUTO SEARCH HANDLER ---
  async function handleAutoSearch(autoSave: boolean) {
    if (searching || submitting) return;
    setSearching(true);
    setError(null);
    setSearchStatus(
      autoSave
        ? `Searching the web for up to ${searchCount} real Nepal creators and adding them...`
        : `Searching the web for up to ${searchCount} real Nepal creators...`,
    );
    setSearchResults([]);
    setSelectedIndexes(new Set());
    setSearchSources([]);

    try {
      const excludeHandles = skipDuplicates ? Array.from(existingHandles) : [];
      const res = await fetch('/api/creators/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: searchQuery,
          category: searchCategory,
          city: searchCity,
          tier: searchTier,
          count: searchCount,
          excludeHandles,
        }),
      });

      const payload = (await res.json()) as {
        success?: boolean;
        message?: string;
        creators?: SearchedCreator[];
        sources?: SearchSource[];
      };

      if (!res.ok || !payload.success || !Array.isArray(payload.creators)) {
        setError(payload.message || 'Could not search creators right now.');
        setSearchStatus(null);
        return;
      }

      const sources = Array.isArray(payload.sources) ? payload.sources : [];
      setSearchSources(sources);

      const seenBatch = new Set<string>();
      const prepared: ZupeeInfluencerInput[] = [];
      let skipped = 0;

      for (const raw of payload.creators) {
        const entry = searchedToInput(raw, rosterSlot);
        const validationErr = validateInfluencerInput(entry);
        if (validationErr) continue;

        const key = normalizeHandle(entry.instagramHandle);
        if (skipDuplicates && key && (existingHandles.has(key) || seenBatch.has(key))) {
          skipped += 1;
          continue;
        }
        if (key) seenBatch.add(key);
        prepared.push(entry);
      }

      if (prepared.length === 0) {
        setError(
          skipped > 0
            ? `All ${skipped} found creators are already in your CRM. Try a different keyword or tier.`
            : 'No valid creators were found for that search.',
        );
        setSearchStatus(null);
        return;
      }

      if (autoSave) {
        setSubmitting(true);
        const result = await createInfluencersBulk(prepared);
        setSubmitting(false);
        setSearching(false);
        onSuccess(result.added);
        return;
      }

      setSearchResults(prepared);
      setSelectedIndexes(new Set(prepared.map((_, idx) => idx)));
      setSearchStatus(
        `Found ${prepared.length} unique creators${skipped > 0 ? ` (${skipped} duplicates skipped)` : ''}. Uncheck any you want to skip, then click Add Selected.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Creator auto-search failed.');
      setSearchStatus(null);
    } finally {
      setSearching(false);
      setSubmitting(false);
    }
  }

  function toggleSearchRow(index: number) {
    setSelectedIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function handleSaveSelectedSearchResults() {
    const selected = searchResults.filter((_, idx) => selectedIndexes.has(idx));
    if (submitting || selected.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await createInfluencersBulk(selected);
      onSuccess(result.added);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save selected creators.');
    } finally {
      setSubmitting(false);
    }
  }

  // --- CSV PARSING ---
  const parsedRows = useMemo<ParsedRow[]>(() => {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length === 0) return [];

    const delimiter = detectDelimiter(lines);
    const firstCells = splitDelimitedLine(lines[0], delimiter);
    const startIdx = looksLikeHeader(firstCells) ? 1 : 0;

    const seenBatchHandles = new Set<string>();
    const rows: ParsedRow[] = [];

    for (let i = startIdx; i < lines.length; i += 1) {
      const line = lines[i];
      const cells = splitDelimitedLine(line, delimiter);

      const rawName = (cells[0] ?? '').slice(0, FIELD_LIMITS.nameMax);
      const rawNiche = cells[1] ?? '';
      const rawCity = cells[2] ?? '';
      const rawTier = cells[3] ?? '';
      const rawFollowers = cells[4] ?? '';
      const rawIg = cells[5] ?? '';
      const rawTt = cells[6] ?? '';
      const rawFb = cells[7] ?? '';
      const rawFee = cells[8] ?? '';
      const rawNotes = cells[9] ?? '';

      const followers = parseCompactNumber(rawFollowers);
      const tier = resolveTier(rawTier, followers, defaultTier);
      const parsedFee = parseCompactNumber(rawFee);
      const agreedFee = parsedFee > 0 ? parsedFee : TIER_CONFIG[tier].defaultFee;
      const niche = (rawNiche || defaultNiche || 'Dance & Entertainment').slice(
        0,
        FIELD_LIMITS.nicheMax,
      );
      const city = (rawCity || defaultCity || 'Kathmandu').slice(0, FIELD_LIMITS.cityMax);
      const instagramHandle = normalizeHandlePrefix(rawIg);
      const tiktokHandle = normalizeHandlePrefix(rawTt);
      const facebookHandle = rawFb.trim().slice(0, FIELD_LIMITS.handleMax);
      const notes =
        rosterSlot === 'BACKUP'
          ? addBackupTag(rawNotes)
          : rawNotes.trim().slice(0, FIELD_LIMITS.notesMax);

      const input: ZupeeInfluencerInput = {
        name: rawName.trim(),
        niche,
        city,
        tier,
        followers: followers > 0 ? followers : 0,
        instagramHandle,
        facebookHandle,
        tiktokHandle,
        agreedFee,
        adjustedFee: agreedFee,
        listSection: 'research',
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
        notes,
      };

      const category = classifyInfluencerCategory(niche);
      const validationErr = validateInfluencerInput(input);
      if (validationErr) {
        rows.push({
          rowNumber: i + 1,
          rawLine: line,
          input,
          category,
          status: 'invalid',
          reason: validationErr,
        });
        continue;
      }

      const handleKey = normalizeHandle(instagramHandle);
      const isDuplicate =
        handleKey.length > 0 &&
        (existingHandles.has(handleKey) || seenBatchHandles.has(handleKey));

      if (handleKey) seenBatchHandles.add(handleKey);

      if (isDuplicate && skipDuplicates) {
        rows.push({
          rowNumber: i + 1,
          rawLine: line,
          input,
          category,
          status: 'duplicate',
          reason: existingHandles.has(handleKey)
            ? 'Already in CRM'
            : 'Repeated in batch',
        });
        continue;
      }

      rows.push({
        rowNumber: i + 1,
        rawLine: line,
        input,
        category,
        status: 'ready',
      });
    }

    return rows;
  }, [rawText, defaultNiche, defaultCity, defaultTier, rosterSlot, skipDuplicates, existingHandles]);

  const csvSummary = useMemo(() => {
    const readyRows = parsedRows.filter((r) => r.status === 'ready');
    const duplicateCount = parsedRows.filter((r) => r.status === 'duplicate').length;
    const invalidCount = parsedRows.filter((r) => r.status === 'invalid').length;
    const danceEntCount = readyRows.filter((r) => isDanceOrEntertainment(r.category)).length;
    return { readyRows, duplicateCount, invalidCount, danceEntCount };
  }, [parsedRows]);

  const selectedSearchCount = selectedIndexes.size;
  const selectedSearchDeCount = useMemo(
    () =>
      searchResults.filter(
        (item, idx) => selectedIndexes.has(idx) && isDanceOrEntertainment(item.niche),
      ).length,
    [searchResults, selectedIndexes],
  );

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setRawText((prev) => (prev.trim() ? `${prev.trim()}\n${content.trim()}` : content));
    };
    reader.onerror = () => {
      setError('Could not read the selected file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  async function handleSubmitCsv() {
    if (submitting || csvSummary.readyRows.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await createInfluencersBulk(csvSummary.readyRows.map((r) => r.input));
      onSuccess(result.added);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add bulk creators.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-add-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#110D24]/70 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#110D24]/15 bg-white shadow-xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#110D24]/12 bg-[#110D24] px-6 py-4 text-white">
          <div>
            <div className="font-mono text-[11px] font-bold tracking-wider text-[#F5C400] uppercase">
              Zupee Nepal Influencer CRM
            </div>
            <h3 id="bulk-add-modal-title" className="font-display text-lg font-extrabold">
              Bulk Add Creators
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bulk add modal"
            className="cursor-pointer rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#110D24]/10 bg-[#F7F6FB] px-6 py-3">
          <div className="inline-flex rounded-lg border border-[#110D24]/12 bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('search');
                setError(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'search'
                  ? 'bg-[#110D24] text-[#F5C400]'
                  : 'text-[#524F62] hover:text-[#110D24]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Auto Search &amp; Add</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('csv');
                setError(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activeTab === 'csv'
                  ? 'bg-[#110D24] text-[#F5C400]'
                  : 'text-[#524F62] hover:text-[#110D24]'
              }`}
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Paste / Upload CSV</span>
            </button>
          </div>

          {/* Shared Target Roster Slot */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-bold tracking-wider text-[#524F62] uppercase">
              Add To:
            </span>
            <div className="inline-flex rounded-lg border border-[#110D24]/12 bg-white p-1">
              {(['PRIMARY', 'BACKUP'] as const).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setRosterSlot(slot)}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                    rosterSlot === slot
                      ? 'bg-[#4C2BBF] text-white'
                      : 'text-[#524F62] hover:text-[#110D24]'
                  }`}
                >
                  {slot === 'PRIMARY' ? 'Primary' : 'Backup'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-5 p-6">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-[#DC2626]/25 bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'search' ? (
            <>
              {/* Auto Search Controls */}
              <div className="space-y-4 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="auto-search-query"
                      className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
                    >
                      Search Keyword (Optional)
                    </label>
                    <input
                      id="auto-search-query"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g., hip-hop dance crews, stand-up comedians, gym coaches..."
                      className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auto-search-category"
                      className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
                    >
                      Category Focus
                    </label>
                    <select
                      id="auto-search-category"
                      value={searchCategory}
                      onChange={(e) => setSearchCategory(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs font-semibold text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    >
                      {SEARCH_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="auto-search-count"
                      className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
                    >
                      Creators To Find
                    </label>
                    <select
                      id="auto-search-count"
                      value={searchCount}
                      onChange={(e) => setSearchCount(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs font-semibold text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    >
                      {SEARCH_COUNTS.map((n) => (
                        <option key={n} value={n}>
                          {n} creators
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="auto-search-city"
                      className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
                    >
                      City
                    </label>
                    <input
                      id="auto-search-city"
                      type="text"
                      value={searchCity}
                      onChange={(e) => setSearchCity(e.target.value)}
                      placeholder="Any Nepal, Kathmandu, Pokhara..."
                      className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auto-search-tier"
                      className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase"
                    >
                      Follower Tier
                    </label>
                    <select
                      id="auto-search-tier"
                      value={searchTier}
                      onChange={(e) => setSearchTier(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs font-semibold text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    >
                      <option value="Any">Any Tier</option>
                      {INFLUENCER_TIERS.map((tier) => (
                        <option key={tier} value={tier}>
                          {tier} ({TIER_CONFIG[tier].range})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-end sm:col-span-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 pb-1.5 text-xs font-semibold text-[#110D24]">
                      <input
                        type="checkbox"
                        checked={skipDuplicates}
                        onChange={(e) => setSkipDuplicates(e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#4C2BBF]"
                      />
                      <span>Skip creators already in CRM ({existingHandles.size} handles)</span>
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#110D24]/10 pt-3">
                  <p className="text-[11px] text-[#524F62]">
                    Searches live web results for real Nepali creators and automatically checks for
                    duplicates before adding.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={searching || submitting}
                      onClick={() => handleAutoSearch(false)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#110D24]/20 bg-white px-4 py-2 text-xs font-bold text-[#110D24] uppercase transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview First</span>
                    </button>
                    <button
                      type="button"
                      disabled={searching || submitting}
                      onClick={() => handleAutoSearch(true)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#110D24] px-5 py-2 text-xs font-bold tracking-wider text-[#F5C400] uppercase transition-colors hover:bg-[#4C2BBF] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {searching || submitting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {searching || submitting
                          ? 'Searching & Adding...'
                          : `Search & Add ${searchCount} Now`}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {searchStatus && (
                <div className="flex items-center gap-2 rounded-lg border border-[#4C2BBF]/20 bg-[#F7F6FB] px-4 py-2.5 text-xs font-medium text-[#4C2BBF]">
                  {searching && <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />}
                  <span>{searchStatus}</span>
                </div>
              )}

              {/* Preview Table for Auto-Search Results */}
              {searchResults.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono font-bold tabular-nums">
                      <span className="text-[#15803D]">
                        {selectedSearchCount}/{searchResults.length} Selected
                      </span>
                      <span className="text-[#4C2BBF]">
                        +{selectedSearchDeCount} Dance &amp; Entertainment
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIndexes(new Set(searchResults.map((_, idx) => idx)))
                        }
                        className="cursor-pointer text-[#4C2BBF] hover:underline"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedIndexes(new Set())}
                        className="cursor-pointer text-[#524F62] hover:underline"
                      >
                        Select None
                      </button>
                    </div>
                  </div>

                  <div className="max-h-64 overflow-auto rounded-xl border border-[#110D24]/12">
                    <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                      <thead className="sticky top-0 bg-[#F7F6FB] text-[10px] font-bold tracking-wider text-[#524F62] uppercase">
                        <tr>
                          <th className="w-10 px-3 py-2 text-center">Add</th>
                          <th className="px-3 py-2">Creator</th>
                          <th className="px-3 py-2">Category</th>
                          <th className="px-3 py-2">Tier</th>
                          <th className="px-3 py-2">City</th>
                          <th className="px-3 py-2 text-right">Followers</th>
                          <th className="px-3 py-2">IG Handle</th>
                          <th className="px-3 py-2">Niche</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#110D24]/8">
                        {searchResults.map((item, idx) => {
                          const cat = classifyInfluencerCategory(item.niche);
                          const catStyle = CATEGORY_STYLE_MAP[cat];
                          const checked = selectedIndexes.has(idx);
                          return (
                            <tr
                              key={`${item.instagramHandle}-${item.name}-${idx}`}
                              className={checked ? 'bg-white' : 'bg-[#F7F6FB]/70 opacity-60'}
                            >
                              <td className="px-3 py-2 text-center">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleSearchRow(idx)}
                                  aria-label={`Select ${item.name}`}
                                  className="h-3.5 w-3.5 cursor-pointer accent-[#4C2BBF]"
                                />
                              </td>
                              <td className="px-3 py-2 font-semibold text-[#110D24]">
                                {item.name}
                              </td>
                              <td className="px-3 py-2">
                                {catStyle.coded ? (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${catStyle.badgeClass}`}
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full ${catStyle.dotClass}`}
                                      aria-hidden="true"
                                    />
                                    {cat}
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-[#524F62]">{cat}</span>
                                )}
                              </td>
                              <td className="px-3 py-2 font-medium text-[#4C2BBF]">{item.tier}</td>
                              <td className="px-3 py-2 text-[#524F62]">{item.city}</td>
                              <td className="px-3 py-2 text-right font-mono tabular-nums">
                                {item.followers.toLocaleString('en-US')}
                              </td>
                              <td className="px-3 py-2 font-mono text-[11px] text-[#524F62]">
                                {item.instagramHandle || '—'}
                              </td>
                              <td className="px-3 py-2 text-[11px] text-[#524F62]">{item.niche}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Grounded Web Sources */}
              {searchSources.length > 0 && (
                <div className="rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-3">
                  <div className="text-[10px] font-bold tracking-wider text-[#524F62] uppercase">
                    Web Search Sources
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {searchSources.map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[#110D24]/12 bg-white px-2 py-1 text-[11px] font-medium text-[#4C2BBF] hover:border-[#4C2BBF]"
                      >
                        <span className="max-w-[200px] truncate">{src.title || src.url}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer for Search Tab */}
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#110D24]/10 pt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] cursor-pointer rounded-lg border border-[#110D24]/15 px-5 py-2 text-xs font-bold text-[#524F62] uppercase hover:text-[#110D24]"
                >
                  Close
                </button>
                {searchResults.length > 0 && (
                  <button
                    type="button"
                    disabled={submitting || selectedSearchCount === 0}
                    onClick={handleSaveSelectedSearchResults}
                    className="min-h-[42px] cursor-pointer rounded-lg bg-[#110D24] px-6 py-2 text-xs font-bold tracking-wider text-[#F5C400] uppercase transition-colors hover:bg-[#4C2BBF] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? `Adding ${selectedSearchCount} Creators...`
                      : `Add ${selectedSearchCount} Selected to CRM`}
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Defaults Row for CSV */}
              <div className="grid gap-3 rounded-xl border border-[#110D24]/10 bg-[#F7F6FB] p-4 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase">
                    Default Niche
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.nicheMax}
                    value={defaultNiche}
                    onChange={(e) => setDefaultNiche(e.target.value)}
                    placeholder="Dance & Entertainment"
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase">
                    Default City
                  </label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.cityMax}
                    value={defaultCity}
                    onChange={(e) => setDefaultCity(e.target.value)}
                    placeholder="Kathmandu"
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-wider text-[#524F62] uppercase">
                    Default Tier
                  </label>
                  <select
                    value={defaultTier}
                    onChange={(e) => setDefaultTier(e.target.value as InfluencerTier)}
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs font-semibold text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                  >
                    {INFLUENCER_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier} ({TIER_CONFIG[tier].range})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Paste / Upload Controls */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="bulk-creators-textarea"
                    className="text-xs font-bold text-[#110D24]"
                  >
                    Paste CSV, Spreadsheet Rows, or One Creator Per Line
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.tsv,.txt,text/csv,text/plain"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#110D24]/15 bg-white px-3 py-1.5 text-[11px] font-bold text-[#110D24] uppercase transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF]"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={downloadTemplateCsv}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#110D24]/15 bg-white px-3 py-1.5 text-[11px] font-bold text-[#524F62] uppercase transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Template CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRawText(SAMPLE_CSV)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#4C2BBF]/25 bg-[#F7F6FB] px-3 py-1.5 text-[11px] font-bold text-[#4C2BBF] uppercase transition-colors hover:bg-[#4C2BBF] hover:text-white"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Load Sample</span>
                    </button>
                  </div>
                </div>

                <textarea
                  id="bulk-creators-textarea"
                  rows={7}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder={`Name, Niche, City, Tier, Followers, Instagram, TikTok, Facebook, Fee, Notes\nRohan Thapa, Hip-Hop Dance, Kathmandu, Micro, 22K, @rohan_moves\nNisha Rai, Comedy Skits, Pokhara, Upper Micro, 42K, @nisha_comedy`}
                  className="w-full rounded-xl border border-[#110D24]/15 bg-white p-3.5 font-mono text-xs leading-relaxed text-[#110D24] placeholder:text-[#524F62]/60 focus:border-[#4C2BBF] focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#524F62]">
                  <span>
                    Accepts comma, tab (Excel/Sheets), or pipe delimited lines. Only{' '}
                    <strong className="text-[#110D24]">Name</strong> is required — missing Tier/Fee
                    auto-fill from Followers &amp; defaults.
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-[#110D24]">
                    <input
                      type="checkbox"
                      checked={skipDuplicates}
                      onChange={(e) => setSkipDuplicates(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#4C2BBF]"
                    />
                    <span>Skip duplicate Instagram handles</span>
                  </label>
                </div>
              </div>

              {/* Live Preview */}
              {parsedRows.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono font-bold tabular-nums">
                      <span className="text-[#15803D]">{csvSummary.readyRows.length} Ready</span>
                      {csvSummary.duplicateCount > 0 && (
                        <span className="text-[#B45309]">
                          {csvSummary.duplicateCount} Duplicate (Skipped)
                        </span>
                      )}
                      {csvSummary.invalidCount > 0 && (
                        <span className="text-[#DC2626]">{csvSummary.invalidCount} Invalid</span>
                      )}
                      <span className="text-[#4C2BBF]">
                        +{csvSummary.danceEntCount} Dance &amp; Entertainment
                      </span>
                    </div>
                    {rawText && (
                      <button
                        type="button"
                        onClick={() => setRawText('')}
                        className="cursor-pointer text-[11px] font-semibold text-[#524F62] hover:text-[#DC2626]"
                      >
                        Clear List
                      </button>
                    )}
                  </div>

                  <div className="max-h-60 overflow-auto rounded-xl border border-[#110D24]/12">
                    <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                      <thead className="sticky top-0 bg-[#F7F6FB] text-[10px] font-bold tracking-wider text-[#524F62] uppercase">
                        <tr>
                          <th className="px-3 py-2">Row</th>
                          <th className="px-3 py-2">Status</th>
                          <th className="px-3 py-2">Creator</th>
                          <th className="px-3 py-2">Category</th>
                          <th className="px-3 py-2">Tier</th>
                          <th className="px-3 py-2">City</th>
                          <th className="px-3 py-2 text-right">Followers</th>
                          <th className="px-3 py-2">IG Handle</th>
                          <th className="px-3 py-2 text-right">Fee (NPR)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#110D24]/8">
                        {parsedRows.map((row) => {
                          const catStyle = CATEGORY_STYLE_MAP[row.category];
                          return (
                            <tr
                              key={`${row.rowNumber}-${row.input.name}`}
                              className={
                                row.status === 'invalid'
                                  ? 'bg-[#FEF2F2]/70'
                                  : row.status === 'duplicate'
                                    ? 'bg-[#FFFBEB]/70'
                                    : 'bg-white'
                              }
                            >
                              <td className="px-3 py-2 font-mono text-[11px] text-[#524F62]">
                                {row.rowNumber}
                              </td>
                              <td className="px-3 py-2">
                                {row.status === 'ready' ? (
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    Ready
                                  </span>
                                ) : row.status === 'duplicate' ? (
                                  <span
                                    className="font-semibold text-[#B45309]"
                                    title={row.reason}
                                  >
                                    Duplicate
                                  </span>
                                ) : (
                                  <span
                                    className="font-semibold text-[#DC2626]"
                                    title={row.reason}
                                  >
                                    {row.reason ?? 'Invalid'}
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2 font-semibold text-[#110D24]">
                                {row.input.name || '—'}
                              </td>
                              <td className="px-3 py-2">
                                {catStyle.coded ? (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${catStyle.badgeClass}`}
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full ${catStyle.dotClass}`}
                                      aria-hidden="true"
                                    />
                                    {row.category}
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-[#524F62]">{row.category}</span>
                                )}
                              </td>
                              <td className="px-3 py-2 font-medium text-[#4C2BBF]">
                                {row.input.tier}
                              </td>
                              <td className="px-3 py-2 text-[#524F62]">{row.input.city}</td>
                              <td className="px-3 py-2 text-right font-mono tabular-nums">
                                {row.input.followers.toLocaleString('en-US')}
                              </td>
                              <td className="px-3 py-2 font-mono text-[11px] text-[#524F62]">
                                {row.input.instagramHandle || '—'}
                              </td>
                              <td className="px-3 py-2 text-right font-mono tabular-nums">
                                {row.input.agreedFee.toLocaleString('en-US')}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Footer for CSV Tab */}
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#110D24]/10 pt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] cursor-pointer rounded-lg border border-[#110D24]/15 px-5 py-2 text-xs font-bold text-[#524F62] uppercase hover:text-[#110D24]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting || csvSummary.readyRows.length === 0}
                  onClick={handleSubmitCsv}
                  className="min-h-[42px] cursor-pointer rounded-lg bg-[#110D24] px-6 py-2 text-xs font-bold tracking-wider text-[#F5C400] uppercase transition-colors hover:bg-[#4C2BBF] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting
                    ? `Adding ${csvSummary.readyRows.length} Creators...`
                    : `Add ${csvSummary.readyRows.length} ${csvSummary.readyRows.length === 1 ? 'Creator' : 'Creators'} to CRM`}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
