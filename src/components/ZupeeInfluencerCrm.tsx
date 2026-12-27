import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Check,
  Download,
  ExternalLink,
  FileDown,
  MessageSquareText,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  addBackupTag,
  CAMPAIGN_STAGES,
  CAMPAIGN_TARGETS,
  CATEGORY_STYLE_MAP,
  classifyInfluencerCategory,
  CURATED_NEPAL_BACKUP_ROSTER,
  CURATED_NEPAL_ROSTER,
  createInfluencer,
  DANCE_ENTERTAINMENT_TARGET_COUNT,
  DANCE_ENTERTAINMENT_TARGET_PCT,
  deleteInfluencerRecord,
  exportInfluencersCsv,
  FIELD_LIMITS,
  getDanceEntertainmentStats,
  getMissingBackupCreators,
  getMissingCuratedCreators,
  INFLUENCER_CATEGORIES,
  INFLUENCER_TIERS,
  isBackupCreator,
  loadCuratedBackupRoster,
  loadCuratedNepalRoster,
  patchInfluencerDeliverables,
  patchInfluencerWorkflow,
  PAYMENT_STATUSES,
  stripBackupTag,
  subscribeToInfluencers,
  syncCurated50PercentRoster,
  TIER_CONFIG,
  updateInfluencerFull,
  validateInfluencerInput,
  type CampaignStage,
  type InfluencerCategory,
  type InfluencerListSection,
  type InfluencerTier,
  type PaymentStatus,
  type ZupeeInfluencerInput,
  type ZupeeInfluencerRecord,
} from '../services/zupeeInfluencerCrm';
import { downloadZupeeInfluencerListPdf } from '../utils/zupeeInfluencerListPdf';
import { BulkAddCreatorsModal } from './BulkAddCreatorsModal';
import { CrmErrorBoundary } from './CrmErrorBoundary';

function formatNpr(amount: number): string {
  return `NPR ${amount.toLocaleString('en-US')}`;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

function createEmptyInput(listSection: InfluencerListSection = 'tracking'): ZupeeInfluencerInput {
  return {
    name: '',
    niche: 'Dance',
    city: 'Kathmandu',
    tier: 'Micro',
    followers: 15000,
    instagramHandle: '',
    facebookHandle: '',
    tiktokHandle: '',
    agreedFee: TIER_CONFIG.Micro.defaultFee,
    adjustedFee: TIER_CONFIG.Micro.defaultFee,
    listSection,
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
    notes: '',
  };
}

interface InlinePriceInputProps {
  value: number;
  ariaLabel: string;
  disabled?: boolean;
  highlight?: 'real' | 'adjusted';
  onCommit: (nextValue: number) => void;
}

function InlinePriceInput({
  value,
  ariaLabel,
  disabled,
  highlight = 'real',
  onCommit,
}: InlinePriceInputProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function commit() {
    const parsed = Math.min(FIELD_LIMITS.maxFee, Math.max(0, Math.round(Number(draft) || 0)));
    setDraft(String(parsed));
    if (parsed !== value) {
      onCommit(parsed);
    }
  }

  return (
    <input
      type="number"
      min={0}
      max={FIELD_LIMITS.maxFee}
      step={500}
      value={draft}
      disabled={disabled}
      aria-label={ariaLabel}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          (e.currentTarget as HTMLInputElement).blur();
        } else if (e.key === 'Escape') {
          setDraft(String(value));
          (e.currentTarget as HTMLInputElement).blur();
        }
      }}
      className={`w-[96px] rounded border px-2 py-1 text-right font-mono text-xs font-bold tabular-nums focus:border-[#4C2BBF] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
        highlight === 'adjusted'
          ? 'border-[#4C2BBF]/30 bg-[#EDE9FE]/45 text-[#4C2BBF]'
          : 'border-[#110D24]/15 bg-white text-[#110D24]'
      }`}
    />
  );
}

function stageTextColor(stage: CampaignStage): string {
  switch (stage) {
    case 'Published':
    case 'Completed':
      return 'text-[#15803D]';
    case 'In Review':
    case 'In Production':
      return 'text-[#B45309]';
    case 'Client Approved':
    case 'Briefed':
      return 'text-[#4C2BBF]';
    default:
      return 'text-[#524F62]';
  }
}

function formatPaymentLabel(status: PaymentStatus): string {
  return status === 'Pending' ? 'Unpaid' : status;
}

function paymentTextColor(status: PaymentStatus): string {
  switch (status) {
    case 'Paid':
      return 'text-[#15803D]';
    case 'Partial':
      return 'text-[#B45309]';
    default:
      return 'text-[#DC2626]';
  }
}

interface ZupeeInfluencerCrmProps {
  onRecordsChange?: (records: ZupeeInfluencerRecord[]) => void;
  onSelectForMessage?: (record: ZupeeInfluencerRecord) => void;
}

