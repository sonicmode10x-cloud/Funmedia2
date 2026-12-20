import { jsPDF } from 'jspdf';
import { BIR_KITCHEN_PROPOSAL } from '../data/birKitchenProposal';
import { SITE_CONFIG } from '../data/site';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;

type Rgb = readonly [number, number, number];

const C = {
  obsidian: [11, 10, 9] as Rgb,
  surface: [22, 20, 18] as Rgb,
  gold: [200, 155, 60] as Rgb,
  amber: [164, 93, 33] as Rgb,
  parchment: [248, 244, 236] as Rgb,
  white: [255, 255, 255] as Rgb,
  mutedLight: [194, 189, 180] as Rgb,
  ink: [18, 17, 15] as Rgb,
  mutedDark: [84, 80, 74] as Rgb,
  hairline: [228, 223, 214] as Rgb,
  darkRule: [52, 47, 40] as Rgb,
  softBg: [248, 246, 242] as Rgb,
};

export const BIR_KITCHEN_PROPOSAL_TOTAL_PAGES = 9;

function setFill(doc: jsPDF, rgb: Rgb) {
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
}

function setText(doc: jsPDF, rgb: Rgb) {
  doc.setTextColor(rgb[0], rgb[1], rgb[2]);
}

function setDraw(doc: jsPDF, rgb: Rgb) {
  doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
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
    `BIR KITCHEN POKHARA × FUNMEDIA  ·  ${BIR_KITCHEN_PROPOSAL.signature.websiteDisplay}`,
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

  setFill(doc, C.obsidian);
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
  accent: Rgb = C.amber,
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

export async function downloadBirKitchenProposalPdf(
  onProgress?: (loaded: number, total: number) => void,
): Promise<void> {
  const logoAsset = await loadPngDataUrl(SITE_CONFIG.logoUrl);
  onProgress?.(1, 1);

  const totalPages = BIR_KITCHEN_PROPOSAL_TOTAL_PAGES;
  let currentPage = 1;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // =========================================================================
  // PAGE 1: FULL-BLEED OBSIDIAN & GOLD EXECUTIVE COVER
  // =========================================================================
  setFill(doc, C.obsidian);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  setFill(doc, C.gold);
  doc.rect(0, 0, PAGE_W, 4.5, 'F');

  if (logoAsset) {
    const logoH = 22;
    const logoW = logoH * logoAsset.aspect;
    doc.addImage(logoAsset.dataUrl, 'PNG', MARGIN - 12, 13, logoW, logoH, undefined, 'FAST');
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    setText(doc, C.white);
    doc.text('FUNMEDIA', MARGIN, 26);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  setText(doc, C.mutedLight);
  doc.text(`REF: ${BIR_KITCHEN_PROPOSAL.referenceId}`, PAGE_W - MARGIN, 21, { align: 'right' });
  doc.text('CLIENT PROPOSAL', PAGE_W - MARGIN, 26.5, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.gold);
  doc.text('PREMIUM INDIAN DINING & BAR  ·  PRITHVI CHOWK, POKHARA', MARGIN, 54);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  setText(doc, C.white);
  doc.text('DIGITAL MARKETING,', MARGIN, 68);
  doc.text('BRANDING & LAUNCH', MARGIN, 80);
  doc.text('PROPOSAL', MARGIN, 92);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16.5);
  setText(doc, C.gold);
  doc.text(BIR_KITCHEN_PROPOSAL.partnershipTitle, MARGIN, 105);

  // Client Metadata Panel
  const metaY = 116;
  setFill(doc, C.surface);
  doc.roundedRect(MARGIN, metaY, CONTENT_W, 56, 3.5, 3.5, 'F');
  setDraw(doc, C.darkRule);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, metaY, CONTENT_W, 56, 3.5, 3.5);
  setFill(doc, C.gold);
  doc.rect(MARGIN, metaY, CONTENT_W, 1.8, 'F');

  const metaItems = [
    ['PREPARED BY', BIR_KITCHEN_PROPOSAL.preparedBy],
    ['BRAND', BIR_KITCHEN_PROPOSAL.clientName],
    ['INDUSTRY', BIR_KITCHEN_PROPOSAL.industry],
    ['LOCATION', BIR_KITCHEN_PROPOSAL.location],
    ['PLATFORMS', BIR_KITCHEN_PROPOSAL.platforms],
    ['SOCIAL MEDIA RETAINER', `${BIR_KITCHEN_PROPOSAL.investment.socialMediaFeeValue} (No VAT)`],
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
    doc.setFontSize(9.2);
    setText(doc, C.white);
    const lines = doc.splitTextToSize(val, 80);
    doc.text(lines[0], x, y + 5.2);
  });

  // Subtitle narrative
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  setText(doc, C.mutedLight);
  const subLines = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.subtitle, CONTENT_W);
  doc.text(subLines, MARGIN, 186, { lineHeightFactor: 1.5 });

  // 4 Key Scope Highlights
  const kpiY = 212;
  const kpiGap = 4;
  const kpiW = (CONTENT_W - kpiGap * 3) / 4;
  const coverHighlights = [
    { top: 'BRAND & WEB', body: 'Identity, Menu & Website' },
    { top: 'LOCAL SEO', body: 'Pokhara Google & Maps' },
    { top: '16 POSTS / MO', body: '6 Videos + 10 Creatives' },
    { top: '4-PHASE LAUNCH', body: 'Pre-Opening to Growth' },
  ];

  coverHighlights.forEach((item, idx) => {
    const x = MARGIN + idx * (kpiW + kpiGap);
    setFill(doc, C.surface);
    doc.roundedRect(x, kpiY, kpiW, 25, 2.5, 2.5, 'F');
    setDraw(doc, C.darkRule);
    doc.roundedRect(x, kpiY, kpiW, 25, 2.5, 2.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.gold);
    doc.text(item.top, x + 4.5, kpiY + 9.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.white);
    const bLines = doc.splitTextToSize(item.body, kpiW - 9);
    doc.text(bLines, x + 4.5, kpiY + 15.8, { lineHeightFactor: 1.3 });
  });

  // Cover Bottom Agency Details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.gold);
  doc.text('OFFICES IN KATHMANDU & POKHARA', MARGIN, 254);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.white);
  doc.text(
    'Pokhara: Damside, Pokhara   ·   Kathmandu: Uttardhoka, Lazimpat',
    MARGIN,
    260.5,
  );
  setText(doc, C.mutedLight);
  doc.text(
    `WhatsApp: ${SITE_CONFIG.whatsappDisplay}   ·   Email: ${SITE_CONFIG.email}   ·   Web: ${BIR_KITCHEN_PROPOSAL.signature.website}`,
    MARGIN,
    266.5,
  );

  drawFooter(doc, currentPage, totalPages, true);

  // =========================================================================
  // PAGE 2: 01. INTRODUCTION · 02. OBJECTIVES · 03. SUMMARY OF SERVICES
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'BIR Kitchen Pokhara Proposal',
    'Introduction, Objectives & Service Summary',
    'Sections 01 – 03',
  );

  let y = 36;
  drawSectionHeading(doc, '01.', 'Introduction', y);
  y += 6.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  BIR_KITCHEN_PROPOSAL.introduction.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, y, { lineHeightFactor: 1.44 });
    y += lines.length * 4.4 + 3.2;
  });

  y += 2;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8;

  drawSectionHeading(doc, '02.', 'Marketing Objectives', y);
  y += 6;

  const objGap = 5;
  const objW = (CONTENT_W - objGap) / 2;
  const objH = 18.5;
  BIR_KITCHEN_PROPOSAL.objectives.forEach((obj, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (objW + objGap);
    const cy = y + row * (objH + 3.5);

    setFill(doc, C.softBg);
    doc.roundedRect(x, cy, objW, objH, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.25);
    doc.roundedRect(x, cy, objW, objH, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, x + 4.5, cy + 6.5);

    setText(doc, C.ink);
    doc.text(obj.title, x + 12, cy + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.mutedDark);
    const dLines = doc.splitTextToSize(obj.description, objW - 9);
    doc.text(dLines, x + 4.5, cy + 12, { lineHeightFactor: 1.32 });
  });

  y += 3 * (objH + 3.5) + 5;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8;

  drawSectionHeading(doc, '03.', 'Summary of Services', y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.mutedDark);
  doc.text(BIR_KITCHEN_PROPOSAL.summaryOfServicesIntro, MARGIN, y);
  y += 4.5;

  // Services Table
  setFill(doc, C.obsidian);
  doc.rect(MARGIN, y, CONTENT_W, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.gold);
  doc.text('SERVICE', MARGIN + 4.5, y + 5.7);
  doc.text('SCOPE', MARGIN + 68, y + 5.7);
  y += 8.5;

  BIR_KITCHEN_PROPOSAL.summaryOfServices.forEach((row, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const scopeLines = doc.splitTextToSize(row.scope, CONTENT_W - 72);
    const rowH = Math.max(8.4, scopeLines.length * 3.8 + 4.2);

    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.2);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    setText(doc, C.ink);
    const srvLines = doc.splitTextToSize(row.service, 59);
    doc.text(srvLines, MARGIN + 4.5, y + 5.2, { lineHeightFactor: 1.25 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.mutedDark);
    doc.text(scopeLines, MARGIN + 68, y + 5.2, { lineHeightFactor: 1.28 });
    y += rowH;
  });

  y += 5.5;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.4);
  setText(doc, C.mutedDark);
  const sumClose = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.summaryOfServicesClosing, CONTENT_W);
  doc.text(sumClose, MARGIN, y, { lineHeightFactor: 1.4 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 3: 04. BRANDING & IDENTITY · 05. WEBSITE DESIGN & DEVELOPMENT
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'BIR Kitchen Pokhara Proposal',
    'Branding Identity & Website Development',
    'Sections 04 – 05',
  );

  y = 36;
  drawSectionHeading(doc, '04.', 'Branding & Identity Development', y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, C.mutedDark);
  const brandIntro = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.branding.intro, CONTENT_W);
  doc.text(brandIntro, MARGIN, y, { lineHeightFactor: 1.44 });
  y += brandIntro.length * 4.5 + 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.amber);
  doc.text('SCOPE OF WORK', MARGIN, y);
  y += 4.5;

  const bColGap = 5;
  const bColW = (CONTENT_W - bColGap) / 2;
  for (let row = 0; row < Math.ceil(BIR_KITCHEN_PROPOSAL.branding.scopeOfWork.length / 2); row++) {
    const i1 = BIR_KITCHEN_PROPOSAL.branding.scopeOfWork[row * 2];
    const i2 = BIR_KITCHEN_PROPOSAL.branding.scopeOfWork[row * 2 + 1];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const l1 = i1 ? doc.splitTextToSize(i1, bColW - 14) : [];
    const l2 = i2 ? doc.splitTextToSize(i2, bColW - 14) : [];
    const maxL = Math.max(l1.length, l2.length, 1);
    const rowH = maxL > 1 ? 11.4 : 8.8;

    [
      { item: i1, lines: l1, idx: row * 2, col: 0 },
      { item: i2, lines: l2, idx: row * 2 + 1, col: 1 },
    ].forEach(({ item, lines, idx, col }) => {
      if (!item) return;
      const x = MARGIN + col * (bColW + bColGap);
      setFill(doc, C.softBg);
      doc.roundedRect(x, y, bColW, rowH, 1.6, 1.6, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      setText(doc, C.amber);
      doc.text(`0${idx + 1}`, x + 3.5, y + (lines.length > 1 ? 5.2 : 5.8));

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      setText(doc, C.ink);
      doc.text(lines, x + 10.5, y + (lines.length > 1 ? 4.8 : 5.8), { lineHeightFactor: 1.24 });
    });

    y += rowH + 1.8;
  }

  y += 3.5;

  // Creative Direction Dark Gold Card + Swatches
  setFill(doc, C.obsidian);
  doc.roundedRect(MARGIN, y, CONTENT_W, 42, 3, 3, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, y, CONTENT_W, 1.6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.gold);
  doc.text('CREATIVE DIRECTION', MARGIN + 7, y + 9.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.4);
  setText(doc, C.white);
  const cdLines = doc.splitTextToSize(
    BIR_KITCHEN_PROPOSAL.branding.creativeDirection,
    CONTENT_W - 14,
  );
  doc.text(cdLines, MARGIN + 7, y + 16, { lineHeightFactor: 1.4 });

  // 4 Palette Swatches
  const swY = y + 27;
  const swGap = 4;
  const swW = (CONTENT_W - 14 - swGap * 3) / 4;
  const swatchRgbs: Rgb[] = [C.obsidian, C.gold, C.amber, C.parchment];
  BIR_KITCHEN_PROPOSAL.branding.paletteSwatches.forEach((sw, idx) => {
    const sx = MARGIN + 7 + idx * (swW + swGap);
    setFill(doc, swatchRgbs[idx]);
    doc.roundedRect(sx, swY, 7, 7, 1.2, 1.2, 'F');
    setDraw(doc, C.darkRule);
    doc.roundedRect(sx, swY, 7, 7, 1.2, 1.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    setText(doc, C.white);
    doc.text(sw.name, sx + 9.5, swY + 3.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    setText(doc, C.mutedLight);
    doc.text(sw.hex, sx + 9.5, swY + 6.8);
  });

  y += 50;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 9;

  drawSectionHeading(doc, '05.', 'Website Design & Development', y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, C.mutedDark);
  const webIntro = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.website.intro, CONTENT_W);
  doc.text(webIntro, MARGIN, y, { lineHeightFactor: 1.44 });
  y += webIntro.length * 4.5 + 5;

  const wBoxGap = 6;
  const wBoxW = (CONTENT_W - wBoxGap) / 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  let calcWy = 19;
  const secWrapped = BIR_KITCHEN_PROPOSAL.website.sections.map((sec) => {
    const lines = doc.splitTextToSize(sec, wBoxW - 18);
    const posY = calcWy;
    calcWy += lines.length * 3.8 + 3.4;
    return { lines, posY };
  });
  let calcAfy = 19;
  const featWrapped = BIR_KITCHEN_PROPOSAL.website.additionalFeatures.map((feat) => {
    const lines = doc.splitTextToSize(feat, wBoxW - 18);
    const posY = calcAfy;
    calcAfy += lines.length * 3.8 + 4.2;
    return { lines, posY };
  });
  const wBoxH = Math.min(82, Math.max(72, Math.max(calcWy, calcAfy) + 4));

  // Left card: Website Sections
  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, y, wBoxW, wBoxH, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, y, wBoxW, wBoxH, 2.5, 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.ink);
  doc.text('WEBSITE SECTIONS', MARGIN + 6, y + 9);
  setDraw(doc, C.gold);
  doc.setLineWidth(0.5);
  doc.line(MARGIN + 6, y + 12, MARGIN + 34, y + 12);

  secWrapped.forEach(({ lines, posY }, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, MARGIN + 6, y + posY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.ink);
    doc.text(lines, MARGIN + 13.5, y + posY, { lineHeightFactor: 1.25 });
  });

  // Right card: Additional Features
  const rBoxX = MARGIN + wBoxW + wBoxGap;
  setFill(doc, C.white);
  doc.roundedRect(rBoxX, y, wBoxW, wBoxH, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.28);
  doc.roundedRect(rBoxX, y, wBoxW, wBoxH, 2.5, 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.ink);
  doc.text('ADDITIONAL FEATURES', rBoxX + 6, y + 9);
  setDraw(doc, C.gold);
  doc.setLineWidth(0.5);
  doc.line(rBoxX + 6, y + 12, rBoxX + 36, y + 12);

  featWrapped.forEach(({ lines, posY }, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, rBoxX + 6, y + posY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.ink);
    doc.text(lines, rBoxX + 13.5, y + posY, { lineHeightFactor: 1.25 });
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 4: 06. GOOGLE SEO & LOCAL SEARCH · 07. SOCIAL MEDIA MARKETING
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'BIR Kitchen Pokhara Proposal',
    'Google SEO, Local Search & Social Media',
    'Sections 06 – 07',
  );

  y = 36;
  drawSectionHeading(doc, '06.', 'Google SEO & Local Search', y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, C.mutedDark);
  doc.text(BIR_KITCHEN_PROPOSAL.googleSeo.intro, MARGIN, y);
  y += 6;

  // Two side-by-side cards: GBP + Website SEO
  const seoGap = 6;
  const seoColW = (CONTENT_W - seoGap) / 2;
  const seoCardH = 58;

  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, y, seoColW, seoCardH, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, y, seoColW, seoCardH, 2.5, 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, C.ink);
  doc.text('GOOGLE BUSINESS PROFILE', MARGIN + 5.5, y + 8.5);

  let gbpY = y + 16;
  BIR_KITCHEN_PROPOSAL.googleSeo.googleBusinessProfile.forEach((item) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    setText(doc, C.mutedDark);
    const lines = doc.splitTextToSize(`•  ${item}`, seoColW - 11);
    doc.text(lines, MARGIN + 5.5, gbpY, { lineHeightFactor: 1.38 });
    gbpY += lines.length * 4.2 + 3.2;
  });

  const wsX = MARGIN + seoColW + seoGap;
  setFill(doc, C.white);
  doc.roundedRect(wsX, y, seoColW, seoCardH, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(wsX, y, seoColW, seoCardH, 2.5, 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, C.ink);
  doc.text('WEBSITE SEO', wsX + 5.5, y + 8.5);

  let wsY = y + 16;
  BIR_KITCHEN_PROPOSAL.googleSeo.websiteSeo.forEach((item) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    setText(doc, C.mutedDark);
    const lines = doc.splitTextToSize(`•  ${item}`, seoColW - 11);
    doc.text(lines, wsX + 5.5, wsY, { lineHeightFactor: 1.35 });
    wsY += lines.length * 4 + 2.5;
  });

  y += seoCardH + 5;

  // Target Local SEO Keywords Dark Banner
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  const kwAll = BIR_KITCHEN_PROPOSAL.googleSeo.localKeywords.join('   ·   ');
  const kwLines = doc.splitTextToSize(kwAll, CONTENT_W - 12);
  const kwBannerH = Math.max(30, 15 + kwLines.length * 4.5 + 5);

  setFill(doc, C.obsidian);
  doc.roundedRect(MARGIN, y, CONTENT_W, kwBannerH, 2.5, 2.5, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, y, CONTENT_W, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.gold);
  doc.text('LOCAL SEO · TARGET POKHARA SEARCH KEYWORDS', MARGIN + 6, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  setText(doc, C.white);
  doc.text(kwLines, MARGIN + 6, y + 17.5, { lineHeightFactor: 1.42 });

  y += kwBannerH + 7;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8.5;

  drawSectionHeading(doc, '07.', 'Social Media Marketing', y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, C.mutedDark);
  const smIntro = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.socialMediaMarketing.intro, CONTENT_W);
  doc.text(smIntro, MARGIN, y, { lineHeightFactor: 1.44 });
  y += smIntro.length * 4.5 + 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.amber);
  doc.text('CONTENT CATEGORIES', MARGIN, y);
  y += 5;

  const catGap = 5;
  const catColW = (CONTENT_W - catGap) / 2;
  const catH = 22;
  BIR_KITCHEN_PROPOSAL.socialMediaMarketing.contentCategories.forEach((cat, idx) => {
    const isLast = idx === BIR_KITCHEN_PROPOSAL.socialMediaMarketing.contentCategories.length - 1;
    const col = isLast ? 0 : idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (catColW + catGap);
    const w = isLast ? CONTENT_W : catColW;
    const cy = y + row * (catH + 4);

    setFill(doc, C.softBg);
    doc.roundedRect(x, cy, w, catH, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(x, cy, w, catH, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, x + 5, cy + 7.5);

    setText(doc, C.ink);
    doc.text(cat.title, x + 13, cy + 7.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.mutedDark);
    const lines = doc.splitTextToSize(cat.description, w - 10);
    doc.text(lines, x + 5, cy + 13.8, { lineHeightFactor: 1.35 });
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 5: 08. VIDEO & TIKTOK MARKETING · 09. STATIC & CAROUSEL CONTENT
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'BIR Kitchen Pokhara Proposal',
    'Video, TikTok & Static Content Production',
    'Sections 08 – 09',
  );

  y = 36;
  drawSectionHeading(doc, '08.', 'Video & TikTok Marketing', y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  const vidIntro = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.videoMarketing.intro, CONTENT_W);
  doc.text(vidIntro, MARGIN, y, { lineHeightFactor: 1.44 });
  y += vidIntro.length * 4.5 + 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.amber);
  doc.text('VIDEO CATEGORIES', MARGIN, y);
  y += 5;

  const vGap = 5;
  const vW = (CONTENT_W - vGap) / 2;
  for (let row = 0; row < Math.ceil(BIR_KITCHEN_PROPOSAL.videoMarketing.categories.length / 2); row++) {
    const i1 = BIR_KITCHEN_PROPOSAL.videoMarketing.categories[row * 2];
    const i2 = BIR_KITCHEN_PROPOSAL.videoMarketing.categories[row * 2 + 1];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const l1 = i1 ? doc.splitTextToSize(i1, vW - 15) : [];
    const l2 = i2 ? doc.splitTextToSize(i2, vW - 15) : [];
    const rowH = Math.max(l1.length, l2.length, 1) > 1 ? 11.8 : 9.8;

    [
      { item: i1, lines: l1, idx: row * 2, col: 0 },
      { item: i2, lines: l2, idx: row * 2 + 1, col: 1 },
    ].forEach(({ item, lines, idx, col }) => {
      if (!item) return;
      const x = MARGIN + col * (vW + vGap);
      setFill(doc, C.softBg);
      doc.roundedRect(x, y, vW, rowH, 1.8, 1.8, 'F');
      setDraw(doc, C.hairline);
      doc.roundedRect(x, y, vW, rowH, 1.8, 1.8);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      setText(doc, C.amber);
      doc.text(`0${idx + 1}`, x + 4, y + (lines.length > 1 ? 5.2 : 6.2));

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      setText(doc, C.ink);
      doc.text(lines, x + 11.5, y + (lines.length > 1 ? 4.8 : 6.2), { lineHeightFactor: 1.24 });
    });

    y += rowH + 2.2;
  }

  y += 3.5;

  // TikTok Editorial Callout
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  const ttLines = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.videoMarketing.tiktokNote, CONTENT_W - 13);
  const ttH = Math.max(22, 13.5 + ttLines.length * 4 + 4);
  setFill(doc, C.obsidian);
  doc.roundedRect(MARGIN, y, CONTENT_W, ttH, 2.5, 2.5, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, y, CONTENT_W, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.gold);
  doc.text('TIKTOK DISCOVERY APPROACH', MARGIN + 6.5, y + 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.white);
  doc.text(ttLines, MARGIN + 6.5, y + 14.8, { lineHeightFactor: 1.35 });

  y += ttH + 7.5;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8.5;

  drawSectionHeading(doc, '09.', 'Static & Carousel Content', y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, C.mutedDark);
  const stIntroLines = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.staticContent.intro, CONTENT_W);
  doc.text(stIntroLines, MARGIN, y, { lineHeightFactor: 1.38 });
  y += stIntroLines.length * 4.2 + 3.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.amber);
  doc.text('CONTENT TYPES', MARGIN, y);
  y += 5;

  for (let row = 0; row < Math.ceil(BIR_KITCHEN_PROPOSAL.staticContent.types.length / 2); row++) {
    const i1 = BIR_KITCHEN_PROPOSAL.staticContent.types[row * 2];
    const i2 = BIR_KITCHEN_PROPOSAL.staticContent.types[row * 2 + 1];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const l1 = i1 ? doc.splitTextToSize(i1, vW - 15) : [];
    const l2 = i2 ? doc.splitTextToSize(i2, vW - 15) : [];
    const rowH = Math.max(l1.length, l2.length, 1) > 1 ? 11.8 : 9.8;

    [
      { item: i1, lines: l1, idx: row * 2, col: 0 },
      { item: i2, lines: l2, idx: row * 2 + 1, col: 1 },
    ].forEach(({ item, lines, idx, col }) => {
      if (!item) return;
      const x = MARGIN + col * (vW + vGap);
      setFill(doc, C.white);
      doc.roundedRect(x, y, vW, rowH, 1.8, 1.8, 'F');
      setDraw(doc, C.hairline);
      doc.roundedRect(x, y, vW, rowH, 1.8, 1.8);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      setText(doc, C.amber);
      doc.text(`0${idx + 1}`, x + 4, y + (lines.length > 1 ? 5.2 : 6.2));

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      setText(doc, C.ink);
      doc.text(lines, x + 11.5, y + (lines.length > 1 ? 4.8 : 6.2), { lineHeightFactor: 1.24 });
    });

    y += rowH + 2.2;
  }

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 6: 10. MONTHLY DELIVERABLES · 11. PRE-OPENING & GRAND OPENING
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'BIR Kitchen Pokhara Proposal',
    'Monthly Deliverables & 4-Phase Launch Plan',
    'Sections 10 – 11',
  );

  y = 36;
  drawSectionHeading(doc, '10.', 'Monthly Content Deliverables', y);
  y += 6;

  // Deliverables Table
  setFill(doc, C.obsidian);
  doc.rect(MARGIN, y, CONTENT_W, 8.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.gold);
  doc.text('DELIVERABLES', MARGIN + 5, y + 5.8);
  doc.text('MONTHLY QUANTITY', PAGE_W - MARGIN - 5, y + 5.8, { align: 'right' });
  y += 8.8;

  BIR_KITCHEN_PROPOSAL.monthlyDeliverables.rows.forEach((row, idx) => {
    const rowH = 8.4;
    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    setText(doc, C.ink);
    doc.text(row.deliverable, MARGIN + 5, y + 5.6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    setText(doc, C.amber);
    doc.text(row.quantity, PAGE_W - MARGIN - 5, y + 5.6, { align: 'right' });
    y += rowH;
  });

  // Total row
  setFill(doc, C.obsidian);
  doc.rect(MARGIN, y, CONTENT_W, 9.6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.white);
  doc.text(BIR_KITCHEN_PROPOSAL.monthlyDeliverables.totalHeadline.toUpperCase(), MARGIN + 5, y + 6.4);
  setText(doc, C.gold);
  doc.setFontSize(8);
  doc.text('6 VIDEOS + 10 STATIC & CAROUSEL', PAGE_W - MARGIN - 5, y + 6.4, { align: 'right' });
  y += 14.5;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.4);
  setText(doc, C.mutedDark);
  const adaptLines = doc.splitTextToSize(
    BIR_KITCHEN_PROPOSAL.monthlyDeliverables.videoAdaptationNote,
    CONTENT_W,
  );
  doc.text(adaptLines, MARGIN, y, { lineHeightFactor: 1.4 });
  y += adaptLines.length * 4.2 + 5;

  // Social Media Management Includes
  const mgmtColW = (CONTENT_W - 16) / 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  let mgmtRowsH = 0;
  const mgmtRows = Math.ceil(BIR_KITCHEN_PROPOSAL.monthlyDeliverables.managementIncludes.length / 2);
  const mgmtRowHeights: number[] = [];
  for (let row = 0; row < mgmtRows; row++) {
    const leftIt = BIR_KITCHEN_PROPOSAL.monthlyDeliverables.managementIncludes[row * 2];
    const rightIt = BIR_KITCHEN_PROPOSAL.monthlyDeliverables.managementIncludes[row * 2 + 1];
    const lL = leftIt ? doc.splitTextToSize(`•  ${leftIt}`, mgmtColW) : [];
    const rL = rightIt ? doc.splitTextToSize(`•  ${rightIt}`, mgmtColW) : [];
    const h = Math.max(lL.length, rL.length, 1) * 3.8 + 2.4;
    mgmtRowHeights.push(h);
    mgmtRowsH += h;
  }
  const mgmtBoxH = Math.max(30, 14 + mgmtRowsH + 3);

  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, y, CONTENT_W, mgmtBoxH, 2.2, 2.2, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, y, CONTENT_W, mgmtBoxH, 2.2, 2.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.amber);
  doc.text('SOCIAL MEDIA MANAGEMENT INCLUDES', MARGIN + 5.5, y + 7.5);

  let mgmtY = y + 14;
  for (let row = 0; row < mgmtRows; row++) {
    const leftIt = BIR_KITCHEN_PROPOSAL.monthlyDeliverables.managementIncludes[row * 2];
    const rightIt = BIR_KITCHEN_PROPOSAL.monthlyDeliverables.managementIncludes[row * 2 + 1];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.ink);
    if (leftIt) {
      doc.text(doc.splitTextToSize(`•  ${leftIt}`, mgmtColW), MARGIN + 5.5, mgmtY, {
        lineHeightFactor: 1.28,
      });
    }
    if (rightIt) {
      doc.text(
        doc.splitTextToSize(`•  ${rightIt}`, mgmtColW),
        MARGIN + 5.5 + mgmtColW + 5,
        mgmtY,
        { lineHeightFactor: 1.28 },
      );
    }
    mgmtY += mgmtRowHeights[row];
  }

  y += mgmtBoxH + 5.5;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 7;

  drawSectionHeading(doc, '11.', 'Pre-Opening & Grand Opening Marketing', y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.mutedDark);
  const lpIntro = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.launchPhases.intro, CONTENT_W);
  doc.text(lpIntro, MARGIN, y, { lineHeightFactor: 1.32 });
  y += lpIntro.length * 4 + 2.5;

  const phGap = 5;
  const phW = (CONTENT_W - phGap) / 2;
  const measurePhase = (phase: (typeof BIR_KITCHEN_PROPOSAL.launchPhases.phases)[number]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    let h = 19;
    phase.items.forEach((item) => {
      const lines = doc.splitTextToSize(`•  ${item}`, phW - 11);
      h += lines.length * 3.5 + 1.4;
    });
    return Math.max(36, h + 2.5);
  };

  for (let row = 0; row < Math.ceil(BIR_KITCHEN_PROPOSAL.launchPhases.phases.length / 2); row++) {
    const p1 = BIR_KITCHEN_PROPOSAL.launchPhases.phases[row * 2];
    const p2 = BIR_KITCHEN_PROPOSAL.launchPhases.phases[row * 2 + 1];
    const rowH = Math.max(p1 ? measurePhase(p1) : 36, p2 ? measurePhase(p2) : 36);

    [p1, p2].forEach((phase, col) => {
      if (!phase) return;
      const idx = row * 2 + col;
      const x = MARGIN + col * (phW + phGap);
      const cy = y;

      setFill(doc, idx === 2 ? C.obsidian : C.softBg);
      doc.roundedRect(x, cy, phW, rowH, 2.5, 2.5, 'F');
      setDraw(doc, idx === 2 ? C.gold : C.hairline);
      doc.roundedRect(x, cy, phW, rowH, 2.5, 2.5);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      setText(doc, idx === 2 ? C.gold : C.amber);
      doc.text(phase.phase.toUpperCase(), x + 5.5, cy + 7);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.6);
      setText(doc, idx === 2 ? C.white : C.ink);
      doc.text(phase.title, x + 5.5, cy + 13);

      let py = cy + 19.2;
      phase.items.forEach((item) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.8);
        setText(doc, idx === 2 ? C.mutedLight : C.mutedDark);
        const lines = doc.splitTextToSize(`•  ${item}`, phW - 11);
        doc.text(lines, x + 5.5, py, { lineHeightFactor: 1.26 });
        py += lines.length * 3.5 + 1.4;
      });
    });

    y += rowH + 3.5;
  }

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 7: 12. REPORTING & PERFORMANCE · 13. EXPECTED OUTCOMES
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'BIR Kitchen Pokhara Proposal',
    'Performance Reporting & Expected Outcomes',
    'Sections 12 – 13',
  );

  y = 36;
  drawSectionHeading(doc, '12.', 'Reporting & Performance', y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  doc.text(BIR_KITCHEN_PROPOSAL.reporting.intro, MARGIN, y);
  y += 6;

  const repGap = 6;
  const repW = (CONTENT_W - repGap) / 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  let calcSmy = 19.5;
  const smWrapped = BIR_KITCHEN_PROPOSAL.reporting.socialMedia.map((item) => {
    const lines = doc.splitTextToSize(item, repW - 18.5);
    const posY = calcSmy;
    calcSmy += lines.length * 4 + 4.4;
    return { lines, posY };
  });
  let calcGry = 19.5;
  const grWrapped = BIR_KITCHEN_PROPOSAL.reporting.googleSeo.map((item) => {
    const lines = doc.splitTextToSize(item, repW - 18.5);
    const posY = calcGry;
    calcGry += lines.length * 4 + 3.8;
    return { lines, posY };
  });
  const repH = Math.max(62, Math.max(calcSmy, calcGry) + 4);

  // Social Media Reporting
  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, y, repW, repH, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, y, repW, repH, 2.5, 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.ink);
  doc.text('SOCIAL MEDIA METRICS', MARGIN + 6, y + 9.5);
  setDraw(doc, C.gold);
  doc.setLineWidth(0.5);
  doc.line(MARGIN + 6, y + 12.5, MARGIN + 34, y + 12.5);

  smWrapped.forEach(({ lines, posY }, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, MARGIN + 6, y + posY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.ink);
    doc.text(lines, MARGIN + 13.5, y + posY, { lineHeightFactor: 1.28 });
  });

  // Google & SEO Reporting
  const grX = MARGIN + repW + repGap;
  setFill(doc, C.white);
  doc.roundedRect(grX, y, repW, repH, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.28);
  doc.roundedRect(grX, y, repW, repH, 2.5, 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.ink);
  doc.text('GOOGLE & SEO METRICS', grX + 6, y + 9.5);
  setDraw(doc, C.gold);
  doc.setLineWidth(0.5);
  doc.line(grX + 6, y + 12.5, grX + 34, y + 12.5);

  grWrapped.forEach(({ lines, posY }, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, grX + 6, y + posY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.ink);
    doc.text(lines, grX + 13.5, y + posY, { lineHeightFactor: 1.28 });
  });

  y += repH + 9;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8.5;

  drawSectionHeading(doc, '13.', 'Expected Outcomes', y);
  y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, C.mutedDark);
  const eoIntro = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.expectedOutcomesIntro, CONTENT_W);
  doc.text(eoIntro, MARGIN, y, { lineHeightFactor: 1.35 });
  y += eoIntro.length * 4.2 + 3.5;

  BIR_KITCHEN_PROPOSAL.expectedOutcomes.forEach((outcome, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    const outLines = doc.splitTextToSize(outcome, CONTENT_W - 19);
    const outH = Math.max(11, outLines.length * 4 + 5.2);

    setFill(doc, idx % 2 === 0 ? C.softBg : C.white);
    doc.roundedRect(MARGIN, y, CONTENT_W, outH, 1.8, 1.8, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.roundedRect(MARGIN, y, CONTENT_W, outH, 1.8, 1.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, MARGIN + 5, y + 6.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    setText(doc, C.ink);
    doc.text(outLines, MARGIN + 14, y + 6.8, { lineHeightFactor: 1.28 });
    y += outH + 2.2;
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 8: 14. INVESTMENT & PRICING
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'BIR Kitchen Pokhara Proposal',
    'Investment & Commercial Pricing',
    'Section 14',
  );

  y = 36;
  drawSectionHeading(doc, '14.', 'Investment & Pricing', y);
  y += 8;

  // A. One-Time Setup Services
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.ink);
  doc.text(BIR_KITCHEN_PROPOSAL.investment.setupTitle.toUpperCase(), MARGIN, y);
  y += 4.5;

  setFill(doc, C.obsidian);
  doc.rect(MARGIN, y, CONTENT_W, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.gold);
  doc.text('SERVICE', MARGIN + 5, y + 5.7);
  doc.text('PRICING', PAGE_W - MARGIN - 5, y + 5.7, { align: 'right' });
  y += 8.5;

  BIR_KITCHEN_PROPOSAL.investment.setupRows.forEach((row, idx) => {
    const rowH = 8.8;
    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    setText(doc, C.ink);
    doc.text(row.service, MARGIN + 5, y + 5.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.amber);
    doc.text(row.pricing, PAGE_W - MARGIN - 5, y + 5.8, { align: 'right' });
    y += rowH;
  });

  y += 9;

  // B. Monthly Marketing Services
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.ink);
  doc.text(BIR_KITCHEN_PROPOSAL.investment.monthlyTitle.toUpperCase(), MARGIN, y);
  y += 4.5;

  setFill(doc, C.obsidian);
  doc.rect(MARGIN, y, CONTENT_W, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.gold);
  doc.text('SERVICE', MARGIN + 5, y + 5.7);
  doc.text('MONTHLY DELIVERABLES', PAGE_W - MARGIN - 5, y + 5.7, { align: 'right' });
  y += 8.5;

  BIR_KITCHEN_PROPOSAL.investment.monthlyRows.forEach((row, idx) => {
    const rowH = 8.4;
    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    setText(doc, C.ink);
    doc.text(row.service, MARGIN + 5, y + 5.6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.ink);
    doc.text(row.deliverables, PAGE_W - MARGIN - 5, y + 5.6, { align: 'right' });
    y += rowH;
  });

  y += 6;

  // Featured Retainer Investment Card
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  let notesRelY = 22;
  const noteLayouts = BIR_KITCHEN_PROPOSAL.investment.commercialNotes.map((note) => {
    const valLines = doc.splitTextToSize(note.value, CONTENT_W - 55);
    const posY = notesRelY;
    notesRelY += valLines.length * 3.8 + 1.8;
    return { note, valLines, posY };
  });
  const featCardH = Math.max(38, notesRelY + 3);

  setFill(doc, C.obsidian);
  doc.roundedRect(MARGIN, y, CONTENT_W, featCardH, 3, 3, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, y, CONTENT_W, 1.8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  setText(doc, C.gold);
  doc.text(BIR_KITCHEN_PROPOSAL.investment.socialMediaFeeLabel.toUpperCase(), MARGIN + 7, y + 10.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  setText(doc, C.white);
  doc.text(BIR_KITCHEN_PROPOSAL.investment.socialMediaFeeValue, PAGE_W - MARGIN - 7, y + 12, {
    align: 'right',
  });

  setDraw(doc, C.darkRule);
  doc.line(MARGIN + 7, y + 16.5, PAGE_W - MARGIN - 7, y + 16.5);

  noteLayouts.forEach(({ note, valLines, posY }) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    setText(doc, C.gold);
    doc.text(`${note.label}:`, MARGIN + 7, y + posY);

    doc.setFont('helvetica', 'normal');
    setText(doc, C.mutedLight);
    doc.text(valLines, MARGIN + 48, y + posY, { lineHeightFactor: 1.28 });
  });

  y += featCardH + 5.5;

  // Additional Expenses Card
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  const addExpIntro = doc.splitTextToSize(
    BIR_KITCHEN_PROPOSAL.investment.additionalExpensesIntro,
    CONTENT_W - 12,
  );
  let expRelY = 15 + addExpIntro.length * 3.8 + 2.5;
  const expLayouts = BIR_KITCHEN_PROPOSAL.investment.additionalExpenses.map((item) => {
    const lines = doc.splitTextToSize(`•  ${item}`, CONTENT_W - 12);
    const posY = expRelY;
    expRelY += lines.length * 3.9 + 1.5;
    return { lines, posY };
  });
  const addExpH = Math.min(278 - y, Math.max(46, expRelY + 3));

  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, y, CONTENT_W, addExpH, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, y, CONTENT_W, addExpH, 2.5, 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.ink);
  doc.text(BIR_KITCHEN_PROPOSAL.investment.additionalExpensesTitle.toUpperCase(), MARGIN + 6, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.mutedDark);
  doc.text(addExpIntro, MARGIN + 6, y + 15, { lineHeightFactor: 1.3 });

  expLayouts.forEach(({ lines, posY }) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.ink);
    doc.text(lines, MARGIN + 6, y + posY, { lineHeightFactor: 1.28 });
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 9: 15. NEXT STEPS & EXECUTIVE CLOSING SIGNATURE
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'BIR Kitchen Pokhara Proposal',
    'Implementation Next Steps & Sign-Off',
    'Section 15',
  );

  y = 36;
  drawSectionHeading(doc, '15.', 'Next Steps', y);
  y += 6.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, C.mutedDark);
  const nsIntroLines = doc.splitTextToSize(BIR_KITCHEN_PROPOSAL.nextStepsIntro, CONTENT_W);
  doc.text(nsIntroLines, MARGIN, y, { lineHeightFactor: 1.35 });
  y += nsIntroLines.length * 4.2 + 3;

  BIR_KITCHEN_PROPOSAL.nextSteps.forEach((step, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    const stepL = doc.splitTextToSize(step, CONTENT_W - 20);
    const stepH = Math.max(11.6, stepL.length * 4 + 5.4);

    setFill(doc, C.softBg);
    doc.roundedRect(MARGIN, y, CONTENT_W, stepH, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.roundedRect(MARGIN, y, CONTENT_W, stepH, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, MARGIN + 5, y + 7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    setText(doc, C.ink);
    doc.text(stepL, MARGIN + 14.5, y + 7, { lineHeightFactor: 1.28 });
    y += stepH + 2.4;
  });

  // Executive Closing Signature & Acceptance Block
  const sigY = y + 5;
  const sigH = Math.min(102, 279 - sigY);
  setFill(doc, C.obsidian);
  doc.roundedRect(MARGIN, sigY, CONTENT_W, sigH, 3.5, 3.5, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, sigY, CONTENT_W, 2.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  setText(doc, C.gold);
  doc.text(BIR_KITCHEN_PROPOSAL.signature.agency, MARGIN + 9, sigY + 13);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.white);
  doc.text(BIR_KITCHEN_PROPOSAL.signature.motto, PAGE_W - MARGIN - 9, sigY + 13, {
    align: 'right',
  });

  setDraw(doc, C.darkRule);
  doc.line(MARGIN + 9, sigY + 18.5, PAGE_W - MARGIN - 9, sigY + 18.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  setText(doc, C.white);
  const closeLines = doc.splitTextToSize(
    BIR_KITCHEN_PROPOSAL.signature.closingNote,
    CONTENT_W - 18,
  );
  let blockCursor = sigY + 25.5;
  doc.text(closeLines, MARGIN + 9, blockCursor, { lineHeightFactor: 1.4 });
  blockCursor += closeLines.length * 4.1 + 3.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.gold);
  const contactRowLines = doc.splitTextToSize(
    `Website: ${BIR_KITCHEN_PROPOSAL.signature.website}   ·   WhatsApp: ${SITE_CONFIG.whatsappDisplay}   ·   Email: ${SITE_CONFIG.email}`,
    CONTENT_W - 18,
  );
  doc.text(contactRowLines, MARGIN + 9, blockCursor, { lineHeightFactor: 1.3 });
  blockCursor += contactRowLines.length * 3.8 + 2.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  setText(doc, C.mutedLight);
  doc.text(
    'Pokhara Office: Damside, Pokhara   ·   Kathmandu Office: Uttardhoka, Lazimpat',
    MARGIN + 9,
    blockCursor,
  );
  blockCursor += 5.5;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.4);
  const discLines = doc.splitTextToSize(
    BIR_KITCHEN_PROPOSAL.signature.billingDisclaimer,
    CONTENT_W - 18,
  );
  doc.text(discLines, MARGIN + 9, blockCursor, { lineHeightFactor: 1.32 });
  blockCursor += discLines.length * 3.5 + 3.5;

  // Dual Signature Lines
  const sigLineY = Math.min(Math.max(blockCursor + 5, sigY + sigH - 13), sigY + sigH - 11);
  setDraw(doc, [105, 96, 82]);
  doc.line(MARGIN + 9, sigLineY, MARGIN + 78, sigLineY);
  doc.line(MARGIN + 94, sigLineY, PAGE_W - MARGIN - 9, sigLineY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.9);
  setText(doc, C.mutedLight);
  doc.text('FOR FUNMEDIA (AUTHORIZED SIGNATORY)', MARGIN + 9, sigLineY + 5);
  const birSigL = doc.splitTextToSize('FOR BIR KITCHEN POKHARA (AUTHORIZED SIGNATORY)', 75);
  doc.text(birSigL[0], MARGIN + 94, sigLineY + 5);

  drawFooter(doc, currentPage, totalPages, false);

  doc.save('Funmedia-BIR-Kitchen-Pokhara-Proposal.pdf');
}
