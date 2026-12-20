import { jsPDF } from 'jspdf';
import { GALLERY_IMAGES } from '../data/gallery';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { PROCESS_STEPS, SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';
import { ZUPEE_PROPOSAL, type ZupeeBudgetCategory } from '../data/zupeeProposal';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;
const PHOTOS_PER_PAGE = 12;

type Rgb = readonly [number, number, number];

const C = {
  indigoDark: [17, 13, 36] as Rgb,
  indigoSurface: [28, 22, 56] as Rgb,
  indigoAccent: [76, 43, 191] as Rgb,
  gold: [245, 196, 0] as Rgb,
  goldDeep: [161, 118, 0] as Rgb,
  orange: [255, 79, 23] as Rgb,
  white: [255, 255, 255] as Rgb,
  mutedLight: [196, 194, 212] as Rgb,
  ink: [17, 13, 36] as Rgb,
  mutedDark: [82, 79, 98] as Rgb,
  hairline: [226, 224, 236] as Rgb,
  darkRule: [54, 46, 92] as Rgb,
  softBg: [247, 246, 251] as Rgb,
};

export const ZUPEE_PROPOSAL_TOTAL_PAGES =
  9 + Math.ceil(GALLERY_IMAGES.length / PHOTOS_PER_PAGE);

function setFill(doc: jsPDF, rgb: Rgb) {
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
}

function setText(doc: jsPDF, rgb: Rgb) {
  doc.setTextColor(rgb[0], rgb[1], rgb[2]);
}

function setDraw(doc: jsPDF, rgb: Rgb) {
  doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
}

function loadSquareJpegDataUrl(src: string, size = 480): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          resolve(null);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#F4F4F5';
        ctx.fillRect(0, 0, size, size);

        const cropSize = Math.min(w, h);
        const sx = (w - cropSize) / 2;
        const sy = (h - cropSize) / 2;
        ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function loadPngDataUrl(src: string): Promise<{ dataUrl: string; aspect: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          resolve(null);
          return;
        }
        const scale = Math.min(1, 800 / w);
        const cw = Math.round(w * scale);
        const ch = Math.round(h * scale);
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, cw, ch);
        resolve({ dataUrl: canvas.toDataURL('image/png'), aspect: w / h });
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number, dark = false) {
  const y = PAGE_H - 11;
  setDraw(doc, dark ? C.darkRule : C.hairline);
  doc.setLineWidth(0.28);
  doc.line(MARGIN, y - 5, PAGE_W - MARGIN, y - 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, dark ? C.mutedLight : C.mutedDark);
  doc.text(
    `ZUPEE × FUN MEDIA  ·  ${ZUPEE_PROPOSAL.signature.websiteDisplay}`,
    MARGIN,
    y,
  );
  doc.text(
    `WhatsApp: ${SITE_CONFIG.whatsappDisplay}  ·  ${String(pageNum).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`,
    PAGE_W - MARGIN,
    y,
    { align: 'right' },
  );
}

function drawPageBanner(
  doc: jsPDF,
  kicker: string,
  title: string,
  rightLabel: string,
  accent: Rgb = C.gold,
) {
  setFill(doc, C.white);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  setFill(doc, C.indigoDark);
  doc.rect(0, 0, PAGE_W, 24, 'F');

  setFill(doc, accent);
  doc.rect(0, 24, PAGE_W, 1.3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, accent);
  doc.text(kicker.toUpperCase(), MARGIN, 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  setText(doc, C.mutedLight);
  doc.text(rightLabel, PAGE_W - MARGIN, 10, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, C.white);
  doc.text(title.toUpperCase(), MARGIN, 18.5);
}

function drawSectionHeading(
  doc: jsPDF,
  num: string,
  title: string,
  y: number,
  accent: Rgb = C.indigoAccent,
) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, accent);
  doc.text(num, MARGIN, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.ink);
  doc.text(title.toUpperCase(), MARGIN + 8.5, y);
}

