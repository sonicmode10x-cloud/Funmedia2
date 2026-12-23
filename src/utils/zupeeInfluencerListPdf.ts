import { jsPDF } from 'jspdf';
import {
  CAMPAIGN_CODE,
  CAMPAIGN_TARGETS,
  CATEGORY_STYLE_MAP,
  classifyInfluencerCategory,
  CURATED_NEPAL_BACKUP_ROSTER,
  CURATED_NEPAL_ROSTER,
  DANCE_ENTERTAINMENT_TARGET_PCT,
  getDanceEntertainmentStats,
  INFLUENCER_CATEGORIES,
  INFLUENCER_TIERS,
  isBackupCreator,
  stripBackupTag,
  TIER_CONFIG,
  type InfluencerCategory,
  type InfluencerTier,
  type ZupeeInfluencerInput,
  type ZupeeInfluencerRecord,
} from '../services/zupeeInfluencerCrm';

const PAGE_W = 297; // A4 Landscape width (mm)
const PAGE_H = 210; // A4 Landscape height (mm)
const MARGIN = 12;
const CONTENT_W = PAGE_W - MARGIN * 2; // 273mm

type Rgb = readonly [number, number, number];

const C = {
  dark: [13, 10, 26] as Rgb,
  indigo: [76, 43, 191] as Rgb,
  gold: [245, 196, 0] as Rgb,
  white: [255, 255, 255] as Rgb,
  softBg: [247, 246, 251] as Rgb,
  altRow: [250, 249, 253] as Rgb,
  hairline: [222, 219, 234] as Rgb,
  ink: [17, 13, 36] as Rgb,
  muted: [82, 79, 98] as Rgb,
  mutedLight: [198, 194, 216] as Rgb,
  green: [21, 128, 61] as Rgb,
  amber: [180, 83, 9] as Rgb,
};

interface RosterPdfRow {
  name: string;
  isBackup: boolean;
  category: InfluencerCategory;
  tier: InfluencerTier;
  niche: string;
  city: string;
  followers: number;
  instagramHandle: string;
  facebookHandle: string;
  tiktokHandle: string;
  stage: string;
  legalCleared: boolean;
  notes: string;
}

interface TableColumn {
  key: string;
  label: string;
  width: number;
  align?: 'left' | 'right' | 'center';
}

// Total width = 6+39+28+18+34+19+16+42+20+12+39 = 273mm
const COLUMNS: TableColumn[] = [
  { key: 'idx', label: '#', width: 6, align: 'center' },
  { key: 'name', label: 'CREATOR NAME', width: 39 },
  { key: 'category', label: 'CATEGORY', width: 28, align: 'center' },
  { key: 'tier', label: 'TIER', width: 18 },
  { key: 'niche', label: 'NICHE', width: 34 },
  { key: 'city', label: 'CITY', width: 19 },
  { key: 'followers', label: 'FOLLOWERS', width: 16, align: 'right' },
  { key: 'handles', label: 'HANDLES (IG / TT / FB)', width: 42 },
  { key: 'stage', label: 'STAGE', width: 20 },
  { key: 'legal', label: 'LEGAL', width: 12, align: 'center' },
  { key: 'notes', label: 'NOTES', width: 39 },
];

const TIER_SORT_ORDER: Record<InfluencerTier, number> = {
  'Mid-tier': 0,
  'Upper Micro': 1,
  Micro: 2,
  Nano: 3,
};

function setFill(doc: jsPDF, rgb: Rgb) {
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
}

function setText(doc: jsPDF, rgb: Rgb) {
  doc.setTextColor(rgb[0], rgb[1], rgb[2]);
}