function ZupeeInfluencerCrmInner({
  onRecordsChange,
  onSelectForMessage,
}: ZupeeInfluencerCrmProps) {
  const [records, setRecords] = useState<ZupeeInfluencerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [pdfSaved, setPdfSaved] = useState(false);

  // Separated list view switcher: 'research' (Research List) | 'tracking' (Active List)
  const [activeListTab, setActiveListTab] = useState<InfluencerListSection>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('zupee_crm_active_list_tab');
      if (saved === 'tracking' || saved === 'research') return saved;
    }
    return 'research';
  });

  function switchListTab(tab: InfluencerListSection) {
    setActiveListTab(tab);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('zupee_crm_active_list_tab', tab);
    }
  }

  // Filters — shared tier/category filters + independent section searches
  const [researchSearch, setResearchSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [rosterFilter, setRosterFilter] = useState<'ALL' | 'PRIMARY' | 'BACKUP'>('ALL');
  const [tierFilter, setTierFilter] = useState<InfluencerTier | 'ALL'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<InfluencerCategory | 'ALL'>('ALL');
  const [stageFilter, setStageFilter] = useState<CampaignStage | 'ALL'>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | 'ALL' | 'UNPAID'>('ALL');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ZupeeInfluencerRecord | null>(null);
  const [formData, setFormData] = useState<ZupeeInfluencerInput>(createEmptyInput('tracking'));
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Two-step inline delete confirmation (no window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const autoLoadedPrimaryRef = useRef(false);
  const autoLoadedBackupRef = useRef(false);

  useEffect(() => {
    setLoading(true);
    setActionError(null);

    const unsubscribe = subscribeToInfluencers(
      (items) => {
        setRecords(items);
        onRecordsChange?.(items);
        setLoading(false);

        const missingPrimary = getMissingCuratedCreators(items);
        const missingBackup = getMissingBackupCreators(items);

        if (items.length === 0 && !autoLoadedPrimaryRef.current) {
          autoLoadedPrimaryRef.current = true;
          const alreadySeededPrimary =
            typeof window !== 'undefined' &&
            window.localStorage.getItem('zupee_nepal_70_70de_roster_loaded') === '1';
          if (!alreadySeededPrimary && missingPrimary.length > 0) {
            setSeeding(true);
            loadCuratedNepalRoster(items)
              .then(() => {
                if (typeof window !== 'undefined') {
                  window.localStorage.setItem('zupee_nepal_70_70de_roster_loaded', '1');
                }
              })
              .catch((err) => {
                setActionError(
                  err instanceof Error ? err.message : 'Failed to load 30-creator roster.',
                );
              })
              .finally(() => {
                setSeeding(false);
              });
          }
        }
        // Intentionally avoid auto-appending onto populated workspaces so user-managed 50/50 mixes stay intact.
        void autoLoadedBackupRef;
        void missingBackup;
      },
      (err) => {
        setLoading(false);
        setFatalError(err);
      },
    );

    return unsubscribe;
  }, []);

  function openAddModal(defaultSection: InfluencerListSection = 'tracking') {
    setEditingRecord(null);
    setFormData(createEmptyInput(defaultSection));
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(record: ZupeeInfluencerRecord) {
    setEditingRecord(record);
    setFormData({
      name: record.name,
      niche: record.niche,
      city: record.city,
      tier: record.tier,
      followers: record.followers,
      instagramHandle: record.instagramHandle,
      facebookHandle: record.facebookHandle,
      tiktokHandle: record.tiktokHandle,
      agreedFee: record.agreedFee,
      adjustedFee: record.adjustedFee ?? record.agreedFee,
      listSection: record.listSection === 'tracking' ? 'tracking' : 'research',
      stage: record.stage,
      revisionsUsed: record.revisionsUsed,
      legalCleared: record.legalCleared,
      igPublished: record.igPublished,
      fbPublished: record.fbPublished,
      ttPublished: record.ttPublished,
      igUrl: record.igUrl,
      fbUrl: record.fbUrl,
      ttUrl: record.ttUrl,
      views: record.views,
      impressions: record.impressions,
      reach: record.reach,
      engagements: record.engagements,
      paymentStatus: record.paymentStatus,
      notes: record.notes,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveForm(e: FormEvent) {
    e.preventDefault();
    if (saving) return;

    const validationError = validateInfluencerInput(formData);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSaving(true);
    setFormError(null);
    setActionError(null);

    try {
      if (editingRecord) {
        await updateInfluencerFull(editingRecord.id, formData);
      } else {
        await createInfluencer(formData);
      }
      setModalOpen(false);
      setEditingRecord(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save creator record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStage(record: ZupeeInfluencerRecord, nextStage: CampaignStage) {
    if (record.stage === nextStage) return;
    setBusyRowId(record.id);
    setActionError(null);
    try {
      await patchInfluencerWorkflow(record.id, { stage: nextStage });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update stage.');
    } finally {
      setBusyRowId(null);
    }
  }

  async function handleQuickPayment(record: ZupeeInfluencerRecord, nextStatus: PaymentStatus) {
    if (record.paymentStatus === nextStatus) return;
    setBusyRowId(record.id);
    setActionError(null);
    try {
      await patchInfluencerWorkflow(record.id, { paymentStatus: nextStatus });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update payment status.');
    } finally {
      setBusyRowId(null);
    }
  }

  async function handleTogglePlatform(
    record: ZupeeInfluencerRecord,
    platform: 'igPublished' | 'fbPublished' | 'ttPublished',
  ) {
    setBusyRowId(record.id);
    setActionError(null);
    try {
      await patchInfluencerDeliverables(record.id, { [platform]: !record[platform] });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to toggle placement.');
    } finally {
      setBusyRowId(null);
    }
  }

  async function handleConfirmDelete(id: string) {
    setBusyRowId(id);
    setActionError(null);
    try {
      await deleteInfluencerRecord(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete creator.');
    } finally {
      setBusyRowId(null);
    }
  }

  const missingCuratedCount = useMemo(
    () => getMissingCuratedCreators(records).length,
    [records],
  );

  const missingBackupCount = useMemo(
    () => getMissingBackupCreators(records).length,
    [records],
  );

  async function handleLoadCuratedRoster() {
    if (seeding) return;
    setSeeding(true);
    setActionError(null);
    try {
      await loadCuratedNepalRoster(records);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('zupee_nepal_30_roster_loaded', '1');
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to load 30-creator roster.');
    } finally {
      setSeeding(false);
    }
  }

  async function handleLoadBackupRoster() {
    if (seeding) return;
    setSeeding(true);
    setActionError(null);
    try {
      await loadCuratedBackupRoster(records);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('zupee_nepal_70_70de_backup_loaded', '1');
      }
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : `Failed to load ${CURATED_NEPAL_BACKUP_ROSTER.length} backup creators.`,
      );
    } finally {
      setSeeding(false);
    }
  }

  async function handleSync50PercentRoster() {
    if (seeding) return;
    setSeeding(true);
    setActionError(null);
    setSyncNotice(null);
    try {
      const result = await syncCurated50PercentRoster(records);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('zupee_nepal_70_70de_roster_loaded', '1');
        window.localStorage.setItem('zupee_nepal_70_70de_backup_loaded', '1');
      }
      setSyncNotice(
        `Synced ${result.added} creators (24 Dance + 25 Entertainment = 70% D&E).`,
      );
      window.setTimeout(() => setSyncNotice(null), 6000);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to sync 70-creator 70% D&E roster.',
      );
    } finally {
      setSeeding(false);
    }
  }

  async function handleToggleBackupSlot(record: ZupeeInfluencerRecord) {
    setBusyRowId(record.id);
    setActionError(null);
    try {
      const nextNotes = isBackupCreator(record)
        ? stripBackupTag(record.notes)
        : addBackupTag(record.notes);
      await patchInfluencerWorkflow(record.id, { notes: nextNotes });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to switch roster slot.');
    } finally {
      setBusyRowId(null);
    }
  }

  async function handleMoveSection(
    record: ZupeeInfluencerRecord,
    nextSection: InfluencerListSection,
  ) {
    setBusyRowId(record.id);
    setActionError(null);
    try {
      await patchInfluencerWorkflow(record.id, { listSection: nextSection });
      setSyncNotice(
        nextSection === 'tracking'
          ? `Moved ${record.name} to the Active List.`
          : `Moved ${record.name} back to the Research List.`,
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to move influencer.');
    } finally {
      setBusyRowId(null);
    }
  }

  async function handleQuickPriceUpdate(
    record: ZupeeInfluencerRecord,
    field: 'agreedFee' | 'adjustedFee',
    nextValue: number,
  ) {
    const safeVal = Math.min(FIELD_LIMITS.maxFee, Math.max(0, Math.round(nextValue)));
    const currentVal = field === 'agreedFee' ? record.agreedFee : (record.adjustedFee ?? record.agreedFee);
    if (safeVal === currentVal) return;

    setBusyRowId(record.id);
    setActionError(null);
    try {
      await patchInfluencerWorkflow(record.id, { [field]: safeVal });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update price.');
    } finally {
      setBusyRowId(null);
    }
  }

  const researchRecords = useMemo(
    () => records.filter((r) => r.listSection !== 'tracking'),
    [records],
  );
  const trackingRecords = useMemo(
    () => records.filter((r) => r.listSection === 'tracking'),
    [records],
  );

  // Computed KPI Metrics (Real Price = agreedFee, Adjusted Price = adjustedFee)
  const stats = useMemo(() => {
    const primaryRecords = records.filter((r) => !isBackupCreator(r));
    const backupRecords = records.filter((r) => isBackupCreator(r));
    const getAdj = (r: ZupeeInfluencerRecord) => r.adjustedFee ?? r.agreedFee;

    const totalCreators = primaryRecords.length;
    const backupCreators = backupRecords.length;

    const allocatedFee = primaryRecords.reduce((sum, r) => sum + r.agreedFee, 0);
    const adjustedFeeSum = primaryRecords.reduce((sum, r) => sum + getAdj(r), 0);
    const priceDiff = allocatedFee - adjustedFeeSum;

    const backupFee = backupRecords.reduce((sum, r) => sum + r.agreedFee, 0);
    const paidFee = primaryRecords
      .filter((r) => r.paymentStatus === 'Paid')
      .reduce((sum, r) => sum + r.agreedFee, 0);
    const adjustedPaidFee = primaryRecords
      .filter((r) => r.paymentStatus === 'Paid')
      .reduce((sum, r) => sum + getAdj(r), 0);
    const unpaidFee = Math.max(0, allocatedFee - paidFee);
    const adjustedUnpaidFee = Math.max(0, adjustedFeeSum - adjustedPaidFee);

    const researchCount = researchRecords.length;
    const trackingCount = trackingRecords.length;
    const researchRealFee = researchRecords.reduce((sum, r) => sum + r.agreedFee, 0);
    const researchAdjustedFee = researchRecords.reduce((sum, r) => sum + getAdj(r), 0);
    const trackingRealFee = trackingRecords.reduce((sum, r) => sum + r.agreedFee, 0);
    const trackingAdjustedFee = trackingRecords.reduce((sum, r) => sum + getAdj(r), 0);
    const trackingPaidAdjusted = trackingRecords
      .filter((r) => r.paymentStatus === 'Paid')
      .reduce((sum, r) => sum + getAdj(r), 0);
    const trackingUnpaidAdjusted = Math.max(0, trackingAdjustedFee - trackingPaidAdjusted);

    const paidCount = primaryRecords.filter((r) => r.paymentStatus === 'Paid').length;
    const unpaidCount = primaryRecords.length - paidCount;
    const trackingPaidCount = trackingRecords.filter((r) => r.paymentStatus === 'Paid').length;
    const trackingPartialCount = trackingRecords.filter((r) => r.paymentStatus === 'Partial').length;
    const trackingUnpaidCount = trackingRecords.length - trackingPaidCount;
    const allPaidCount = records.filter((r) => r.paymentStatus === 'Paid').length;
    const allPartialCount = records.filter((r) => r.paymentStatus === 'Partial').length;
    const allUnpaidCount = records.length - allPaidCount;

    const igLive = primaryRecords.filter((r) => r.igPublished).length;
    const fbLive = primaryRecords.filter((r) => r.fbPublished).length;
    const ttLive = primaryRecords.filter((r) => r.ttPublished).length;
    const totalPlacements = igLive + fbLive + ttLive;
    const totalViews = primaryRecords.reduce((sum, r) => sum + r.views, 0);
    const totalImpressions = primaryRecords.reduce((sum, r) => sum + r.impressions, 0);
    const totalReach = primaryRecords.reduce((sum, r) => sum + r.reach, 0);
    const totalEngagements = primaryRecords.reduce((sum, r) => sum + r.engagements, 0);
    const approvedOrBeyond = primaryRecords.filter((r) => r.stage !== 'Shortlisted').length;
    const avgEngagementRate =
      totalImpressions > 0 ? (totalEngagements / totalImpressions) * 100 : 0;

    const byTier = INFLUENCER_TIERS.map((tier) => {
      const tierPrimary = primaryRecords.filter((r) => r.tier === tier);
      const tierBackup = backupRecords.filter((r) => r.tier === tier);
      return {
        tier,
        count: tierPrimary.length,
        backupCount: tierBackup.length,
        quota: TIER_CONFIG[tier].quota,
        feeSum: tierPrimary.reduce((s, r) => s + r.agreedFee, 0),
        adjustedFeeSum: tierPrimary.reduce((s, r) => s + getAdj(r), 0),
        budgetCap: TIER_CONFIG[tier].budgetCap,
        range: TIER_CONFIG[tier].range,
      };
    });

    return {
      totalCreators,
      backupCreators,
      allocatedFee,
      adjustedFeeSum,
      priceDiff,
      backupFee,
      paidFee,
      unpaidFee,
      adjustedPaidFee,
      adjustedUnpaidFee,
      researchCount,
      trackingCount,
      researchRealFee,
      researchAdjustedFee,
      trackingRealFee,
      trackingAdjustedFee,
      trackingPaidAdjusted,
      trackingUnpaidAdjusted,
      paidCount,
      unpaidCount,
      trackingPaidCount,
      trackingPartialCount,
      trackingUnpaidCount,
      allPaidCount,
      allPartialCount,
      allUnpaidCount,
      igLive,
      fbLive,
      ttLive,
      totalPlacements,
      totalViews,
      totalImpressions,
      totalReach,
      totalEngagements,
      approvedOrBeyond,
      avgEngagementRate,
      byTier,
    };
  }, [records, researchRecords, trackingRecords]);

  const categoryCounts = useMemo(() => {
    const counts: Record<InfluencerCategory, number> = {
      Dance: 0,
      Entertainment: 0,
      'Sports & Athletics': 0,
      'Fitness & Gym': 0,
      'Adventure & Outdoor': 0,
      'Wellness & Nutrition': 0,
      General: 0,
    };
    for (const r of records) {
      counts[classifyInfluencerCategory(r.niche)] += 1;
    }
    return counts;
  }, [records]);

  const danceEntMix = useMemo(() => {
    const primary = records.filter((r) => !isBackupCreator(r));
    const backup = records.filter((r) => isBackupCreator(r));
    return {
      all: getDanceEntertainmentStats(records),
      primary: getDanceEntertainmentStats(primary),
      backup: getDanceEntertainmentStats(backup),
    };
  }, [records]);

  const filteredResearchRecords = useMemo(() => {
    const q = researchSearch.trim().toLowerCase();
    return researchRecords.filter((r) => {
      const category = classifyInfluencerCategory(r.niche);
      if (tierFilter !== 'ALL' && r.tier !== tierFilter) return false;
      if (categoryFilter !== 'ALL' && category !== categoryFilter) return false;
      if (q) {
        const hay = `${r.name} ${category} ${r.niche} ${r.city} ${r.instagramHandle} ${r.facebookHandle} ${r.tiktokHandle} ${r.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [researchRecords, researchSearch, tierFilter, categoryFilter]);

  const filteredTrackingRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trackingRecords.filter((r) => {
      const backup = isBackupCreator(r);
      const category = classifyInfluencerCategory(r.niche);
      if (rosterFilter === 'PRIMARY' && backup) return false;
      if (rosterFilter === 'BACKUP' && !backup) return false;
      if (tierFilter !== 'ALL' && r.tier !== tierFilter) return false;
      if (categoryFilter !== 'ALL' && category !== categoryFilter) return false;
      if (stageFilter !== 'ALL' && r.stage !== stageFilter) return false;
      if (paymentFilter === 'UNPAID' && r.paymentStatus === 'Paid') return false;
      if (
        paymentFilter !== 'ALL' &&
        paymentFilter !== 'UNPAID' &&
        r.paymentStatus !== paymentFilter
      )
        return false;
      if (q) {
        const hay = `${r.name} ${category} ${r.niche} ${r.city} ${r.instagramHandle} ${r.facebookHandle} ${r.tiktokHandle} ${r.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    trackingRecords,
    searchQuery,
    rosterFilter,
    tierFilter,
    categoryFilter,
    stageFilter,
    paymentFilter,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    researchSearch.trim() !== '' ||
    rosterFilter !== 'ALL' ||
    tierFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    stageFilter !== 'ALL' ||
    paymentFilter !== 'ALL';

  function resetFilters() {
    setSearchQuery('');
    setResearchSearch('');
    setRosterFilter('ALL');
    setTierFilter('ALL');
    setCategoryFilter('ALL');
    setStageFilter('ALL');
    setPaymentFilter('ALL');
  }

  return (
    <section
      id="section-crm"
      className="scroll-mt-20 border-y border-[#110D24]/12 bg-[#F7F6FB] py-16 text-[#110D24] sm:py-20 print:hidden"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* CRM Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#110D24]/12 pb-6">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#4C2BBF] uppercase">
              Campaign Operations Workspace · Ref {CAMPAIGN_TARGETS.totalCreators}-Creator Roster
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#110D24] uppercase [text-wrap:balance] sm:text-4xl">
              Zupee Nepal Influencer Tracking CRM
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#524F62]">
              Live Firestore tracker aligned with the 30-creator Nano-to-Mid-tier budget (NPR
              280,000), 90 cross-platform placements, and 2-round revision workflow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!loading && records.length === 0 && missingCuratedCount > 0 && (
              <button
                type="button"
                onClick={handleLoadCuratedRoster}
                disabled={seeding}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#4C2BBF]/30 bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#4C2BBF] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#4C2BBF] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>{seeding ? 'Loading...' : 'Load 30 Primary'}</span>
              </button>
            )}

            {!loading && records.length === 0 && missingBackupCount > 0 && (
              <button
                type="button"
                onClick={handleLoadBackupRoster}
                disabled={seeding}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#110D24]/20 bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#110D24] uppercase whitespace-nowrap shrink-0 transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {seeding
                    ? 'Loading...'
                    : `Load ${CURATED_NEPAL_BACKUP_ROSTER.length} Backups`}
                </span>
              </button>
            )}

            {!loading &&
              records.length > 0 &&
              (!danceEntMix.all.meetsTarget || records.length !== 70) && (
                <button
                  type="button"
                  onClick={handleSync50PercentRoster}
                  disabled={seeding}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#F5C400] px-4 py-2.5 text-xs font-bold tracking-wider text-[#0D0A1A] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#110D24] hover:text-[#F5C400] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${seeding ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{seeding ? 'Syncing 70%...' : 'Apply 70% D&E (70)'}</span>
                </button>
              )}

            <button
              type="button"
              onClick={() => openAddModal(activeListTab)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#110D24] px-5 py-2.5 text-xs font-bold tracking-wider text-[#F5C400] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#4C2BBF] hover:text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{activeListTab === 'tracking' ? 'Add to Active List' : 'Add to Research'}</span>
            </button>

            <button
              type="button"
              onClick={() => setBulkModalOpen(true)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#110D24]/20 bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#110D24] uppercase whitespace-nowrap shrink-0 transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF]"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Bulk Add</span>
            </button>

            <button
              type="button"
              onClick={() => {
                downloadZupeeInfluencerListPdf(records);
                setPdfSaved(true);
                window.setTimeout(() => setPdfSaved(false), 3000);
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#4C2BBF] px-4 py-2.5 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#3e22a0]"
            >
              {pdfSaved ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>PDF Downloaded</span>
                </>
              ) : (
                <>
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => exportInfluencersCsv(records)}
              disabled={records.length === 0}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#110D24]/15 bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#110D24] uppercase whitespace-nowrap shrink-0 transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="mt-7 space-y-6">
          {/* Protected Workspace Summary Line */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#524F62]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#110D24]">Protected CRM Admin Workspace</span>
              <span aria-hidden="true">·</span>
              <span>Password required</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#15803D] tabular-nums">
                {stats.paidCount} Paid
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#DC2626] tabular-nums">
                {stats.unpaidCount} Unpaid
              </span>
            </div>
          </div>

            {syncNotice && (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#15803D]/30 bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#14532D]">
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{syncNotice}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSyncNotice(null)}
                  className="cursor-pointer text-[#14532D] hover:text-[#110D24]"
                  aria-label="Dismiss notice"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {!loading &&
              records.length > 0 &&
              (!danceEntMix.all.meetsTarget || records.length !== 70) && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F5C400] bg-[#FFFBEB] px-5 py-4 text-[#110D24]">
                  <div className="space-y-1">
                    <p className="text-xs font-bold tracking-wider text-[#B45309] uppercase">
                      Saved database is out of date ({records.length} creators ·{' '}
                      {categoryCounts.Dance} Dance · {categoryCounts.Entertainment} Entertainment)
                    </p>
                    <p className="text-xs text-[#524F62]">
                      Replace the live Firestore list with the updated 70-creator roster (
                      <strong>24 Dance + 25 Entertainment = 70.0%</strong>, 30 Primary at NPR
                      280,000 + 40 Backup).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSync50PercentRoster}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#110D24] px-4 py-2 text-xs font-bold tracking-wider text-[#F5C400] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#4C2BBF] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${seeding ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {seeding ? 'Updating Database...' : 'Apply 70% D&E Roster Now (70)'}
                    </span>
                  </button>
                </div>
              )}

            {actionError && (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]">
                <span>{actionError}</span>
                <button
                  type="button"
                  onClick={() => setActionError(null)}
                  className="cursor-pointer text-[#991B1B] hover:text-[#110D24]"
                  aria-label="Dismiss error"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Dedicated List View Switcher: Research List | Active List */}
            <div
              role="tablist"
              aria-label="Switch between Research List and Active List"
              className="grid gap-4 md:grid-cols-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeListTab === 'research'}
                aria-controls="section-research-list"
                onClick={() => switchListTab('research')}
                className={`group cursor-pointer rounded-xl border-2 p-5 text-left transition-all ${
                  activeListTab === 'research'
                    ? 'border-[#4C2BBF] bg-[#4C2BBF] text-white shadow-md'
                    : 'border-[#4C2BBF]/25 bg-white text-[#110D24] hover:border-[#4C2BBF] hover:bg-[#F7F6FB]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase ${
                        activeListTab === 'research'
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EDE9FE] text-[#4C2BBF]'
                      }`}
                    >
                      01 · Research List
                    </span>
                    <h3
                      className={`font-display mt-2 text-lg font-extrabold ${
                        activeListTab === 'research' ? 'text-white' : 'text-[#110D24]'
                      }`}
                    >
                      Research List
                    </h3>
                    <p
                      className={`mt-0.5 text-xs ${
                        activeListTab === 'research' ? 'text-white/80' : 'text-[#524F62]'
                      }`}
                    >
                      Discover, shortlist, and compare creator rates before moving them to Active.
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <div
                      className={`text-2xl font-extrabold ${
                        activeListTab === 'research' ? 'text-[#F5C400]' : 'text-[#4C2BBF]'
                      }`}
                    >
                      {stats.researchCount}
                    </div>
                    <div
                      className={`text-[10px] font-bold tracking-wider uppercase ${
                        activeListTab === 'research' ? 'text-white/75' : 'text-[#524F62]'
                      }`}
                    >
                      Creators
                    </div>
                  </div>
                </div>
                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs tabular-nums ${
                    activeListTab === 'research' ? 'border-white/20' : 'border-[#110D24]/8'
                  }`}
                >
                  <div
                    className={`flex flex-wrap items-center gap-3 font-mono text-[11px] ${
                      activeListTab === 'research' ? 'text-white/85' : 'text-[#524F62]'
                    }`}
                  >
                    <span>
                      Real{' '}
                      <strong
                        className={activeListTab === 'research' ? 'text-white' : 'text-[#110D24]'}
                      >
                        {formatNpr(stats.researchRealFee)}
                      </strong>
                    </span>
                    <span>
                      Adj{' '}
                      <strong
                        className={
                          activeListTab === 'research' ? 'text-[#F5C400]' : 'text-[#4C2BBF]'
                        }
                      >
                        {formatNpr(stats.researchAdjustedFee)}
                      </strong>
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      activeListTab === 'research'
                        ? 'text-[#F5C400]'
                        : 'text-[#4C2BBF] transition-transform group-hover:translate-x-0.5'
                    }`}
                  >
                    {activeListTab === 'research' ? (
                      'Viewing now'
                    ) : (
                      <>
                        <span>Open list</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </span>
                </div>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeListTab === 'tracking'}
                aria-controls="section-tracking-list"
                onClick={() => switchListTab('tracking')}
                className={`group cursor-pointer rounded-xl border-2 p-5 text-left transition-all ${
                  activeListTab === 'tracking'
                    ? 'border-[#F5C400] bg-[#110D24] text-white shadow-md'
                    : 'border-[#110D24]/15 bg-white text-[#110D24] hover:border-[#110D24] hover:bg-[#F7F6FB]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase ${
                        activeListTab === 'tracking'
                          ? 'bg-[#F5C400]/20 text-[#F5C400]'
                          : 'bg-[#110D24]/8 text-[#110D24]'
                      }`}
                    >
                      02 · Active List
                    </span>
                    <h3
                      className={`font-display mt-2 text-lg font-extrabold ${
                        activeListTab === 'tracking' ? 'text-white' : 'text-[#110D24]'
                      }`}
                    >
                      Active List
                    </h3>
                    <p
                      className={`mt-0.5 text-xs ${
                        activeListTab === 'tracking' ? 'text-white/75' : 'text-[#524F62]'
                      }`}
                    >
                      Track confirmed creators, campaign stages, IG/FB/TT posts, and payouts.
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <div
                      className={`text-2xl font-extrabold ${
                        activeListTab === 'tracking' ? 'text-[#F5C400]' : 'text-[#110D24]'
                      }`}
                    >
                      {stats.trackingCount}
                    </div>
                    <div
                      className={`text-[10px] font-bold tracking-wider uppercase ${
                        activeListTab === 'tracking' ? 'text-white/70' : 'text-[#524F62]'
                      }`}
                    >
                      Active
                    </div>
                  </div>
                </div>
                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs tabular-nums ${
                    activeListTab === 'tracking' ? 'border-white/15' : 'border-[#110D24]/8'
                  }`}
                >
                  <div
                    className={`flex flex-wrap items-center gap-3 font-mono text-[11px] ${
                      activeListTab === 'tracking' ? 'text-white/80' : 'text-[#524F62]'
                    }`}
                  >
                    <span>
                      Real{' '}
                      <strong
                        className={activeListTab === 'tracking' ? 'text-white' : 'text-[#110D24]'}
                      >
                        {formatNpr(stats.trackingRealFee)}
                      </strong>
                    </span>
                    <span>
                      Adj{' '}
                      <strong
                        className={
                          activeListTab === 'tracking' ? 'text-[#F5C400]' : 'text-[#4C2BBF]'
                        }
                      >
                        {formatNpr(stats.trackingAdjustedFee)}
                      </strong>
                    </span>
                    <span
                      className={
                        activeListTab === 'tracking' ? 'text-[#86EFAC]' : 'text-[#15803D]'
                      }
                    >
                      {stats.trackingPaidCount} Paid
                    </span>
                    <span
                      className={
                        activeListTab === 'tracking' ? 'text-[#FCA5A5]' : 'text-[#DC2626]'
                      }
                    >
                      {stats.trackingUnpaidCount} Unpaid
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      activeListTab === 'tracking'
                        ? 'text-[#F5C400]'
                        : 'text-[#110D24] transition-transform group-hover:translate-x-0.5'
                    }`}
                  >
                    {activeListTab === 'tracking' ? (
                      'Viewing now'
                    ) : (
                      <>
                        <span>Open list</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </span>
                </div>
              </button>
            </div>

            {/* 2 Dedicated Pricing Sections: Real Price vs Adjusted Price */}
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Pricing Section 01: Real Price */}
              <div className="rounded-xl border border-[#110D24]/15 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-[#F7F6FB] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[#524F62] uppercase">
                      Pricing 01 · Standard Rate
                    </span>
                    <h3 className="font-display mt-1.5 text-base font-extrabold text-[#110D24]">
                      Real Price (Primary Pool)
                    </h3>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div
                      className={`text-2xl font-extrabold ${
                        stats.allocatedFee > CAMPAIGN_TARGETS.creatorPoolNpr
                          ? 'text-[#DC2626]'
                          : 'text-[#110D24]'
                      }`}
                    >
                      {formatNpr(stats.allocatedFee)}
                    </div>
                    <div className="text-[11px] text-[#524F62]">
                      Cap {formatNpr(CAMPAIGN_TARGETS.creatorPoolNpr)}
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#110D24]/10">
                  <div
                    className={`h-full rounded-full ${
                      stats.allocatedFee > CAMPAIGN_TARGETS.creatorPoolNpr
                        ? 'bg-[#DC2626]'
                        : 'bg-[#110D24]'
                    }`}
                    style={{
                      width: `${Math.min(100, (stats.allocatedFee / CAMPAIGN_TARGETS.creatorPoolNpr) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#110D24]/8 pt-3 text-xs tabular-nums sm:grid-cols-4">
                  <div>
                    <div className="text-[10px] font-bold text-[#524F62] uppercase">Active</div>
                    <div className="font-mono font-bold text-[#110D24]">
                      {formatNpr(stats.trackingRealFee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#524F62] uppercase">Research</div>
                    <div className="font-mono font-bold text-[#110D24]">
                      {formatNpr(stats.researchRealFee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#15803D] uppercase">Paid Real</div>
                    <div className="font-mono font-bold text-[#15803D]">
                      {formatNpr(stats.paidFee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#DC2626] uppercase">Unpaid Real</div>
                    <div className="font-mono font-bold text-[#DC2626]">
                      {formatNpr(stats.unpaidFee)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing Section 02: Adjusted Price */}
              <div className="rounded-xl border border-[#4C2BBF]/30 bg-[#F7F6FB] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[#4C2BBF] uppercase">
                        Pricing 02 · Negotiated Rate
                      </span>
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          stats.priceDiff > 0
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : stats.priceDiff < 0
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#110D24]/8 text-[#524F62]'
                        }`}
                      >
                        {stats.priceDiff > 0
                          ? `Save ${formatNpr(stats.priceDiff)}`
                          : stats.priceDiff < 0
                            ? `+${formatNpr(Math.abs(stats.priceDiff))} vs Real`
                            : 'Matches Real'}
                      </span>
                    </div>
                    <h3 className="font-display mt-1.5 text-base font-extrabold text-[#110D24]">
                      Adjusted Price (Primary Pool)
                    </h3>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div
                      className={`text-2xl font-extrabold ${
                        stats.adjustedFeeSum > CAMPAIGN_TARGETS.creatorPoolNpr
                          ? 'text-[#DC2626]'
                          : 'text-[#4C2BBF]'
                      }`}
                    >
                      {formatNpr(stats.adjustedFeeSum)}
                    </div>
                    <div className="text-[11px] text-[#524F62]">
                      vs Real {formatNpr(stats.allocatedFee)}
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#4C2BBF]/15">
                  <div
                    className={`h-full rounded-full ${
                      stats.adjustedFeeSum > CAMPAIGN_TARGETS.creatorPoolNpr
                        ? 'bg-[#DC2626]'
                        : 'bg-[#4C2BBF]'
                    }`}
                    style={{
                      width: `${Math.min(100, (stats.adjustedFeeSum / CAMPAIGN_TARGETS.creatorPoolNpr) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#4C2BBF]/15 pt-3 text-xs tabular-nums sm:grid-cols-4">
                  <div>
                    <div className="text-[10px] font-bold text-[#524F62] uppercase">Active</div>
                    <div className="font-mono font-bold text-[#4C2BBF]">
                      {formatNpr(stats.trackingAdjustedFee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#524F62] uppercase">Research</div>
                    <div className="font-mono font-bold text-[#4C2BBF]">
                      {formatNpr(stats.researchAdjustedFee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#15803D] uppercase">Paid Adj</div>
                    <div className="font-mono font-bold text-[#15803D]">
                      {formatNpr(stats.adjustedPaidFee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-[#DC2626] uppercase">Unpaid Adj</div>
                    <div className="font-mono font-bold text-[#DC2626]">
                      {formatNpr(stats.adjustedUnpaidFee)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Compact 3-Card Operational KPI Strip */}
            <div className="grid gap-4 sm:grid-cols-3">
              {/* KPI 1: Creators Rostered */}
              <div className="rounded-xl border border-[#110D24]/12 bg-white p-5">
                <div className="text-[11px] font-bold tracking-[0.12em] text-[#524F62] uppercase">
                  Creators Rostered
                </div>
                <div className="mt-2 flex items-baseline gap-1.5 font-mono tabular-nums">
                  <span className="text-2xl font-extrabold text-[#110D24]">
                    {stats.totalCreators}
                  </span>
                  <span className="text-xs font-semibold text-[#524F62]">
                    / {CAMPAIGN_TARGETS.totalCreators} primary
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#110D24]/10">
                  <div
                    className="h-full rounded-full bg-[#4C2BBF]"
                    style={{
                      width: `${Math.min(100, (stats.totalCreators / CAMPAIGN_TARGETS.totalCreators) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-2.5 text-xs text-[#524F62] tabular-nums">
                  +{stats.backupCreators} backup ready · {stats.approvedOrBeyond} approved
                </div>
              </div>

              {/* KPI 2: Live Platform Placements */}
              <div className="rounded-xl border border-[#110D24]/12 bg-white p-5">
                <div className="text-[11px] font-bold tracking-[0.12em] text-[#524F62] uppercase">
                  Live Placements
                </div>
                <div className="mt-2 flex items-baseline gap-1.5 font-mono tabular-nums">
                  <span className="text-2xl font-extrabold text-[#110D24]">
                    {stats.totalPlacements}
                  </span>
                  <span className="text-xs font-semibold text-[#524F62]">
                    / {CAMPAIGN_TARGETS.totalPlacements} target
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#110D24]/10">
                  <div
                    className="h-full rounded-full bg-[#15803D]"
                    style={{
                      width: `${Math.min(100, (stats.totalPlacements / CAMPAIGN_TARGETS.totalPlacements) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-2.5 font-mono text-xs text-[#524F62] tabular-nums">
                  IG {stats.igLive}/30 · FB {stats.fbLive}/30 · TT {stats.ttLive}/30
                </div>
              </div>

              {/* KPI 3: Gross Impressions & Unique Reach */}
              <div className="rounded-xl border border-[#F5C400]/40 bg-[#110D24] p-5 text-white">
                <div className="text-[11px] font-bold tracking-[0.12em] text-[#F5C400] uppercase">
                  Impressions vs. 450K Target
                </div>
                <div className="mt-2 flex items-baseline gap-1.5 font-mono tabular-nums">
                  <span className="text-2xl font-extrabold text-white">
                    {formatCompact(stats.totalImpressions)}
                  </span>
                  <span className="text-xs text-white/65">
                    ({Math.round((stats.totalImpressions / CAMPAIGN_TARGETS.impressionsTarget) * 100)}
                    %)
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-[#F5C400]"
                    style={{
                      width: `${Math.min(100, (stats.totalImpressions / CAMPAIGN_TARGETS.impressionsTarget) * 100)}%`,
                    }}
                  />
                </div>
                <div className="mt-2.5 font-mono text-xs text-white/75 tabular-nums">
                  Reach {formatCompact(stats.totalReach)} · ER {stats.avgEngagementRate.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Interactive 4-Tier Quota Filter Strip */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {stats.byTier.map((t) => {
                const active = tierFilter === t.tier;
                const overQuota = t.count > t.quota;
                const tierDiff = t.feeSum - t.adjustedFeeSum;
                return (
                  <button
                    key={t.tier}
                    type="button"
                    onClick={() => setTierFilter(active ? 'ALL' : t.tier)}
                    className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[#4C2BBF] bg-[#110D24] text-white'
                        : 'border-[#110D24]/12 bg-white text-[#110D24] hover:border-[#4C2BBF]/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <span className="font-display text-sm font-extrabold">{t.tier}</span>
                      <span
                        className={`shrink-0 font-mono text-xs tabular-nums ${
                          active ? 'text-[#F5C400]' : 'text-[#524F62]'
                        }`}
                      >
                        {t.range}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 font-mono text-xs tabular-nums">
                      <span
                        className={
                          overQuota
                            ? 'font-bold text-[#DC2626]'
                            : active
                              ? 'font-bold text-white'
                              : 'font-bold text-[#4C2BBF]'
                        }
                      >
                        {t.count}/{t.quota} primary
                        {t.backupCount > 0 ? ` · +${t.backupCount} bkp` : ''}
                      </span>
                      <span className={`shrink-0 ${active ? 'text-white/75' : 'text-[#524F62]'}`}>
                        {formatNpr(t.adjustedFeeSum)} / {(t.budgetCap / 1000).toFixed(0)}K
                      </span>
                    </div>
                    {tierDiff !== 0 && (
                      <div
                        className={`mt-1 font-mono text-[10px] tabular-nums ${
                          active ? 'text-[#86EFAC]' : 'text-[#524F62]'
                        }`}
                      >
                        Real {formatNpr(t.feeSum)} ({tierDiff > 0 ? `-${formatNpr(tierDiff)}` : `+${formatNpr(Math.abs(tierDiff))}`})
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Shared Category Color Key / Filter Strip + 70% Dance & Entertainment Target */}
            <div className="space-y-3 rounded-xl border border-[#110D24]/12 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Category color legend and quick filter"
                  className="flex flex-wrap items-center gap-2"
                >
                  <span className="mr-1 text-[11px] font-bold tracking-[0.12em] text-[#524F62] uppercase">
                    Categories (Filters Both Lists):
                  </span>
                  {INFLUENCER_CATEGORIES.map((cat) => {
                    const style = CATEGORY_STYLE_MAP[cat];
                    const active = categoryFilter === cat;
                    const count = categoryCounts[cat];

                    if (!style.coded) {
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategoryFilter(active ? 'ALL' : cat)}
                          className={`cursor-pointer px-1.5 py-1 text-[11px] whitespace-nowrap transition-colors tabular-nums ${
                            active
                              ? 'font-bold text-[#110D24] underline underline-offset-4'
                              : 'font-medium text-[#524F62] hover:text-[#110D24]'
                          }`}
                          title="General category (intentionally uncoded)"
                        >
                          {cat} ({count})
                        </button>
                      );
                    }

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(active ? 'ALL' : cat)}
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-all tabular-nums ${
                          style.badgeClass
                        } ${active ? 'ring-2 ring-[#110D24]/30 ring-offset-1' : 'hover:opacity-85'}`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${style.dotClass}`}
                          aria-hidden="true"
                        />
                        <span>{cat}</span>
                        <span className="font-mono opacity-80">{count}</span>
                      </button>
                    );
                  })}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="cursor-pointer px-2 py-1 text-xs font-bold text-[#4C2BBF] uppercase whitespace-nowrap shrink-0 hover:underline"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>

              {/* Dance & Entertainment 70% Target Tracker */}
              {!loading && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs ${
                    danceEntMix.all.meetsTarget
                      ? 'border-[#15803D]/25 bg-[#F0FDF4] text-[#14532D]'
                      : 'border-[#B45309]/30 bg-[#FFFBEB] text-[#78350F]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-bold tracking-wider uppercase">
                      Dance + Entertainment Target ({DANCE_ENTERTAINMENT_TARGET_PCT}% · {DANCE_ENTERTAINMENT_TARGET_COUNT}/70):
                    </span>
                    <span className="font-mono font-extrabold tabular-nums">
                      {danceEntMix.all.percentage}% ({danceEntMix.all.combined}/{danceEntMix.all.total})
                    </span>
                    <span className="font-mono text-[11px] opacity-85 tabular-nums">
                      Primary {danceEntMix.primary.combined}/{danceEntMix.primary.total} (
                      {danceEntMix.primary.percentage}%) · Backup {danceEntMix.backup.combined}/
                      {danceEntMix.backup.total} ({danceEntMix.backup.percentage}%)
                    </span>
                  </div>

                  {(!danceEntMix.all.meetsTarget || records.length !== 70) && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSync50PercentRoster}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#110D24] px-3 py-1.5 text-[11px] font-bold text-[#F5C400] uppercase whitespace-nowrap transition-colors hover:bg-[#4C2BBF] hover:text-white disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${seeding ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{seeding ? 'Updating...' : 'Apply 70% D&E Roster (70)'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* ============================================================== */}
            {/* SEPARATED VIEW 01: RESEARCH LIST                               */}
            {/* ============================================================== */}
            {activeListTab === 'research' && (
              <section
                id="section-research-list"
                role="tabpanel"
                aria-label="Research List"
                className="scroll-mt-6 overflow-hidden rounded-2xl border border-[#4C2BBF]/25 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#4C2BBF]/15 bg-[#F7F6FB] px-5 py-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#4C2BBF] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-white uppercase">
                        01 · Research List
                      </span>
                      <h3 className="font-display text-lg font-extrabold text-[#110D24]">
                        Influencer Research List
                      </h3>
                      <span className="font-mono text-xs font-bold text-[#4C2BBF] tabular-nums">
                        ({filteredResearchRecords.length}
                        {filteredResearchRecords.length !== stats.researchCount
                          ? ` of ${stats.researchCount}`
                          : ''}
                        )
                      </span>
                    </div>
                    <p className="text-xs text-[#524F62] tabular-nums">
                      Shortlist candidates, edit <strong>Real Price</strong> vs{' '}
                      <strong>Adjusted Price</strong> inline (press Enter or click away to save),
                      and click <strong>Move to Active</strong> when confirmed. · Real{' '}
                      <strong className="font-mono text-[#110D24]">
                        {formatNpr(stats.researchRealFee)}
                      </strong>{' '}
                      · Adj{' '}
                      <strong className="font-mono text-[#4C2BBF]">
                        {formatNpr(stats.researchAdjustedFee)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkModalOpen(true)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#4C2BBF]/30 bg-white px-3.5 py-2 text-[11px] font-bold tracking-wider text-[#4C2BBF] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#4C2BBF] hover:text-white"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Bulk Add</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openAddModal('research')}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#4C2BBF] px-3.5 py-2 text-[11px] font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#110D24]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add to Research</span>
                    </button>
                  </div>
                </div>

                <>
                  <div className="border-b border-[#110D24]/8 bg-white px-5 py-3">
                    <div className="relative max-w-md">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#524F62]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={researchSearch}
                        onChange={(e) => setResearchSearch(e.target.value)}
                        placeholder="Search research list by name, handle, city, or note..."
                        aria-label="Search research list"
                        className="min-h-[38px] w-full rounded-lg border border-[#110D24]/15 bg-[#F7F6FB] py-1.5 pr-3 pl-9 text-xs text-[#110D24] placeholder:text-[#524F62]/70 focus:border-[#4C2BBF] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {loading ? (
                    <div className="divide-y divide-[#110D24]/8 p-5">
                      {[0, 1, 2].map((row) => (
                        <div key={row} className="flex items-center justify-between gap-4 py-3">
                          <div className="space-y-2">
                            <div className="h-3.5 w-40 animate-pulse rounded bg-[#110D24]/10" />
                            <div className="h-2.5 w-28 animate-pulse rounded bg-[#110D24]/8" />
                          </div>
                          <div className="h-3.5 w-24 animate-pulse rounded bg-[#110D24]/8" />
                          <div className="h-3.5 w-20 animate-pulse rounded bg-[#110D24]/8" />
                        </div>
                      ))}
                    </div>
                  ) : researchRecords.length === 0 ? (
                    <div className="px-6 py-10 text-center">
                      <Users className="mx-auto h-8 w-8 text-[#4C2BBF]/70" aria-hidden="true" />
                      <h4 className="font-display mt-2.5 text-base font-extrabold text-[#110D24]">
                        Research List Is Empty
                      </h4>
                      <p className="mx-auto mt-1 max-w-md text-xs text-[#524F62]">
                        {records.length === 0
                          ? 'Load all 30 researched Nepal creators or add candidates manually to start shortlisting.'
                          : 'All current influencers have been moved to the Tracking List.'}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                        {records.length === 0 && (
                          <button
                            type="button"
                            onClick={handleLoadCuratedRoster}
                            disabled={seeding}
                            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#110D24] px-4 py-2 text-[11px] font-bold tracking-wider text-[#F5C400] uppercase hover:bg-[#4C2BBF] hover:text-white disabled:opacity-60"
                          >
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {seeding
                                ? 'Loading...'
                                : `Load ${CURATED_NEPAL_ROSTER.length} Creators`}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openAddModal('research')}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#4C2BBF]/30 bg-[#EDE9FE]/50 px-4 py-2 text-[11px] font-bold tracking-wider text-[#4C2BBF] uppercase hover:bg-[#4C2BBF] hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Manually</span>
                        </button>
                      </div>
                    </div>
                  ) : filteredResearchRecords.length === 0 ? (
                    <div className="px-6 py-10 text-center">
                      <p className="text-xs font-semibold text-[#110D24]">
                        No research creators match your search or filters.
                      </p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-2 cursor-pointer text-[11px] font-bold text-[#4C2BBF] uppercase hover:underline"
                      >
                        Reset all filters
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-b border-[#110D24]/10 bg-[#110D24]/5 text-[11px] font-bold tracking-wider text-[#524F62] uppercase">
                          <tr>
                            <th className="px-4 py-2.5">Creator &amp; Handles</th>
                            <th className="px-4 py-2.5">Tier &amp; Followers</th>
                            <th className="px-4 py-2.5 text-right">Real Price (NPR)</th>
                            <th className="px-4 py-2.5 text-right">Adjusted Price (NPR)</th>
                            <th className="px-4 py-2.5">Research Notes</th>
                            <th className="px-4 py-2.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#110D24]/8">
                          {filteredResearchRecords.map((r) => {
                            const isBusy = busyRowId === r.id;
                            const isBackup = isBackupCreator(r);
                            const category = classifyInfluencerCategory(r.niche);
                            const catStyle = CATEGORY_STYLE_MAP[category];
                            const adjVal = r.adjustedFee ?? r.agreedFee;
                            const diff = r.agreedFee - adjVal;

                            return (
                              <tr
                                key={r.id}
                                className={`align-top transition-colors hover:bg-[#F7F6FB]/80 ${
                                  isBackup ? 'bg-[#F7F6FB]/35' : ''
                                }`}
                              >
                                <td className="px-4 py-3">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-[#110D24]">{r.name}</span>
                                    {isBackup && (
                                      <span className="font-mono text-[10px] font-bold tracking-wider text-[#B45309] uppercase">
                                        Backup
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#524F62]">
                                    {catStyle.coded ? (
                                      <span
                                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${catStyle.badgeClass}`}
                                      >
                                        <span
                                          className={`h-1.5 w-1.5 rounded-full ${catStyle.dotClass}`}
                                          aria-hidden="true"
                                        />
                                        <span>{category}</span>
                                      </span>
                                    ) : (
                                      <span className="text-[11px] font-medium text-[#524F62]">
                                        {category}
                                      </span>
                                    )}
                                    <span className="text-[11px]">
                                      {r.niche} · {r.city}
                                    </span>
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] text-[#524F62]">
                                    {r.instagramHandle && (
                                      <a
                                        href={`https://www.instagram.com/${r.instagramHandle.replace(/^@+/, '')}/`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[#4C2BBF] hover:underline"
                                      >
                                        <span>IG: {r.instagramHandle}</span>
                                        <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                                      </a>
                                    )}
                                    {r.tiktokHandle && <span>TT: {r.tiktokHandle}</span>}
                                  </div>
                                </td>

                                <td className="px-4 py-3">
                                  <div className="text-xs font-bold text-[#4C2BBF]">{r.tier}</div>
                                  <div className="mt-0.5 font-mono text-xs text-[#110D24] tabular-nums">
                                    {r.followers.toLocaleString('en-US')} followers
                                  </div>
                                </td>

                                <td className="px-4 py-3 text-right">
                                  <div className="flex justify-end">
                                    <InlinePriceInput
                                      value={r.agreedFee}
                                      ariaLabel={`Real price in NPR for ${r.name}`}
                                      disabled={isBusy}
                                      highlight="real"
                                      onCommit={(val) =>
                                        handleQuickPriceUpdate(r, 'agreedFee', val)
                                      }
                                    />
                                  </div>
                                </td>

                                <td className="px-4 py-3 text-right">
                                  <div className="flex flex-col items-end gap-1">
                                    <InlinePriceInput
                                      value={adjVal}
                                      ariaLabel={`Adjusted price in NPR for ${r.name}`}
                                      disabled={isBusy}
                                      highlight="adjusted"
                                      onCommit={(val) =>
                                        handleQuickPriceUpdate(r, 'adjustedFee', val)
                                      }
                                    />
                                    {diff !== 0 && (
                                      <span
                                        className={`font-mono text-[10px] font-bold tabular-nums ${
                                          diff > 0 ? 'text-[#15803D]' : 'text-[#B45309]'
                                        }`}
                                      >
                                        {diff > 0
                                          ? `Save ${formatNpr(diff)}`
                                          : `+${formatNpr(Math.abs(diff))}`}
                                      </span>
                                    )}
                                  </div>
                                </td>

                                <td className="max-w-[210px] px-4 py-3">
                                  <p className="line-clamp-2 text-xs text-[#524F62]">
                                    {stripBackupTag(r.notes) || '—'}
                                  </p>
                                </td>

                                <td className="px-4 py-3 text-right">
                                  {confirmDeleteId === r.id ? (
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleConfirmDelete(r.id)}
                                        className="cursor-pointer rounded bg-[#DC2626] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#B91C1C]"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="cursor-pointer rounded border border-[#110D24]/15 px-2 py-1 text-[11px] font-semibold text-[#524F62] hover:text-[#110D24]"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleMoveSection(r, 'tracking')}
                                        title={`Move ${r.name} to Active List`}
                                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md bg-[#110D24] px-2.5 text-[11px] font-bold text-[#F5C400] whitespace-nowrap transition-colors hover:bg-[#4C2BBF] hover:text-white disabled:opacity-50"
                                      >
                                        <span>Move to Active</span>
                                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                                      </button>
                                      {onSelectForMessage && (
                                        <button
                                          type="button"
                                          onClick={() => onSelectForMessage(r)}
                                          title={`Generate outreach messages for ${r.name}`}
                                          aria-label={`Generate outreach messages for ${r.name}`}
                                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#4C2BBF]/25 bg-[#EDE9FE]/55 text-[#4C2BBF] transition-colors hover:bg-[#4C2BBF] hover:text-white"
                                        >
                                          <MessageSquareText
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                          />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => openEditModal(r)}
                                        aria-label={`Edit ${r.name}`}
                                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#110D24]/15 bg-white text-[#110D24] transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF]"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(r.id)}
                                        aria-label={`Delete ${r.name}`}
                                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#110D24]/15 bg-white text-[#524F62] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              </section>
            )}

            {/* ============================================================== */}
            {/* SEPARATED VIEW 02: ACTIVE LIST                                 */}
            {/* ============================================================== */}
            {activeListTab === 'tracking' && (
              <section
                id="section-tracking-list"
                role="tabpanel"
                aria-label="Active List"
                className="scroll-mt-6 overflow-hidden rounded-2xl border border-[#110D24]/20 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#110D24] px-5 py-4 text-white">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#F5C400] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[#110D24] uppercase">
                        02 · Active List
                      </span>
                      <h3 className="font-display text-lg font-extrabold text-white">
                        Active Influencers
                      </h3>
                      <span className="font-mono text-xs font-bold text-[#F5C400] tabular-nums">
                        ({filteredTrackingRecords.length}
                        {filteredTrackingRecords.length !== stats.trackingCount
                          ? ` of ${stats.trackingCount}`
                          : ''}
                        )
                      </span>
                    </div>
                    <p className="text-xs text-white/70 tabular-nums">
                      Real{' '}
                      <strong className="font-mono text-white">
                        {formatNpr(stats.trackingRealFee)}
                      </strong>{' '}
                      · Adjusted{' '}
                      <strong className="font-mono text-[#F5C400]">
                        {formatNpr(stats.trackingAdjustedFee)}
                      </strong>{' '}
                      · Paid Adj{' '}
                      <strong className="font-mono text-[#86EFAC]">
                        {formatNpr(stats.trackingPaidAdjusted)}
                      </strong>{' '}
                      · Unpaid Adj{' '}
                      <strong className="font-mono text-[#FCA5A5]">
                        {formatNpr(stats.trackingUnpaidAdjusted)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openAddModal('tracking')}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#F5C400] px-3.5 py-2 text-[11px] font-bold tracking-wider text-[#110D24] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-white"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add to Active List</span>
                    </button>
                  </div>
                </div>

                <>
                  {/* Active List Filter Toolbar */}
                  <div className="flex flex-col gap-3 border-b border-[#110D24]/10 bg-[#F7F6FB] p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div
                        role="group"
                        aria-label="Filter tracked influencers by roster slot"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#110D24]/10 bg-white p-1"
                      >
                        {(
                          [
                            { key: 'ALL', label: `All (${stats.trackingCount})` },
                            {
                              key: 'PRIMARY',
                              label: `Primary (${trackingRecords.filter((r) => !isBackupCreator(r)).length})`,
                            },
                            {
                              key: 'BACKUP',
                              label: `Backup (${trackingRecords.filter((r) => isBackupCreator(r)).length})`,
                            },
                          ] as const
                        ).map((slot) => (
                          <button
                            key={slot.key}
                            type="button"
                            onClick={() => setRosterFilter(slot.key)}
                            className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                              rosterFilter === slot.key
                                ? 'bg-[#110D24] text-[#F5C400]'
                                : 'text-[#524F62] hover:text-[#110D24]'
                            }`}
                          >
                            {slot.label}
                          </button>
                        ))}
                      </div>

                      <div className="relative min-w-[210px] flex-1">
                        <Search
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#524F62]"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search tracked creator, handle, city, or niche..."
                          aria-label="Search tracked influencers"
                          className="min-h-[38px] w-full rounded-lg border border-[#110D24]/15 bg-white py-1.5 pr-3 pl-9 text-xs text-[#110D24] placeholder:text-[#524F62]/70 focus:border-[#4C2BBF] focus:outline-none"
                        />
                      </div>

                      <div
                        role="group"
                        aria-label="Filter tracked influencers by payment status"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#110D24]/15 bg-white p-1"
                      >
                        <button
                          type="button"
                          onClick={() => setPaymentFilter('ALL')}
                          className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                            paymentFilter === 'ALL'
                              ? 'bg-[#110D24] text-[#F5C400]'
                              : 'text-[#524F62] hover:text-[#110D24]'
                          }`}
                        >
                          All ({stats.trackingCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentFilter('Paid')}
                          className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                            paymentFilter === 'Paid'
                              ? 'bg-[#15803D] text-white'
                              : 'text-[#15803D] hover:bg-[#15803D]/10'
                          }`}
                        >
                          Paid ({stats.trackingPaidCount})
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentFilter('UNPAID')}
                          className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                            paymentFilter === 'UNPAID' || paymentFilter === 'Pending'
                              ? 'bg-[#DC2626] text-white'
                              : 'text-[#DC2626] hover:bg-[#DC2626]/10'
                          }`}
                        >
                          Unpaid ({stats.trackingUnpaidCount})
                        </button>
                        {stats.trackingPartialCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setPaymentFilter('Partial')}
                            className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                              paymentFilter === 'Partial'
                                ? 'bg-[#B45309] text-white'
                                : 'text-[#B45309] hover:bg-[#B45309]/10'
                            }`}
                          >
                            Partial ({stats.trackingPartialCount})
                          </button>
                        )}
                      </div>

                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="cursor-pointer px-2 text-xs font-semibold text-[#4C2BBF] whitespace-nowrap shrink-0 hover:underline"
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>

                    {/* Stage Filter Pills */}
                    <div
                      role="group"
                      aria-label="Filter tracked influencers by campaign stage"
                      className="flex flex-wrap items-center gap-1 rounded-lg border border-[#110D24]/8 bg-white p-1"
                    >
                      <button
                        type="button"
                        onClick={() => setStageFilter('ALL')}
                        className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          stageFilter === 'ALL'
                            ? 'bg-[#110D24] text-[#F5C400]'
                            : 'text-[#524F62] hover:text-[#110D24]'
                        }`}
                      >
                        All Stages ({stats.trackingCount})
                      </button>
                      {CAMPAIGN_STAGES.map((stage) => {
                        const count = trackingRecords.filter((r) => r.stage === stage).length;
                        return (
                          <button
                            key={stage}
                            type="button"
                            onClick={() => setStageFilter(stage)}
                            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                              stageFilter === stage
                                ? 'bg-[#110D24] text-[#F5C400]'
                                : 'text-[#524F62] hover:text-[#110D24]'
                            }`}
                          >
                            {stage} ({count})
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {loading ? (
                    <div className="divide-y divide-[#110D24]/8 p-5">
                      {[0, 1, 2].map((row) => (
                        <div key={row} className="flex items-center justify-between gap-4 py-3.5">
                          <div className="space-y-2">
                            <div className="h-3.5 w-40 animate-pulse rounded bg-[#110D24]/10" />
                            <div className="h-2.5 w-28 animate-pulse rounded bg-[#110D24]/8" />
                          </div>
                          <div className="h-3.5 w-24 animate-pulse rounded bg-[#110D24]/8" />
                          <div className="h-3.5 w-20 animate-pulse rounded bg-[#110D24]/8" />
                        </div>
                      ))}
                    </div>
                  ) : trackingRecords.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <Users className="mx-auto h-9 w-9 text-[#4C2BBF]/70" aria-hidden="true" />
                      <h4 className="font-display mt-3 text-lg font-extrabold text-[#110D24]">
                        No Influencers in Active List Yet
                      </h4>
                      <p className="mx-auto mt-1.5 max-w-md text-xs text-[#524F62]">
                        Click <strong>Move to Active</strong> on any influencer in the{' '}
                        <strong>Research List</strong> to move them here, or add a confirmed creator
                        directly.
                      </p>
                      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openAddModal('tracking')}
                          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#110D24] px-5 py-2.5 text-xs font-bold tracking-wider text-[#F5C400] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#4C2BBF] hover:text-white"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Add to Active List</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => switchListTab('research')}
                          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#4C2BBF]/30 bg-[#F7F6FB] px-5 py-2.5 text-xs font-bold tracking-wider text-[#4C2BBF] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#4C2BBF] hover:text-white"
                        >
                          <span>Open Research List</span>
                        </button>
                      </div>
                    </div>
                  ) : filteredTrackingRecords.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-sm font-semibold text-[#110D24]">
                        No tracked influencers match your current filters.
                      </p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-3 cursor-pointer text-xs font-bold text-[#4C2BBF] uppercase hover:underline"
                      >
                        Reset all filters
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[1080px] text-left text-sm">
                        <thead className="border-b border-[#110D24]/12 bg-[#110D24] text-[11px] font-bold tracking-wider text-[#F5C400] uppercase">
                          <tr>
                            <th className="px-4 py-3">Creator &amp; Handles</th>
                            <th className="px-4 py-3">Tier &amp; Followers</th>
                            <th className="px-4 py-3">Stage &amp; Rev</th>
                            <th className="px-4 py-3">Placements (IG · FB · TT)</th>
                            <th className="px-4 py-3 text-right">Real Price (NPR)</th>
                            <th className="px-4 py-3 text-right">Adjusted Price (NPR)</th>
                            <th className="px-4 py-3 text-right">Payout</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#110D24]/8">
                          {filteredTrackingRecords.map((r) => {
                            const isBusy = busyRowId === r.id;
                            const liveCount =
                              (r.igPublished ? 1 : 0) +
                              (r.fbPublished ? 1 : 0) +
                              (r.ttPublished ? 1 : 0);

                            const isBackup = isBackupCreator(r);
                            const category = classifyInfluencerCategory(r.niche);
                            const catStyle = CATEGORY_STYLE_MAP[category];
                            const adjVal = r.adjustedFee ?? r.agreedFee;
                            const diff = r.agreedFee - adjVal;

                            return (
                              <tr
                                key={r.id}
                                className={`align-top transition-colors hover:bg-[#F7F6FB]/80 ${
                                  isBackup ? 'bg-[#F7F6FB]/45' : ''
                                }`}
                              >
                                {/* Creator & Handles */}
                                <td className="px-4 py-3.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-[#110D24]">{r.name}</span>
                                    {isBackup && (
                                      <span className="font-mono text-[10px] font-bold tracking-wider text-[#B45309] uppercase">
                                        Backup
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#524F62]">
                                    {catStyle.coded ? (
                                      <span
                                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${catStyle.badgeClass}`}
                                      >
                                        <span
                                          className={`h-1.5 w-1.5 rounded-full ${catStyle.dotClass}`}
                                          aria-hidden="true"
                                        />
                                        <span>{category}</span>
                                      </span>
                                    ) : (
                                      <span className="text-[11px] font-medium text-[#524F62]">
                                        {category}
                                      </span>
                                    )}
                                    <span className="text-[11px]">
                                      {r.niche} · {r.city}
                                    </span>
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] text-[#524F62]">
                                    {r.instagramHandle && (
                                      <a
                                        href={`https://www.instagram.com/${r.instagramHandle.replace(/^@+/, '')}/`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[#4C2BBF] hover:underline"
                                      >
                                        <span>IG: {r.instagramHandle}</span>
                                        <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                                      </a>
                                    )}
                                    {r.tiktokHandle && <span>TT: {r.tiktokHandle}</span>}
                                  </div>
                                </td>

                                {/* Tier & Followers */}
                                <td className="px-4 py-3.5">
                                  <div className="text-xs font-bold text-[#4C2BBF]">{r.tier}</div>
                                  <div className="mt-0.5 font-mono text-xs text-[#110D24] tabular-nums">
                                    {r.followers.toLocaleString('en-US')} followers
                                  </div>
                                </td>

                                {/* Workflow Stage & Revisions */}
                                <td className="px-4 py-3.5">
                                  <select
                                    value={r.stage}
                                    disabled={isBusy}
                                    onChange={(e) =>
                                      handleQuickStage(r, e.target.value as CampaignStage)
                                    }
                                    aria-label={`Stage for ${r.name}`}
                                    className={`cursor-pointer rounded-md border border-[#110D24]/15 bg-white px-2 py-1 text-xs font-bold focus:border-[#4C2BBF] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${stageTextColor(r.stage)}`}
                                  >
                                    {CAMPAIGN_STAGES.map((st) => (
                                      <option key={st} value={st} className="text-[#110D24]">
                                        {st}
                                      </option>
                                    ))}
                                  </select>
                                  <div
                                    className={`mt-1 font-mono text-[11px] tabular-nums ${
                                      r.revisionsUsed > CAMPAIGN_TARGETS.includedRevisions
                                        ? 'font-bold text-[#DC2626]'
                                        : 'font-semibold text-[#524F62]'
                                    }`}
                                  >
                                    Rev {r.revisionsUsed}/{CAMPAIGN_TARGETS.includedRevisions}{' '}
                                    {r.revisionsUsed > CAMPAIGN_TARGETS.includedRevisions
                                      ? '(Extra)'
                                      : 'incl.'}
                                  </div>
                                </td>

                                {/* Platform Placements */}
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-1.5">
                                    {(
                                      [
                                        { key: 'igPublished', label: 'IG', url: r.igUrl },
                                        { key: 'fbPublished', label: 'FB', url: r.fbUrl },
                                        { key: 'ttPublished', label: 'TT', url: r.ttUrl },
                                      ] as const
                                    ).map((p) => {
                                      const live = r[p.key];
                                      return (
                                        <div key={p.key} className="inline-flex items-center gap-0.5">
                                          <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => handleTogglePlatform(r, p.key)}
                                            title={`Toggle ${p.label} published status`}
                                            className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded border px-2 font-mono text-[11px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                                              live
                                                ? 'border-[#15803D] bg-[#15803D] text-white'
                                                : 'border-[#110D24]/15 bg-[#F7F6FB] text-[#524F62] hover:border-[#4C2BBF]'
                                            }`}
                                          >
                                            {live && <Check className="h-3 w-3" aria-hidden="true" />}
                                            <span>{p.label}</span>
                                          </button>
                                          {p.url && (
                                            <a
                                              href={p.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              aria-label={`Open ${r.name} ${p.label} link`}
                                              className="p-0.5 text-[#4C2BBF] hover:text-[#110D24]"
                                            >
                                              <ExternalLink className="h-3 w-3" />
                                            </a>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                  <div className="mt-1 font-mono text-[11px] text-[#524F62] tabular-nums">
                                    {liveCount}/3 live · {formatCompact(r.impressions)} imp
                                  </div>
                                </td>

                                {/* Real Price (Editable) */}
                                <td className="px-4 py-3.5 text-right">
                                  <div className="flex justify-end">
                                    <InlinePriceInput
                                      value={r.agreedFee}
                                      ariaLabel={`Real price in NPR for ${r.name}`}
                                      disabled={isBusy}
                                      highlight="real"
                                      onCommit={(val) =>
                                        handleQuickPriceUpdate(r, 'agreedFee', val)
                                      }
                                    />
                                  </div>
                                </td>

                                {/* Adjusted Price (Editable) */}
                                <td className="px-4 py-3.5 text-right">
                                  <div className="flex flex-col items-end gap-1">
                                    <InlinePriceInput
                                      value={adjVal}
                                      ariaLabel={`Adjusted price in NPR for ${r.name}`}
                                      disabled={isBusy}
                                      highlight="adjusted"
                                      onCommit={(val) =>
                                        handleQuickPriceUpdate(r, 'adjustedFee', val)
                                      }
                                    />
                                    {diff !== 0 && (
                                      <span
                                        className={`font-mono text-[10px] font-bold tabular-nums ${
                                          diff > 0 ? 'text-[#15803D]' : 'text-[#B45309]'
                                        }`}
                                      >
                                        {diff > 0
                                          ? `Save ${formatNpr(diff)}`
                                          : `+${formatNpr(Math.abs(diff))}`}
                                      </span>
                                    )}
                                  </div>
                                </td>

                                {/* Payout */}
                                <td className="px-4 py-3.5 text-right">
                                  <div className="inline-flex flex-col items-end gap-1">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        handleQuickPayment(
                                          r,
                                          r.paymentStatus === 'Paid' ? 'Pending' : 'Paid',
                                        )
                                      }
                                      aria-label={
                                        r.paymentStatus === 'Paid'
                                          ? `Mark ${r.name} as Unpaid`
                                          : `Mark ${r.name} as Paid`
                                      }
                                      className={`cursor-pointer rounded px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                                        r.paymentStatus === 'Paid'
                                          ? 'border border-[#15803D] bg-[#15803D] text-white hover:bg-[#166534]'
                                          : 'border border-[#DC2626]/35 bg-[#FEF2F2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white'
                                      }`}
                                    >
                                      {r.paymentStatus === 'Paid' ? 'Paid' : 'Unpaid'}
                                    </button>
                                    <select
                                      value={r.paymentStatus}
                                      disabled={isBusy}
                                      onChange={(e) =>
                                        handleQuickPayment(r, e.target.value as PaymentStatus)
                                      }
                                      aria-label={`Payout status for ${r.name}`}
                                      className={`cursor-pointer rounded border border-[#110D24]/12 bg-white px-1.5 py-0.5 text-[10px] font-bold focus:border-[#4C2BBF] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${paymentTextColor(r.paymentStatus)}`}
                                    >
                                      {PAYMENT_STATUSES.map((ps) => (
                                        <option key={ps} value={ps} className="text-[#110D24]">
                                          {formatPaymentLabel(ps)}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </td>

                                {/* Actions */}
                                <td className="px-4 py-3.5 text-right">
                                  {confirmDeleteId === r.id ? (
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleConfirmDelete(r.id)}
                                        className="cursor-pointer rounded bg-[#DC2626] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#B91C1C]"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="cursor-pointer rounded border border-[#110D24]/15 px-2 py-1 text-[11px] font-semibold text-[#524F62] hover:text-[#110D24]"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleMoveSection(r, 'research')}
                                        title={`Move ${r.name} back to Research List`}
                                        aria-label={`Move ${r.name} back to Research List`}
                                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#110D24]/15 bg-white text-[#524F62] transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF] disabled:opacity-45"
                                      >
                                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                      {onSelectForMessage && (
                                        <button
                                          type="button"
                                          onClick={() => onSelectForMessage(r)}
                                          title={`Generate outreach messages for ${r.name}`}
                                          aria-label={`Generate outreach messages for ${r.name}`}
                                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#4C2BBF]/25 bg-[#EDE9FE]/55 text-[#4C2BBF] transition-colors hover:bg-[#4C2BBF] hover:text-white"
                                        >
                                          <MessageSquareText
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                          />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleToggleBackupSlot(r)}
                                        title={
                                          isBackup
                                            ? 'Promote backup to Primary roster'
                                            : 'Move to Backup roster'
                                        }
                                        aria-label={
                                          isBackup
                                            ? `Promote ${r.name} to Primary`
                                            : `Move ${r.name} to Backup`
                                        }
                                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-[#110D24]/15 bg-white px-2 text-[11px] font-bold text-[#524F62] whitespace-nowrap transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF] disabled:cursor-not-allowed disabled:opacity-45"
                                      >
                                        <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                                        <span>{isBackup ? 'Promote' : 'Backup'}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => openEditModal(r)}
                                        aria-label={`Edit ${r.name}`}
                                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#110D24]/15 bg-white text-[#110D24] transition-colors hover:border-[#4C2BBF] hover:text-[#4C2BBF]"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(r.id)}
                                        aria-label={`Delete ${r.name}`}
                                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#110D24]/15 bg-white text-[#524F62] transition-colors hover:border-[#DC2626] hover:text-[#DC2626]"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              </section>
            )}
          </div>
      </div>

      {/* Add / Edit Creator Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="crm-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#110D24]/70 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#110D24]/15 bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#110D24]/12 bg-[#110D24] px-6 py-4 text-white">
              <div>
                <div className="font-mono text-[11px] font-bold tracking-wider text-[#F5C400] uppercase">
                  Zupee Nepal Influencer CRM
                </div>
                <h3 id="crm-modal-title" className="font-display text-lg font-extrabold">
                  {editingRecord ? `Edit Creator — ${editingRecord.name}` : 'Add New Creator'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-6 p-6">
              {formError && (
                <div className="rounded-lg border border-[#DC2626]/25 bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
                  {formError}
                </div>
              )}

              {/* Profile Section */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#110D24]">
                    Creator Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={FIELD_LIMITS.nameMin}
                    maxLength={FIELD_LIMITS.nameMax}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Aarav Gurung"
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 px-3.5 py-2 text-sm text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#110D24]">
                    Content Niche *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.nicheMax}
                    value={formData.niche}
                    onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
                    placeholder="Fitness, Sports, Lifestyle"
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 px-3.5 py-2 text-sm text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#110D24]">City *</label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.cityMax}
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Kathmandu, Pokhara..."
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 px-3.5 py-2 text-sm text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#110D24]">
                    Contract Tier *
                  </label>
                  <select
                    value={formData.tier}
                    onChange={(e) => {
                      const nextTier = e.target.value as InfluencerTier;
                      setFormData({
                        ...formData,
                        tier: nextTier,
                        agreedFee: editingRecord
                          ? formData.agreedFee
                          : TIER_CONFIG[nextTier].defaultFee,
                      });
                    }}
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3.5 py-2 text-sm text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                  >
                    {INFLUENCER_TIERS.map((t) => (
                      <option key={t} value={t}>
                        {t} ({TIER_CONFIG[t].range} · Std NPR{' '}
                        {TIER_CONFIG[t].defaultFee.toLocaleString('en-US')})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#110D24]">Followers</label>
                  <input
                    type="number"
                    min={0}
                    max={FIELD_LIMITS.maxMetric}
                    value={formData.followers}
                    onChange={(e) =>
                      setFormData({ ...formData, followers: Number(e.target.value) || 0 })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 px-3.5 py-2 font-mono text-sm text-[#110D24] tabular-nums focus:border-[#4C2BBF] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#110D24]">
                    List Section *
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, listSection: 'research' })}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                        (formData.listSection ?? 'research') === 'research'
                          ? 'border-[#4C2BBF] bg-[#EDE9FE] text-[#4C2BBF]'
                          : 'border-[#110D24]/15 bg-white text-[#524F62] hover:border-[#4C2BBF]'
                      }`}
                    >
                      01 · Research List
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, listSection: 'tracking' })}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                        formData.listSection === 'tracking'
                          ? 'border-[#110D24] bg-[#110D24] text-[#F5C400]'
                          : 'border-[#110D24]/15 bg-white text-[#524F62] hover:border-[#110D24]'
                      }`}
                    >
                      02 · Active List
                    </button>
                  </div>
                </div>

                {/* 2 Pricing Sections: Real Price & Adjusted Price */}
                <div className="sm:col-span-2 rounded-xl border border-[#110D24]/12 bg-[#F7F6FB] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-wider text-[#4C2BBF] uppercase">
                      Pricing (Real vs Adjusted)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, adjustedFee: formData.agreedFee })
                      }
                      className="cursor-pointer text-[11px] font-bold text-[#4C2BBF] hover:underline"
                    >
                      Match Real Price
                    </button>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-[#110D24]">
                        Real Price (NPR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={FIELD_LIMITS.maxFee}
                        value={formData.agreedFee}
                        onChange={(e) => {
                          const nextReal = Number(e.target.value) || 0;
                          setFormData({ ...formData, agreedFee: nextReal });
                        }}
                        className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3.5 py-2 font-mono text-sm text-[#110D24] tabular-nums focus:border-[#4C2BBF] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4C2BBF]">
                        Adjusted Price (NPR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={FIELD_LIMITS.maxFee}
                        value={formData.adjustedFee ?? formData.agreedFee}
                        onChange={(e) =>
                          setFormData({ ...formData, adjustedFee: Number(e.target.value) || 0 })
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#4C2BBF]/30 bg-white px-3.5 py-2 font-mono text-sm font-bold text-[#4C2BBF] tabular-nums focus:border-[#4C2BBF] focus:outline-none"
                      />
                    </div>
                  </div>
                  {(() => {
                    const diff =
                      formData.agreedFee - (formData.adjustedFee ?? formData.agreedFee);
                    if (diff === 0) return null;
                    return (
                      <div
                        className={`mt-2 font-mono text-xs font-bold tabular-nums ${
                          diff > 0 ? 'text-[#15803D]' : 'text-[#B45309]'
                        }`}
                      >
                        {diff > 0
                          ? `Savings: ${formatNpr(diff)} below Real Price`
                          : `Difference: +${formatNpr(Math.abs(diff))} above Real Price`}
                      </div>
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#110D24]">Payment Status</label>
                  <select
                    value={formData.paymentStatus}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        paymentStatus: e.target.value as PaymentStatus,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 bg-white px-3.5 py-2 text-sm text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                  >
                    {PAYMENT_STATUSES.map((ps) => (
                      <option key={ps} value={ps}>
                        {formatPaymentLabel(ps)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Social Handles */}
              <div className="border-t border-[#110D24]/10 pt-5">
                <div className="text-xs font-bold tracking-wider text-[#4C2BBF] uppercase">
                  Social Handles
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#524F62]">Instagram</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.handleMax}
                      value={formData.instagramHandle}
                      onChange={(e) =>
                        setFormData({ ...formData, instagramHandle: e.target.value })
                      }
                      placeholder="@handle"
                      className="mt-1 w-full rounded-lg border border-[#110D24]/15 px-3 py-2 font-mono text-xs text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#524F62]">Facebook</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.handleMax}
                      value={formData.facebookHandle}
                      onChange={(e) =>
                        setFormData({ ...formData, facebookHandle: e.target.value })
                      }
                      placeholder="fb.com/page"
                      className="mt-1 w-full rounded-lg border border-[#110D24]/15 px-3 py-2 font-mono text-xs text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#524F62]">TikTok</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.handleMax}
                      value={formData.tiktokHandle}
                      onChange={(e) => setFormData({ ...formData, tiktokHandle: e.target.value })}
                      placeholder="@handle"
                      className="mt-1 w-full rounded-lg border border-[#110D24]/15 px-3 py-2 font-mono text-xs text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Workflow & Revisions */}
              <div className="border-t border-[#110D24]/10 pt-5">
                <div className="text-xs font-bold tracking-wider text-[#4C2BBF] uppercase">
                  Workflow &amp; Revisions
                </div>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#524F62]">Stage</label>
                    <select
                      value={formData.stage}
                      onChange={(e) =>
                        setFormData({ ...formData, stage: e.target.value as CampaignStage })
                      }
                      className="mt-1 w-full rounded-lg border border-[#110D24]/15 bg-white px-3 py-2 text-xs font-semibold text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                    >
                      {CAMPAIGN_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#524F62]">
                      Revisions Used (2 incl.)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={FIELD_LIMITS.maxRevisions}
                      value={formData.revisionsUsed}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          revisionsUsed: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-[#110D24]/15 px-3 py-2 font-mono text-xs text-[#110D24] tabular-nums focus:border-[#4C2BBF] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Platform Deliverables & URLs */}
              <div className="border-t border-[#110D24]/10 pt-5">
                <div className="text-xs font-bold tracking-wider text-[#4C2BBF] uppercase">
                  Published Placements &amp; Live Links
                </div>
                <div className="mt-3 space-y-3">
                  {(
                    [
                      {
                        pubKey: 'igPublished',
                        urlKey: 'igUrl',
                        label: 'Instagram Reel',
                        placeholder: 'https://instagram.com/reel/...',
                      },
                      {
                        pubKey: 'fbPublished',
                        urlKey: 'fbUrl',
                        label: 'Facebook Reel',
                        placeholder: 'https://facebook.com/reel/...',
                      },
                      {
                        pubKey: 'ttPublished',
                        urlKey: 'ttUrl',
                        label: 'TikTok Video',
                        placeholder: 'https://tiktok.com/@.../video/...',
                      },
                    ] as const
                  ).map((p) => (
                    <div key={p.pubKey} className="grid gap-2 sm:grid-cols-12 sm:items-center">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#110D24] sm:col-span-4">
                        <input
                          type="checkbox"
                          checked={formData[p.pubKey]}
                          onChange={(e) =>
                            setFormData({ ...formData, [p.pubKey]: e.target.checked })
                          }
                          className="h-4 w-4 rounded border-[#110D24]/30 accent-[#15803D]"
                        />
                        <span>{p.label} Live</span>
                      </label>
                      <input
                        type="url"
                        maxLength={FIELD_LIMITS.urlMax}
                        value={formData[p.urlKey]}
                        onChange={(e) => setFormData({ ...formData, [p.urlKey]: e.target.value })}
                        placeholder={p.placeholder}
                        className="w-full rounded-lg border border-[#110D24]/15 px-3 py-1.5 font-mono text-xs text-[#110D24] focus:border-[#4C2BBF] focus:outline-none sm:col-span-8"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Performance Reporting Metrics */}
              <div className="border-t border-[#110D24]/10 pt-5">
                <div className="text-xs font-bold tracking-wider text-[#4C2BBF] uppercase">
                  Performance Reporting Metrics
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(
                    [
                      ['views', 'Video Views'],
                      ['impressions', 'Impressions'],
                      ['reach', 'Unique Reach'],
                      ['engagements', 'Engagements'],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold text-[#524F62]">{label}</label>
                      <input
                        type="number"
                        min={0}
                        max={FIELD_LIMITS.maxMetric}
                        value={formData[key]}
                        onChange={(e) =>
                          setFormData({ ...formData, [key]: Number(e.target.value) || 0 })
                        }
                        className="mt-1 w-full rounded-lg border border-[#110D24]/15 px-3 py-2 font-mono text-xs text-[#110D24] tabular-nums focus:border-[#4C2BBF] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="border-t border-[#110D24]/10 pt-5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#110D24]">
                    Coordinator &amp; Client Feedback Notes
                  </label>
                  <span className="font-mono text-[11px] text-[#524F62] tabular-nums">
                    {formData.notes.length}/{FIELD_LIMITS.notesMax}
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={FIELD_LIMITS.notesMax}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Briefing notes, client feedback dates, shoot timeline..."
                  className="mt-1.5 w-full rounded-lg border border-[#110D24]/15 px-3.5 py-2 text-sm text-[#110D24] focus:border-[#4C2BBF] focus:outline-none"
                />
              </div>

              {/* Form Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#110D24]/10 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[42px] cursor-pointer rounded-lg border border-[#110D24]/15 px-5 py-2 text-xs font-bold text-[#524F62] uppercase hover:text-[#110D24]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[42px] cursor-pointer rounded-lg bg-[#110D24] px-6 py-2 text-xs font-bold tracking-wider text-[#F5C400] uppercase transition-colors hover:bg-[#4C2BBF] hover:text-white disabled:opacity-65"
                >
                  {saving
                    ? 'Saving...'
                    : editingRecord
                      ? 'Save Changes'
                      : 'Add Creator to CRM'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Add Creators Modal */}
      {bulkModalOpen && (
        <BulkAddCreatorsModal
          existingRecords={records}
          onClose={() => setBulkModalOpen(false)}
          onSuccess={(addedCount) => {
            setBulkModalOpen(false);
            setSyncNotice(
              `Added ${addedCount} ${addedCount === 1 ? 'creator' : 'creators'} in bulk.`,
            );
            window.setTimeout(() => setSyncNotice(null), 6000);
          }}
        />
      )}
    </section>
  );
}

export function ZupeeInfluencerCrm(props: ZupeeInfluencerCrmProps = {}) {
  return (
    <CrmErrorBoundary>
      <ZupeeInfluencerCrmInner {...props} />
    </CrmErrorBoundary>
  );
}