function drawBudgetCategoryTable(
  doc: jsPDF,
  cat: ZupeeBudgetCategory,
  startY: number,
  rowH = 6.6,
): number {
  let y = startY;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.indigoAccent);
  doc.text(`${cat.code}.`, MARGIN, y);
  setText(doc, C.ink);
  doc.text(cat.title.toUpperCase(), MARGIN + 6.5, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  setText(doc, C.mutedDark);
  doc.text(`${cat.sharePercent.toFixed(1)}% of Budget`, PAGE_W - MARGIN, y, { align: 'right' });
  y += 2.8;

  // Header
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 6.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  setText(doc, C.gold);
  doc.text('PARTICULARS', MARGIN + 4, y + 4.7);
  doc.text('COST', PAGE_W - MARGIN - 4, y + 4.7, { align: 'right' });
  y += 6.8;

  cat.items.forEach((item, idx) => {
    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.2);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.ink);
    doc.text(item.particulars, MARGIN + 4, y + rowH * 0.68);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.mutedDark);
    doc.text(item.cost, PAGE_W - MARGIN - 4, y + rowH * 0.68, { align: 'right' });
    y += rowH;
  });

  // Subtotal row
  setFill(doc, [238, 235, 249]);
  doc.rect(MARGIN, y, CONTENT_W, 7.2, 'F');
  setDraw(doc, C.indigoAccent);
  doc.setLineWidth(0.35);
  doc.line(MARGIN, y + 7.2, PAGE_W - MARGIN, y + 7.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.indigoDark);
  doc.text('Subtotal', MARGIN + 4, y + 5);
  setText(doc, C.indigoAccent);
  doc.text(cat.subtotal, PAGE_W - MARGIN - 4, y + 5, { align: 'right' });

  return y + 12.2;
}