function setDraw(doc: jsPDF, rgb: Rgb) {
  doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}K`;
  return String(n);
}

function mapInputToRow(entry: ZupeeInfluencerInput, forcedBackup: boolean): RosterPdfRow {
  return {
    name: entry.name,
    isBackup: forcedBackup || isBackupCreator({ notes: entry.notes }),
    category: classifyInfluencerCategory(entry.niche),
    tier: entry.tier,
    niche: entry.niche,
    city: entry.city,
    followers: entry.followers,
    instagramHandle: entry.instagramHandle,
    facebookHandle: entry.facebookHandle,
    tiktokHandle: entry.tiktokHandle,
    stage: entry.stage,
    legalCleared: entry.legalCleared,
    notes: stripBackupTag(entry.notes),
  };
}

function mapRecordToRow(record: ZupeeInfluencerRecord): RosterPdfRow {
  return {
    name: record.name,
    isBackup: isBackupCreator(record),
    category: classifyInfluencerCategory(record.niche),
    tier: record.tier,
    niche: record.niche,
    city: record.city,
    followers: record.followers,
    instagramHandle: record.instagramHandle,
    facebookHandle: record.facebookHandle,
    tiktokHandle: record.tiktokHandle,
    stage: record.stage,
    legalCleared: record.legalCleared,
    notes: stripBackupTag(record.notes),
  };
}

function sortRows(rows: RosterPdfRow[]): RosterPdfRow[] {
  return [...rows].sort((a, b) => {
    const tierDiff = TIER_SORT_ORDER[a.tier] - TIER_SORT_ORDER[b.tier];
    if (tierDiff !== 0) return tierDiff;
    if (b.followers !== a.followers) return b.followers - a.followers;
    return a.name.localeCompare(b.name);
  });
}

function drawPageHeader(doc: jsPDF, kicker: string, title: string, rightLabel: string) {
  setFill(doc, C.dark);
  doc.rect(0, 0, PAGE_W, 20, 'F');
  setFill(doc, C.gold);
  doc.rect(0, 20, PAGE_W, 1.1, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  setText(doc, C.gold);
  doc.text(kicker.toUpperCase(), MARGIN, 8.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.white);
  doc.text(title.toUpperCase(), MARGIN, 15.6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  setText(doc, C.mutedLight);
  doc.text(rightLabel, PAGE_W - MARGIN, 12.2, { align: 'right' });
}

function drawTableHeader(doc: jsPDF, y: number) {
  const headerH = 8;
  setFill(doc, C.indigo);
  doc.rect(MARGIN, y, CONTENT_W, headerH, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.6);
  setText(doc, C.white);

  let cx = MARGIN;
  COLUMNS.forEach((col) => {
    if (col.align === 'right') {
      doc.text(col.label, cx + col.width - 1.8, y + 5.2, { align: 'right' });
    } else if (col.align === 'center') {
      doc.text(col.label, cx + col.width / 2, y + 5.2, { align: 'center' });
    } else {
      doc.text(col.label, cx + 1.8, y + 5.2);
    }
    cx += col.width;
  });

  return y + headerH;
}

function renderRosterSection(
  doc: jsPDF,
  sectionKicker: string,
  sectionTitle: string,
  rows: RosterPdfRow[],
  rightSummary: string,
) {
  doc.addPage();
  drawPageHeader(doc, sectionKicker, sectionTitle, rightSummary);

  let y = 26;
  y = drawTableHeader(doc, y);

  const bottomLimit = PAGE_H - 15;

  if (rows.length === 0) {
    setFill(doc, C.softBg);
    doc.rect(MARGIN, y, CONTENT_W, 14, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    setText(doc, C.muted);
    doc.text('No creators recorded in this section.', MARGIN + 4, y + 8.8);
    return;
  }

  rows.forEach((row, idx) => {
    const handleLinesList: string[] = [];
    if (row.instagramHandle) handleLinesList.push(`IG: ${row.instagramHandle}`);
    if (row.tiktokHandle) handleLinesList.push(`TT: ${row.tiktokHandle}`);
    if (row.facebookHandle) handleLinesList.push(`FB: ${row.facebookHandle}`);
    if (handleLinesList.length === 0) handleLinesList.push('—');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    const nameLines = doc.splitTextToSize(row.name, COLUMNS[1].width - 3.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.4);
    const tierLines = doc.splitTextToSize(row.tier, COLUMNS[3].width - 2.8);
    const nicheLines = doc.splitTextToSize(row.niche || '—', COLUMNS[4].width - 3.0);
    const cityLines = doc.splitTextToSize(row.city || '—', COLUMNS[5].width - 2.8);
    const handleLines = handleLinesList.flatMap((h) =>
      doc.splitTextToSize(h, COLUMNS[7].width - 3.0),
    );
    const stageLines = doc.splitTextToSize(row.stage || '—', COLUMNS[8].width - 2.8);
    const noteLines = doc
      .splitTextToSize(row.notes || '—', COLUMNS[10].width - 3.0)
      .slice(0, 4);

    const maxLines = Math.max(
      nameLines.length,
      tierLines.length,
      nicheLines.length,
      cityLines.length,
      handleLines.length,
      stageLines.length,
      noteLines.length,
      1,
    );

    const lineH = 2.95;
    const rowH = Math.max(8.4, maxLines * lineH + 3.5);

    if (y + rowH > bottomLimit) {
      doc.addPage();
      drawPageHeader(
        doc,
        `${sectionKicker} (Continued)`,
        sectionTitle,
        rightSummary,
      );
      y = 26;
      y = drawTableHeader(doc, y);
    }

    setFill(doc, idx % 2 === 0 ? C.white : C.altRow);
    doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.18);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    const textTop = y + 4.1;
    let cx = MARGIN;

    // #
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    setText(doc, C.muted);
    doc.text(String(idx + 1), cx + COLUMNS[0].width / 2, textTop, { align: 'center' });
    cx += COLUMNS[0].width;

    // Creator Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    setText(doc, C.ink);
    doc.text(nameLines, cx + 1.5, textTop, { lineHeightFactor: 1.2 });
    cx += COLUMNS[1].width;

    // Category (Color-coded badge for non-General; strictly uncoded plain text for General)
    const catStyle = CATEGORY_STYLE_MAP[row.category];
    if (catStyle.coded) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(5.5);
      const badgeW = Math.min(COLUMNS[2].width - 2.4, Math.max(13, doc.getTextWidth(row.category) + 4.2));
      const badgeH = 4.6;
      const badgeX = cx + (COLUMNS[2].width - badgeW) / 2;
      const badgeY = y + 1.9;
      setFill(doc, catStyle.pdfFill);
      setDraw(doc, catStyle.pdfBorder);
      doc.setLineWidth(0.22);
      doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 1.8, 1.8, 'FD');
      setText(doc, catStyle.pdfText);
      doc.text(row.category, cx + COLUMNS[2].width / 2, badgeY + 3.15, { align: 'center' });
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.2);
      setText(doc, C.muted);
      doc.text(row.category, cx + COLUMNS[2].width / 2, textTop, { align: 'center' });
    }
    cx += COLUMNS[2].width;

    // Tier
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.3);
    setText(doc, C.indigo);
    doc.text(tierLines, cx + 1.4, textTop, { lineHeightFactor: 1.2 });
    cx += COLUMNS[3].width;

    // Niche
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    setText(doc, C.muted);
    doc.text(nicheLines, cx + 1.4, textTop, { lineHeightFactor: 1.2 });
    cx += COLUMNS[4].width;

    // City
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.3);
    setText(doc, C.ink);
    doc.text(cityLines, cx + 1.4, textTop, { lineHeightFactor: 1.2 });
    cx += COLUMNS[5].width;

    // Followers
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    setText(doc, C.ink);
    doc.text(formatCompact(row.followers), cx + COLUMNS[6].width - 1.5, textTop, {
      align: 'right',
    });
    cx += COLUMNS[6].width;

    // Handles
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.1);
    setText(doc, C.muted);
    doc.text(handleLines, cx + 1.4, textTop, { lineHeightFactor: 1.18 });
    cx += COLUMNS[7].width;

    // Stage
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    setText(doc, C.ink);
    doc.text(stageLines, cx + 1.4, textTop, { lineHeightFactor: 1.18 });
    cx += COLUMNS[8].width;

    // Legal
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    setText(doc, row.legalCleared ? C.green : C.amber);
    doc.text(row.legalCleared ? 'Yes' : 'Pending', cx + COLUMNS[9].width / 2, textTop, {
      align: 'center',
    });
    cx += COLUMNS[9].width;

    // Notes
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.0);
    setText(doc, C.muted);
    doc.text(noteLines, cx + 1.4, textTop, { lineHeightFactor: 1.18 });

    y += rowH;
  });

  // Total Footer Strip for Section
  const sectionFollowers = rows.reduce((sum, r) => sum + r.followers, 0);
  if (y + 10 > bottomLimit) {
    doc.addPage();
    drawPageHeader(doc, `${sectionKicker} (Summary)`, sectionTitle, rightSummary);
    y = 26;
  }
  setFill(doc, C.softBg);
  setDraw(doc, C.indigo);
  doc.setLineWidth(0.3);
  doc.rect(MARGIN, y + 1, CONTENT_W, 8.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  setText(doc, C.ink);
  doc.text(`SECTION TOTAL: ${rows.length} CREATORS`, MARGIN + 4, y + 6.5);
  doc.text(
    `COMBINED FOLLOWER REACH: ${formatCompact(sectionFollowers)}`,
    PAGE_W - MARGIN - 4,
    y + 6.5,
    { align: 'right' },
  );
}

export function downloadZupeeInfluencerListPdf(liveRecords?: ZupeeInfluencerRecord[]): void {
  const usingLive = Boolean(liveRecords && liveRecords.length > 0);
  const allRows: RosterPdfRow[] = usingLive
    ? liveRecords!.map(mapRecordToRow)
    : [
        ...CURATED_NEPAL_ROSTER.map((r) => mapInputToRow(r, false)),
        ...CURATED_NEPAL_BACKUP_ROSTER.map((r) => mapInputToRow(r, true)),
      ];

  const primaryRows = sortRows(allRows.filter((r) => !r.isBackup));
  const backupRows = sortRows(allRows.filter((r) => r.isBackup));

  const primaryFollowers = primaryRows.reduce((s, r) => s + r.followers, 0);
  const backupFollowers = backupRows.reduce((s, r) => s + r.followers, 0);
  const legalClearedCount = allRows.filter((r) => r.legalCleared).length;
  const totalFollowers = allRows.reduce((s, r) => s + r.followers, 0);

  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // =========================================================================
  // PAGE 1: EXECUTIVE COVER & TIER BREAKDOWN OVERVIEW (NO PRICING / COST)
  // =========================================================================
  setFill(doc, C.dark);
  doc.rect(0, 0, PAGE_W, 48, 'F');
  setFill(doc, C.gold);
  doc.rect(0, 48, PAGE_W, 1.6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.0);
  setText(doc, C.gold);
  doc.text(`FUNMEDIA × ZUPEE NEPAL  ·  REF ${CAMPAIGN_CODE}`, MARGIN, 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  setText(doc, C.white);
  doc.text('INFLUENCER ROSTER DIRECTORY', MARGIN, 27);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setText(doc, C.mutedLight);
  doc.text(
    usingLive
      ? 'Live CRM Export — Primary & Backup Creators Roster, Categories, Handles, Reach & Compliance'
      : `Complete Curated Roster — ${primaryRows.length} Primary & ${backupRows.length} Backup Nepal Creators Directory`,
    MARGIN,
    36.5,
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.gold);
  doc.text(`Generated: ${generatedDate}`, PAGE_W - MARGIN, 14, { align: 'right' });
  setText(doc, C.mutedLight);
  doc.text(
    `Source: ${usingLive ? 'Live CRM Workspace' : 'Curated Master Roster'}`,
    PAGE_W - MARGIN,
    20,
    { align: 'right' },
  );
  doc.text(`Total Creators Listed: ${allRows.length}`, PAGE_W - MARGIN, 36.5, {
    align: 'right',
  });

  // KPI Summary Cards (Zero Cost) — y: 56..78
  const kpiY = 56;
  const kpiGap = 5;
  const kpiW = (CONTENT_W - kpiGap * 3) / 4;
  const kpiCards = [
    {
      label: 'TOTAL CREATORS',
      value: `${allRows.length}`,
      sub: `${primaryRows.length} Primary  ·  ${backupRows.length} Backup`,
    },
    {
      label: 'PRIMARY ROSTER',
      value: `${primaryRows.length}`,
      sub: `Campaign Quota: ${CAMPAIGN_TARGETS.totalCreators} Creators`,
    },
    {
      label: 'BACKUP ROSTER',
      value: `${backupRows.length}`,
      sub: 'Standby replacement creators',
    },
    {
      label: 'COMBINED FOLLOWER REACH',
      value: formatCompact(totalFollowers),
      sub: `${legalClearedCount} / ${allRows.length} Legal Cleared`,
    },
  ];

  kpiCards.forEach((card, idx) => {
    const x = MARGIN + idx * (kpiW + kpiGap);
    setFill(doc, C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, kpiY, kpiW, 22, 2, 2, 'FD');
    setFill(doc, idx === 1 ? C.gold : C.indigo);
    doc.rect(x, kpiY, kpiW, 1.3, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    setText(doc, C.muted);
    doc.text(card.label, x + 5, kpiY + 6.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    setText(doc, C.ink);
    doc.text(card.value, x + 5, kpiY + 14.3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    setText(doc, C.muted);
    const subLine = doc.splitTextToSize(card.sub, kpiW - 10)[0];
    doc.text(subLine, x + 5, kpiY + 19.2);
  });

  // Tier Breakdown Table (Zero Cost) — total width = 55+50+42+42+42+42 = 273mm — y: 88..141.2
  let tY = 88;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.0);
  setText(doc, C.ink);
  doc.text('TIER ALLOCATION & ROSTER SUMMARY', MARGIN, tY);
  tY += 4;

  const tierCols = [
    { label: 'INFLUENCER TIER', w: 55 },
    { label: 'FOLLOWER RANGE', w: 50 },
    { label: 'CONTRACT QUOTA', w: 42, align: 'center' as const },
    { label: 'PRIMARY LISTED', w: 42, align: 'center' as const },
    { label: 'BACKUP LISTED', w: 42, align: 'center' as const },
    { label: 'TOTAL LISTED', w: 42, align: 'center' as const },
  ];

  setFill(doc, C.dark);
  doc.rect(MARGIN, tY, CONTENT_W, 7.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.0);
  setText(doc, C.gold);
  let tx = MARGIN;
  tierCols.forEach((col) => {
    if (col.align === 'center') {
      doc.text(col.label, tx + col.w / 2, tY + 5.1, { align: 'center' });
    } else {
      doc.text(col.label, tx + 3, tY + 5.1);
    }
    tx += col.w;
  });
  tY += 7.8;

  INFLUENCER_TIERS.forEach((tier, i) => {
    const cfg = TIER_CONFIG[tier];
    const pRows = primaryRows.filter((r) => r.tier === tier);
    const bRows = backupRows.filter((r) => r.tier === tier);
    const totalTier = pRows.length + bRows.length;

    setFill(doc, i % 2 === 0 ? C.white : C.altRow);
    doc.rect(MARGIN, tY, CONTENT_W, 8.2, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.line(MARGIN, tY + 8.2, PAGE_W - MARGIN, tY + 8.2);

    tx = MARGIN;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setText(doc, C.ink);
    doc.text(tier, tx + 3, tY + 5.4);
    tx += tierCols[0].w;

    doc.setFont('helvetica', 'normal');
    setText(doc, C.muted);
    doc.text(cfg.range, tx + 3, tY + 5.4);
    tx += tierCols[1].w;

    doc.setFont('helvetica', 'bold');
    setText(doc, C.ink);
    doc.text(String(cfg.quota), tx + tierCols[2].w / 2, tY + 5.4, { align: 'center' });
    tx += tierCols[2].w;

    setText(doc, C.indigo);
    doc.text(String(pRows.length), tx + tierCols[3].w / 2, tY + 5.4, { align: 'center' });
    tx += tierCols[3].w;

    setText(doc, C.muted);
    doc.text(String(bRows.length), tx + tierCols[4].w / 2, tY + 5.4, { align: 'center' });
    tx += tierCols[4].w;

    setText(doc, C.ink);
    doc.text(String(totalTier), tx + tierCols[5].w / 2, tY + 5.4, { align: 'center' });
    tY += 8.2;
  });

  // Totals row — 132.6..141.2
  setFill(doc, C.indigo);
  doc.rect(MARGIN, tY, CONTENT_W, 8.6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.white);
  tx = MARGIN;
  doc.text('TOTAL CREATOR ROSTER', tx + 3, tY + 5.6);
  tx += tierCols[0].w + tierCols[1].w;
  doc.text(String(CAMPAIGN_TARGETS.totalCreators), tx + tierCols[2].w / 2, tY + 5.6, {
    align: 'center',
  });
  tx += tierCols[2].w;
  doc.text(String(primaryRows.length), tx + tierCols[3].w / 2, tY + 5.6, { align: 'center' });
  tx += tierCols[3].w;
  doc.text(String(backupRows.length), tx + tierCols[4].w / 2, tY + 5.6, { align: 'center' });
  tx += tierCols[4].w;
  setText(doc, C.gold);
  doc.text(String(allRows.length), tx + tierCols[5].w / 2, tY + 5.6, { align: 'center' });
  tY += 16.9; // 149.5

  // Category Breakdown & Color Key Strip (General intentionally uncoded) — 149.5..163.7
  const deAll = getDanceEntertainmentStats(allRows);
  const dePrimary = getDanceEntertainmentStats(primaryRows);
  const deBackup = getDanceEntertainmentStats(backupRows);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.ink);
  doc.text('CATEGORY BREAKDOWN & COLOR KEY', MARGIN, tY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  setText(doc, deAll.meetsTarget ? C.green : C.amber);
  doc.text(
    `DANCE + ENTERTAINMENT SHARE: ${deAll.percentage}% (${deAll.combined}/${deAll.total})  ·  PRIMARY: ${dePrimary.combined}/${dePrimary.total}  ·  BACKUP: ${deBackup.combined}/${deBackup.total}  ·  TARGET: ${DANCE_ENTERTAINMENT_TARGET_PCT}%`,
    PAGE_W - MARGIN,
    tY,
    { align: 'right' },
  );
  tY += 3.2;

  const catCounts: Record<InfluencerCategory, number> = {
    Dance: 0,
    Entertainment: 0,
    'Sports & Athletics': 0,
    'Fitness & Gym': 0,
    'Adventure & Outdoor': 0,
    'Wellness & Nutrition': 0,
    General: 0,
  };
  allRows.forEach((r) => {
    catCounts[r.category] += 1;
  });

  const catGap = 2.6;
  const catCardW = (CONTENT_W - catGap * (INFLUENCER_CATEGORIES.length - 1)) / INFLUENCER_CATEGORIES.length;
  INFLUENCER_CATEGORIES.forEach((cat, idx) => {
    const style = CATEGORY_STYLE_MAP[cat];
    const x = MARGIN + idx * (catCardW + catGap);
    if (style.coded) {
      setFill(doc, style.pdfFill);
      setDraw(doc, style.pdfBorder);
      doc.setLineWidth(0.28);
      doc.roundedRect(x, tY, catCardW, 11, 1.8, 1.8, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.0);
      setText(doc, style.pdfText);
      doc.text(cat, x + catCardW / 2, tY + 4.5, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.text(String(catCounts[cat]), x + catCardW / 2, tY + 8.9, { align: 'center' });
    } else {
      setFill(doc, C.white);
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.22);
      doc.roundedRect(x, tY, catCardW, 11, 1.8, 1.8, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.0);
      setText(doc, C.muted);
      doc.text(`${cat} (uncoded)`, x + catCardW / 2, tY + 4.5, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.text(String(catCounts[cat]), x + catCardW / 2, tY + 8.9, { align: 'center' });
    }
  });
  tY += 16.8; // 169.5

  // Guidance / Notes Box (Zero Cost) — 169.5..193.5 (5.4mm above footer line at 198.9)
  setFill(doc, C.softBg);
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, tY, CONTENT_W, 24, 2, 2, 'FD');
  setFill(doc, C.gold);
  doc.rect(MARGIN, tY, 2.2, 24, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  setText(doc, C.indigo);
  doc.text('NOTES & VERIFICATION GUIDELINES', MARGIN + 7, tY + 6.0);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.0);
  setText(doc, C.muted);
  const guidanceLines = [
    '•  All creator selections, live follower counts, and platform handles are subject to final outreach verification and Client written approval.',
    '•  Each approved creator produces 1 original short-form video published across Instagram Reels, Facebook Reels, and TikTok (90 total placements across 30 primary creators).',
    '•  Backup creators (including Dance & Entertainment talent) are maintained as standby replacements under Clause 4.3 if any primary creator is unavailable or fails compliance review.',
    '•  Legal Clearance (Clause 11): Written Nepalese legal clearance is mandatory prior to publishing any branded campaign content. General category rows are intentionally uncoded.',
  ];
  let gy = tY + 10.9;
  guidanceLines.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, CONTENT_W - 14);
    doc.text(wrapped, MARGIN + 7, gy, { lineHeightFactor: 1.2 });
    gy += wrapped.length * 3.05 + 0.35;
  });

  // =========================================================================
  // SECTION 01: PRIMARY INFLUENCER ROSTER
  // =========================================================================
  renderRosterSection(
    doc,
    `Section 01 · Primary Roster (${primaryRows.length} Creators)`,
    'Primary Influencer List',
    primaryRows,
    `Combined Reach: ${formatCompact(primaryFollowers)}  ·  3 Platforms per Creator`,
  );

  // =========================================================================
  // SECTION 02: BACKUP INFLUENCER ROSTER
  // =========================================================================
  renderRosterSection(
    doc,
    `Section 02 · Backup Roster (${backupRows.length} Standby Creators)`,
    'Backup Influencer List',
    backupRows,
    `Combined Reach: ${formatCompact(backupFollowers)}  ·  Standby Replacements`,
  );

  // =========================================================================
  // GLOBAL FOOTERS ACROSS ALL PAGES
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const fy = PAGE_H - 7.5;
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.line(MARGIN, fy - 3.6, PAGE_W - MARGIN, fy - 3.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    setText(doc, C.muted);
    doc.text(
      `ZUPEE NEPAL × FUNMEDIA  ·  INFLUENCER ROSTER DIRECTORY (${CAMPAIGN_CODE})  ·  CONFIDENTIAL`,
      MARGIN,
      fy,
    );
    doc.text(
      `Page ${String(p).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`,
      PAGE_W - MARGIN,
      fy,
      { align: 'right' },
    );
  }

  doc.save('Zupee-Nepal-Influencers-List.pdf');
}