export async function downloadZupeeProposalPdf(
  onProgress?: (loaded: number, total: number) => void,
): Promise<void> {
  const totalPhotos = GALLERY_IMAGES.length;
  let loadedCount = 0;

  const [logoAsset, photoDataUrls] = await Promise.all([
    loadPngDataUrl(SITE_CONFIG.logoUrl),
    Promise.all(
      GALLERY_IMAGES.map(async (photo) => {
        const dataUrl = await loadSquareJpegDataUrl(photo.src, 480);
        loadedCount += 1;
        onProgress?.(loadedCount, totalPhotos);
        return dataUrl;
      }),
    ),
  ]);

  const portfolioPageCount = Math.ceil(totalPhotos / PHOTOS_PER_PAGE);
  const totalPages = 9 + portfolioPageCount;
  let currentPage = 1;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // =========================================================================
  // PAGE 1: FULL-BLEED EXECUTIVE COVER — ZUPEE × FUN MEDIA
  // =========================================================================
  setFill(doc, C.indigoDark);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  setFill(doc, C.gold);
  doc.rect(0, 0, PAGE_W, 4.8, 'F');

  if (logoAsset) {
    const logoH = 22;
    const logoW = logoH * logoAsset.aspect;
    doc.addImage(logoAsset.dataUrl, 'PNG', MARGIN - 12, 13, logoW, logoH, undefined, 'FAST');
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    setText(doc, C.white);
    doc.text('FUN MEDIA', MARGIN, 26);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  setText(doc, C.mutedLight);
  doc.text(`REF: ${ZUPEE_PROPOSAL.referenceId}`, PAGE_W - MARGIN, 21, { align: 'right' });
  doc.text('ACTIVATION PROPOSAL + AGENCY BROCHURE', PAGE_W - MARGIN, 26.5, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.gold);
  doc.text('ON-GROUND USER ACQUISITION  ·  SELECTED CARNIVALS ACROSS NEPAL', MARGIN, 54);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  setText(doc, C.white);
  doc.text('ZUPEE', MARGIN, 71);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  setText(doc, C.gold);
  doc.text('NATIONWIDE CARNIVAL', MARGIN, 84);
  doc.text('ACTIVATION PROPOSAL', MARGIN, 95);

  // Metadata Panel
  const metaY = 108;
  setFill(doc, C.indigoSurface);
  doc.roundedRect(MARGIN, metaY, CONTENT_W, 56, 3.5, 3.5, 'F');
  setDraw(doc, C.darkRule);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, metaY, CONTENT_W, 56, 3.5, 3.5);
  setFill(doc, C.gold);
  doc.rect(MARGIN, metaY, CONTENT_W, 1.8, 'F');

  const metaItems = [
    ['PREPARED BY', ZUPEE_PROPOSAL.preparedBy],
    ['BRAND', ZUPEE_PROPOSAL.brandName],
    ['CAMPAIGN DURATION', ZUPEE_PROPOSAL.campaignDuration],
    ['CAMPAIGN LOCATION', ZUPEE_PROPOSAL.campaignLocation],
    ['CURRENCY', ZUPEE_PROPOSAL.currency],
    ['TOTAL PROPOSED BUDGET', ZUPEE_PROPOSAL.grandTotalAmount],
  ];

  metaItems.forEach(([label, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + 8 + col * 86;
    const y = metaY + 13 + row * 15;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setText(doc, C.gold);
    doc.text(label, x, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.4);
    setText(doc, C.white);
    doc.text(val, x, y + 5.2);
  });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  setText(doc, C.mutedLight);
  const subLines = doc.splitTextToSize(ZUPEE_PROPOSAL.subtitle, CONTENT_W);
  doc.text(subLines, MARGIN, 180, { lineHeightFactor: 1.5 });

  // 4 Key Metrics Strip
  const kpiY = 208;
  const kpiGap = 4;
  const kpiW = (CONTENT_W - kpiGap * 3) / 4;
  const coverKpis = [
    { top: ZUPEE_PROPOSAL.grandTotalAmount, body: 'All-Inclusive Budget' },
    { top: ZUPEE_PROPOSAL.prizePoolAmount, body: 'Lucky Draw Prize Pool' },
    { top: '3 BOOTH ZONES', body: 'Register · Engage · Win' },
    { top: '6–10 DAYS', body: 'Carnivals Across Nepal' },
  ];

  coverKpis.forEach((item, idx) => {
    const x = MARGIN + idx * (kpiW + kpiGap);
    setFill(doc, C.indigoSurface);
    doc.roundedRect(x, kpiY, kpiW, 25, 2.5, 2.5, 'F');
    setDraw(doc, C.darkRule);
    doc.roundedRect(x, kpiY, kpiW, 25, 2.5, 2.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.gold);
    doc.text(item.top, x + 4.5, kpiY + 9.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.white);
    const bLines = doc.splitTextToSize(item.body, kpiW - 9);
    doc.text(bLines, x + 4.5, kpiY + 16, { lineHeightFactor: 1.3 });
  });

  // Cover Offices
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.gold);
  doc.text('OFFICES IN KATHMANDU & POKHARA', MARGIN, 252);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.white);
  doc.text(
    'Kathmandu: Uttardhoka, Lazimpat   ·   Pokhara: Damside, Pokhara',
    MARGIN,
    258.5,
  );
  setText(doc, C.mutedLight);
  doc.text(
    `WhatsApp: ${SITE_CONFIG.whatsappDisplay}   ·   Email: ${SITE_CONFIG.email}   ·   Web: ${ZUPEE_PROPOSAL.signature.website}`,
    MARGIN,
    264.5,
  );

  drawFooter(doc, currentPage, totalPages, true);

  // =========================================================================
  // PAGE 2: 01. OVERVIEW · 02. OBJECTIVES · 03. ACTIVATION CONCEPT (3 ZONES)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nationwide Carnival Activation',
    'Overview, Objectives & Three-Zone Concept',
    'Sections 01 – 03',
  );

  let y = 36;
  drawSectionHeading(doc, '01.', 'Campaign Overview', y);
  y += 6.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  ZUPEE_PROPOSAL.overview.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, y, { lineHeightFactor: 1.44 });
    y += lines.length * 4.4 + 3.2;
  });

  y += 2;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8.5;

  drawSectionHeading(doc, '02.', 'Campaign Objectives', y);
  y += 6;

  const objGap = 5;
  const objW = (CONTENT_W - objGap) / 2;
  const objH = 14;
  ZUPEE_PROPOSAL.objectives.forEach((obj, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (objW + objGap);
    const cy = y + row * (objH + 3.2);

    setFill(doc, C.softBg);
    doc.roundedRect(x, cy, objW, objH, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.25);
    doc.roundedRect(x, cy, objW, objH, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.indigoAccent);
    doc.text(`0${idx + 1}`, x + 4.5, cy + 6.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    setText(doc, C.ink);
    const lines = doc.splitTextToSize(obj, objW - 15.5);
    doc.text(lines, x + 12, cy + 6.2, { lineHeightFactor: 1.32 });
  });

  y += 3 * (objH + 3.2) + 6;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8.5;

  drawSectionHeading(doc, '03.', 'Activation Concept', y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  setText(doc, C.mutedDark);
  doc.text(ZUPEE_PROPOSAL.activationConceptIntro, MARGIN, y);
  y += 5.5;

  const zoneGap = 4.5;
  const zoneW = (CONTENT_W - zoneGap * 2) / 3;
  const zoneH = 66;

  ZUPEE_PROPOSAL.zones.forEach((zone, idx) => {
    const x = MARGIN + idx * (zoneW + zoneGap);
    const isHighlight = idx === 2;

    setFill(doc, isHighlight ? C.indigoDark : C.softBg);
    doc.roundedRect(x, y, zoneW, zoneH, 2.5, 2.5, 'F');
    setDraw(doc, isHighlight ? C.gold : C.hairline);
    doc.roundedRect(x, y, zoneW, zoneH, 2.5, 2.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setText(doc, isHighlight ? C.gold : C.indigoAccent);
    doc.text(`ZONE ${zone.code}`, x + 5, y + 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setText(doc, isHighlight ? C.white : C.ink);
    doc.text(zone.title, x + 5, y + 14.5);

    let zy = y + 22;
    zone.items.forEach((item) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      setText(doc, isHighlight ? C.mutedLight : C.mutedDark);
      const lines = doc.splitTextToSize(`•  ${item}`, zoneW - 10);
      doc.text(lines, x + 5, zy, { lineHeightFactor: 1.34 });
      zy += lines.length * 3.8 + 2.6;
    });
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 3: 04. CAMPAIGN EXECUTION · 05. LUCKY DRAW PRIZES
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nationwide Carnival Activation',
    'End-to-End Execution & Lucky Draw Prizes',
    'Sections 04 – 05',
  );

  y = 36;
  drawSectionHeading(doc, '04.', 'Campaign Execution', y);
  y += 6.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  doc.text(ZUPEE_PROPOSAL.executionIntro, MARGIN, y);
  y += 6.5;

  const exGap = 5;
  const exW = (CONTENT_W - exGap) / 2;
  ZUPEE_PROPOSAL.executionItems.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (exW + exGap);
    const cy = y + row * 12.5;

    setFill(doc, C.softBg);
    doc.roundedRect(x, cy, exW, 10.2, 1.8, 1.8, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(x, cy, exW, 10.2, 1.8, 1.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.indigoAccent);
    doc.text(String(idx + 1).padStart(2, '0'), x + 4.2, cy + 6.4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.ink);
    const exLines = doc.splitTextToSize(item, exW - 15).slice(0, 2);
    doc.text(exLines, x + 12, exLines.length > 1 ? cy + 4.4 : cy + 6.4, {
      lineHeightFactor: 1.24,
    });
  });

  y += Math.ceil(ZUPEE_PROPOSAL.executionItems.length / 2) * 12.5 + 10;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 10;

  drawSectionHeading(doc, '05.', 'Lucky Draw Prizes', y);
  y += 7;

  // Prizes Table
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.gold);
  doc.text('PRIZE', MARGIN + 5, y + 6);
  doc.text('AMOUNT', PAGE_W - MARGIN - 5, y + 6, { align: 'right' });
  y += 9;

  ZUPEE_PROPOSAL.prizes.forEach((row, idx) => {
    const rowH = row.isTotal ? 11 : 10;
    if (row.isTotal) {
      setFill(doc, C.indigoDark);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    } else if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', row.isTotal ? 'bold' : 'normal');
    doc.setFontSize(row.isTotal ? 10 : 9.2);
    setText(doc, row.isTotal ? C.white : C.ink);
    doc.text(row.isTotal ? row.prize.toUpperCase() : row.prize, MARGIN + 5, y + 6.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(row.isTotal ? 11 : 9.4);
    setText(doc, row.isTotal ? C.gold : C.indigoAccent);
    doc.text(row.amount, PAGE_W - MARGIN - 5, y + 6.8, { align: 'right' });
    y += rowH;
  });

  y += 6.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  const pNoteLines = doc.splitTextToSize(ZUPEE_PROPOSAL.prizesNote, CONTENT_W - 11);
  const pNoteH = Math.max(13, pNoteLines.length * 4 + 6);
  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, y, CONTENT_W, pNoteH, 2, 2, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, y, CONTENT_W, pNoteH, 2, 2);

  setText(doc, C.mutedDark);
  doc.text(pNoteLines, MARGIN + 5.5, y + 6.2, { lineHeightFactor: 1.32 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 4: 06. DETAILED CAMPAIGN BUDGET (CATEGORIES A – D)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nationwide Carnival Activation',
    'Detailed Campaign Budget (Categories A – D)',
    'Section 06 (1 of 2)',
  );

  y = 35;
  drawSectionHeading(doc, '06.', 'Detailed Campaign Budget', y);
  y += 7.5;

  for (const cat of ZUPEE_PROPOSAL.budgetCategories.slice(0, 4)) {
    y = drawBudgetCategoryTable(doc, cat, y, 6.4);
  }

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 5: 06. DETAILED CAMPAIGN BUDGET (CATEGORIES E – H)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nationwide Carnival Activation',
    'Detailed Campaign Budget (Categories E – H)',
    'Section 06 (2 of 2)',
  );

  y = 35;
  drawSectionHeading(doc, '06.', 'Detailed Campaign Budget (Continued)', y);
  y += 8.5;

  for (const cat of ZUPEE_PROPOSAL.budgetCategories.slice(4, 8)) {
    y = drawBudgetCategoryTable(doc, cat, y, 7.2);
  }

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 6: 07. BUDGET SUMMARY · 08. REPORTING · 09. EXPECTED OUTCOME
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nationwide Carnival Activation',
    'Budget Summary, Reporting & Expected Outcome',
    'Sections 07 – 09',
  );

  y = 34.5;
  drawSectionHeading(doc, '07.', 'Budget Summary', y);
  y += 5;

  // Budget Summary Table
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  setText(doc, C.gold);
  doc.text('CATEGORY', MARGIN + 4.5, y + 5.1);
  doc.text('AMOUNT', PAGE_W - MARGIN - 4.5, y + 5.1, { align: 'right' });
  y += 7.5;

  ZUPEE_PROPOSAL.budgetSummary.forEach((row, idx) => {
    const rowH = 6.9;
    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.ink);
    doc.text(`${row.code}.  ${row.category}`, MARGIN + 4.5, y + 4.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.ink);
    doc.text(row.amount, PAGE_W - MARGIN - 4.5, y + 4.8, { align: 'right' });
    y += rowH;
  });

  // Grand Total row
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 9.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.white);
  doc.text('GRAND TOTAL — TOTAL PROPOSED CAMPAIGN BUDGET', MARGIN + 4.5, y + 6.2);
  setText(doc, C.gold);
  doc.setFontSize(10.5);
  doc.text(ZUPEE_PROPOSAL.grandTotalAmount, PAGE_W - MARGIN - 4.5, y + 6.3, { align: 'right' });
  y += 13;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.9);
  setText(doc, C.mutedDark);
  const bsNoteLines = doc.splitTextToSize(ZUPEE_PROPOSAL.budgetSummaryNote, CONTENT_W);
  doc.text(bsNoteLines, MARGIN, y, { lineHeightFactor: 1.3 });
  y += bsNoteLines.length * 3.8 + 4;

  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 7;

  drawSectionHeading(doc, '08.', 'Reporting and Performance Measurement', y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.mutedDark);
  const repIntroLines = doc.splitTextToSize(ZUPEE_PROPOSAL.reportingIntro, CONTENT_W);
  doc.text(repIntroLines, MARGIN, y, { lineHeightFactor: 1.3 });
  y += repIntroLines.length * 3.8 + 3;

  const repColGap = 5;
  const repColW = (CONTENT_W - repColGap) / 2;
  const isOddReporting = ZUPEE_PROPOSAL.reportingItems.length % 2 === 1;
  ZUPEE_PROPOSAL.reportingItems.forEach((item, idx) => {
    const isLastFull = isOddReporting && idx === ZUPEE_PROPOSAL.reportingItems.length - 1;
    const col = isLastFull ? 0 : idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (repColW + repColGap);
    const w = isLastFull ? CONTENT_W : repColW;
    const cy = y + row * 10.5;

    setFill(doc, C.softBg);
    doc.roundedRect(x, cy, w, 9, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    setText(doc, C.indigoAccent);
    doc.text(`0${idx + 1}`, x + 3.2, cy + 5.7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    setText(doc, C.ink);
    const lines = doc.splitTextToSize(item, w - 12.5).slice(0, 2);
    doc.text(lines, x + 9.5, lines.length > 1 ? cy + 4 : cy + 5.7, { lineHeightFactor: 1.25 });
  });

  y += Math.ceil(ZUPEE_PROPOSAL.reportingItems.length / 2) * 10.5 + 4;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.1);
  setText(doc, C.mutedDark);
  const repClose = doc.splitTextToSize(ZUPEE_PROPOSAL.reportingClosingNote, CONTENT_W);
  doc.text(repClose, MARGIN, y, { lineHeightFactor: 1.38 });
  y += repClose.length * 3.8 + 4.5;

  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 7;

  drawSectionHeading(doc, '09.', 'Expected Outcome', y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  setText(doc, C.mutedDark);
  ZUPEE_PROPOSAL.expectedOutcome.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, y, { lineHeightFactor: 1.38 });
    y += lines.length * 3.9 + 2.5;
  });

  // Compact Closing Signature Strip
  const sigY = y + 2;
  setFill(doc, C.indigoDark);
  doc.roundedRect(MARGIN, sigY, CONTENT_W, 20, 2.5, 2.5, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, sigY, CONTENT_W, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.gold);
  doc.text(`PREPARED BY: ${ZUPEE_PROPOSAL.signature.agency}`, MARGIN + 6, sigY + 8.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  setText(doc, C.white);
  const campText = doc.splitTextToSize(
    `CAMPAIGN: ${ZUPEE_PROPOSAL.signature.campaignLabel.toUpperCase()}`,
    85,
  )[0];
  doc.text(campText, PAGE_W - MARGIN - 6, sigY + 8.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  setText(doc, C.mutedLight);
  const stripSub = doc.splitTextToSize(
    `WhatsApp: ${SITE_CONFIG.whatsappDisplay}  ·  Email: ${SITE_CONFIG.email}  ·  Full Funmedia Agency Brochure Follows on Next Page`,
    CONTENT_W - 12,
  )[0];
  doc.text(stripSub, MARGIN + 6, sigY + 15.2);

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 7 (PART II — FUNMEDIA COMPANY BROCHURE: OVERVIEW & 5-STEP PROCESS)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part II · Included Funmedia Company Brochure',
    'Agency Overview & 5-Step Methodology',
    'Kathmandu & Pokhara',
    C.orange,
  );

  let b1y = 36;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.6);
  setText(doc, C.mutedDark);
  const agencyIntro = doc.splitTextToSize(
    'Operating from Lazimpat (Kathmandu) and Damside (Pokhara), Fun Media is a full-service creative, event activation, and digital marketing agency uniting on-ground brand activations, cinema-grade content production, social media management, and performance marketing across Nepal.',
    CONTENT_W,
  );
  doc.text(agencyIntro, MARGIN, b1y, { lineHeightFactor: 1.5 });
  b1y += agencyIntro.length * 5 + 7;

  WHY_FUNMEDIA_STRENGTHS.forEach((item) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setText(doc, C.orange);
    doc.text(item.number, MARGIN, b1y);

    setText(doc, C.ink);
    doc.text(item.title, MARGIN + 9, b1y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    setText(doc, C.mutedDark);
    const descLines = doc.splitTextToSize(item.description, CONTENT_W - 9);
    doc.text(descLines, MARGIN + 9, b1y + 4.8, { lineHeightFactor: 1.42 });
    b1y += descLines.length * 4.4 + 8.5;
  });

  b1y += 3;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, b1y, PAGE_W - MARGIN, b1y);
  b1y += 9;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.orange);
  doc.text('OUR 5-STEP DELIVERY METHODOLOGY', MARGIN, b1y);
  b1y += 7;

  PROCESS_STEPS.forEach((step) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    const stepLines = doc.splitTextToSize(step.description, CONTENT_W - 46).slice(0, 2);
    const stepH = stepLines.length > 1 ? 14.5 : 13;

    setFill(doc, C.softBg);
    doc.roundedRect(MARGIN, b1y - 4, CONTENT_W, stepH, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    setText(doc, C.orange);
    doc.text(step.number, MARGIN + 4, b1y + 3.5);

    setText(doc, C.ink);
    doc.text(step.title, MARGIN + 13, b1y + 3.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.mutedDark);
    doc.text(stepLines, MARGIN + 43, b1y + 3, { lineHeightFactor: 1.28 });

    b1y += stepH + 2;
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 8 (PART II — FUNMEDIA BROCHURE: ALL 12 FULL-SERVICE CAPABILITIES)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part II · Funmedia Company Brochure',
    '12 Core Capabilities Under One Roof',
    'Full-Service Agency',
    C.orange,
  );

  const capGap = 8;
  const capColW = (CONTENT_W - capGap) / 2;
  const capStartY = 35;
  const capRowH = 40;

  SERVICES.slice(0, 12).forEach((service, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (capColW + capGap);
    const cardY = capStartY + row * capRowH;

    setDraw(doc, C.hairline);
    doc.setLineWidth(0.3);
    doc.line(x, cardY, x + capColW, cardY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.orange);
    doc.text(service.number, x, cardY + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    setText(doc, C.ink);
    doc.text(service.title, x + 7.5, cardY + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.mutedDark);
    const shortLines = doc.splitTextToSize(service.shortDescription, capColW).slice(0, 3);
    doc.text(shortLines, x, cardY + 12.5, { lineHeightFactor: 1.4 });

    const topDeliv = service.deliverables[0];
    if (topDeliv) {
      doc.setFontSize(7.5);
      setText(doc, [115, 115, 125]);
      const delivLines = doc.splitTextToSize(`• ${topDeliv}`, capColW).slice(0, 2);
      doc.text(delivLines, x, cardY + 30.5, { lineHeightFactor: 1.24 });
    }
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGES 9..(8 + portfolioPageCount): VISUAL PORTFOLIO — ALL 36 WORK PHOTOS
  // =========================================================================
  const gridCols = 3;
  const gridGap = 4.5;
  const cellSize = (CONTENT_W - gridGap * (gridCols - 1)) / gridCols;
  const gridStartY = 34;

  for (let p = 0; p < portfolioPageCount; p++) {
    doc.addPage();
    currentPage += 1;

    const startIdx = p * PHOTOS_PER_PAGE;
    const endIdx = Math.min(startIdx + PHOTOS_PER_PAGE, totalPhotos);

    drawPageBanner(
      doc,
      'Part III · Funmedia Brochure Visual Portfolio',
      'Selected Works & Event Documentation',
      `Works ${startIdx + 1}–${endIdx} of ${totalPhotos}`,
      C.orange,
    );

    for (let i = startIdx; i < endIdx; i++) {
      const localIdx = i - startIdx;
      const col = localIdx % gridCols;
      const row = Math.floor(localIdx / gridCols);
      const x = MARGIN + col * (cellSize + gridGap);
      const cellY = gridStartY + row * (cellSize + gridGap);

      const dataUrl = photoDataUrls[i];
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', x, cellY, cellSize, cellSize, undefined, 'FAST');
      } else {
        setFill(doc, C.softBg);
        doc.rect(x, cellY, cellSize, cellSize, 'F');
      }

      setDraw(doc, C.hairline);
      doc.setLineWidth(0.2);
      doc.rect(x, cellY, cellSize, cellSize);
    }

    drawFooter(doc, currentPage, totalPages, false);
  }

  // =========================================================================
  // FINAL PAGE: FEATURED CLIENT ROSTER, OFFICES & PARTNERSHIP ACCEPTANCE
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part IV · Funmedia Credentials & Sign-Off',
    'Featured Clients, Offices & Partnership Acceptance',
    ZUPEE_PROPOSAL.referenceId,
    C.gold,
  );

  let fy = 35;
  PROJECTS.slice(0, 6).forEach((project) => {
    const tagStr = `${project.category} · ${project.industry}`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const tagW = doc.getTextWidth(tagStr);
    const nameMaxW = Math.max(45, CONTENT_W - tagW - 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    setText(doc, C.ink);
    const nameLines = doc.splitTextToSize(project.clientName, nameMaxW);
    doc.text(nameLines[0], MARGIN, fy);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, C.indigoAccent);
    doc.text(tagStr, PAGE_W - MARGIN, fy, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.mutedDark);
    const projDesc = doc.splitTextToSize(project.description, CONTENT_W).slice(0, 2);
    doc.text(projDesc, MARGIN, fy + 4.5, { lineHeightFactor: 1.36 });

    doc.setFontSize(7.5);
    setText(doc, [115, 115, 125]);
    const srvLines = doc.splitTextToSize(
      `Services: ${project.servicesProvided.join(' · ')}`,
      CONTENT_W,
    ).slice(0, 2);
    const srvY = fy + 4.5 + projDesc.length * 4 + 1.2;
    doc.text(srvLines, MARGIN, srvY, { lineHeightFactor: 1.24 });

    fy = srvY + srvLines.length * 3.3 + 4;
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.25);
    doc.line(MARGIN, fy - 2, PAGE_W - MARGIN, fy - 2);
    fy += 2;
  });

  // Offices & Acceptance Block
  const signY = Math.max(fy + 2, 182);
  setFill(doc, C.indigoDark);
  doc.roundedRect(MARGIN, signY, CONTENT_W, 90, 3.5, 3.5, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, signY, CONTENT_W, 2.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.gold);
  doc.text('OFFICES & PROPOSAL ACCEPTANCE', MARGIN + 9, signY + 12);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  setText(doc, C.white);
  doc.text(ZUPEE_PROPOSAL.signature.motto, MARGIN + 9, signY + 21);

  SITE_CONFIG.offices.forEach((office, idx) => {
    const ox = MARGIN + 9 + idx * 84;
    const oy = signY + 32;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.gold);
    doc.text(`${office.city.toUpperCase()} OFFICE`, ox, oy);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    setText(doc, C.white);
    doc.text(office.address, ox, oy + 5.2);

    doc.setFontSize(8);
    setText(doc, C.mutedLight);
    doc.text(`${office.region}, Nepal`, ox, oy + 10);
  });

  setDraw(doc, C.darkRule);
  doc.line(MARGIN + 9, signY + 49, PAGE_W - MARGIN - 9, signY + 49);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.white);
  doc.text(`WhatsApp Enquiries: ${SITE_CONFIG.whatsappDisplay}`, MARGIN + 9, signY + 57);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.mutedLight);
  doc.text(
    `Email: ${SITE_CONFIG.email}   ·   Web: ${ZUPEE_PROPOSAL.signature.website}`,
    MARGIN + 9,
    signY + 63,
  );

  // Signature lines
  setDraw(doc, [110, 102, 148]);
  doc.line(MARGIN + 9, signY + 78, MARGIN + 78, signY + 78);
  doc.line(MARGIN + 94, signY + 78, PAGE_W - MARGIN - 9, signY + 78);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  setText(doc, C.mutedLight);
  doc.text('FOR FUN MEDIA (AUTHORIZED SIGNATORY)', MARGIN + 9, signY + 83);
  doc.text('FOR ZUPEE (AUTHORIZED SIGNATORY)', MARGIN + 94, signY + 83);

  drawFooter(doc, currentPage, totalPages, false);

  doc.save('Funmedia-Zupee-Carnival-Activation-Proposal-and-Brochure.pdf');
}
