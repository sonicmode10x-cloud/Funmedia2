import { jsPDF } from 'jspdf';
import { GALLERY_IMAGES } from '../data/gallery';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { PROCESS_STEPS, SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';
import { ZUPEE_INFLUENCER_PROPOSAL } from '../data/zupeeInfluencerProposal';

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
  orange: [255, 79, 23] as Rgb,
  white: [255, 255, 255] as Rgb,
  mutedLight: [196, 194, 212] as Rgb,
  ink: [17, 13, 36] as Rgb,
  mutedDark: [82, 79, 98] as Rgb,
  hairline: [226, 224, 236] as Rgb,
  darkRule: [54, 46, 92] as Rgb,
  softBg: [247, 246, 251] as Rgb,
};

export const ZUPEE_INFLUENCER_PROPOSAL_TOTAL_PAGES =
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
    `ZUPEE NEPAL × FUNMEDIA  ·  ${ZUPEE_INFLUENCER_PROPOSAL.signature.websiteDisplay}`,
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

export async function downloadZupeeInfluencerProposalPdf(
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
  // PAGE 1: FULL-BLEED EXECUTIVE COVER — ZUPEE NEPAL INFLUENCER CAMPAIGN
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
    doc.text('FUNMEDIA', MARGIN, 26);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  setText(doc, C.mutedLight);
  doc.text(`REF: ${ZUPEE_INFLUENCER_PROPOSAL.referenceId}`, PAGE_W - MARGIN, 21, {
    align: 'right',
  });
  doc.text('INFLUENCER CAMPAIGN PROPOSAL + AGENCY BROCHURE', PAGE_W - MARGIN, 26.5, {
    align: 'right',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.gold);
  doc.text('SPORTS, FITNESS & LIFESTYLE CREATOR CAMPAIGN  ·  NEPAL', MARGIN, 52);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  setText(doc, C.white);
  doc.text('ZUPEE NEPAL', MARGIN, 69);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  setText(doc, C.gold);
  doc.text('INFLUENCER MARKETING &', MARGIN, 82);
  doc.text('DIGITAL CAMPAIGN PROPOSAL', MARGIN, 93);

  // Metadata Panel
  const metaY = 105;
  setFill(doc, C.indigoSurface);
  doc.roundedRect(MARGIN, metaY, CONTENT_W, 58, 3.5, 3.5, 'F');
  setDraw(doc, C.darkRule);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, metaY, CONTENT_W, 58, 3.5, 3.5);
  setFill(doc, C.gold);
  doc.rect(MARGIN, metaY, CONTENT_W, 1.8, 'F');

  const metaItems = [
    ['CLIENT', `${ZUPEE_INFLUENCER_PROPOSAL.clientCompany} (${ZUPEE_INFLUENCER_PROPOSAL.clientRegistrationNo})`],
    ['APPROVED BRAND', ZUPEE_INFLUENCER_PROPOSAL.brandName],
    ['SERVICE PROVIDER', `${ZUPEE_INFLUENCER_PROPOSAL.preparedBy} (${ZUPEE_INFLUENCER_PROPOSAL.agencyRepresentative})`],
    ['PLATFORMS', ZUPEE_INFLUENCER_PROPOSAL.platforms],
    ['ENGAGEMENT TERM', ZUPEE_INFLUENCER_PROPOSAL.campaignCommitment],
    ['TOTAL CAMPAIGN INVESTMENT', ZUPEE_INFLUENCER_PROPOSAL.totalInvestmentAmount],
  ];

  metaItems.forEach(([label, val], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + 8 + col * 86;
    const y = metaY + 13 + row * 15.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    setText(doc, C.gold);
    doc.text(label, x, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setText(doc, C.white);
    const valLines = doc.splitTextToSize(val, 80);
    doc.text(valLines[0], x, y + 5.2);
  });

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  setText(doc, C.mutedLight);
  const subLines = doc.splitTextToSize(ZUPEE_INFLUENCER_PROPOSAL.subtitle, CONTENT_W);
  doc.text(subLines, MARGIN, 178, { lineHeightFactor: 1.5 });

  // 4 Key Metrics Strip
  const kpiY = 207;
  const kpiGap = 4;
  const kpiW = (CONTENT_W - kpiGap * 3) / 4;
  const coverKpis = [
    { top: ZUPEE_INFLUENCER_PROPOSAL.totalInvestmentAmount, body: 'Total Campaign Budget' },
    { top: '30 CREATORS', body: 'Nano to Mid-Tier Roster' },
    { top: '90 PLACEMENTS', body: 'IG · FB · TikTok Videos' },
    { top: '450,000', body: 'Gross Impressions Target' },
  ];

  coverKpis.forEach((item, idx) => {
    const x = MARGIN + idx * (kpiW + kpiGap);
    setFill(doc, C.indigoSurface);
    doc.roundedRect(x, kpiY, kpiW, 25, 2.5, 2.5, 'F');
    setDraw(doc, C.darkRule);
    doc.roundedRect(x, kpiY, kpiW, 25, 2.5, 2.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    setText(doc, C.gold);
    doc.text(item.top, x + 4.5, kpiY + 9.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, C.white);
    const bLines = doc.splitTextToSize(item.body, kpiW - 9);
    doc.text(bLines, x + 4.5, kpiY + 16, { lineHeightFactor: 1.3 });
  });

  // Cover Offices
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.gold);
  doc.text('OFFICES IN KATHMANDU & POKHARA', MARGIN, 251);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.white);
  doc.text(
    'Kathmandu: Uttardhoka, Lazimpat   ·   Pokhara: Damside, Pokhara',
    MARGIN,
    257.5,
  );
  setText(doc, C.mutedLight);
  doc.text(
    `WhatsApp: ${SITE_CONFIG.whatsappDisplay}   ·   Email: ${SITE_CONFIG.email}   ·   Web: ${ZUPEE_INFLUENCER_PROPOSAL.signature.website}`,
    MARGIN,
    263.5,
  );

  drawFooter(doc, currentPage, totalPages, true);

  // =========================================================================
  // PAGE 2: 01. EXECUTIVE OVERVIEW · 02. OBJECTIVES & PLANNING TARGETS
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nepal Influencer Campaign Proposal',
    'Executive Overview, Objectives & Planning Targets',
    'Sections 01 – 02',
  );

  let y = 35;
  drawSectionHeading(doc, '01.', 'Executive Overview', y);
  y += 6.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.1);
  setText(doc, C.mutedDark);
  ZUPEE_INFLUENCER_PROPOSAL.overview.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, y, { lineHeightFactor: 1.44 });
    y += lines.length * 4.35 + 3.2;
  });

  y += 2;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8.5;

  drawSectionHeading(doc, '02.', 'Campaign Objectives & Planning Targets', y);
  y += 6.5;

  // 4 Planning Target KPI Cards
  const tGap = 4;
  const tW = (CONTENT_W - tGap * 3) / 4;
  ZUPEE_INFLUENCER_PROPOSAL.planningTargets.forEach((kpi, idx) => {
    const x = MARGIN + idx * (tW + tGap);
    const isHighlight = idx === 2 || idx === 3;

    setFill(doc, isHighlight ? C.indigoDark : C.softBg);
    doc.roundedRect(x, y, tW, 24, 2.2, 2.2, 'F');
    setDraw(doc, isHighlight ? C.gold : C.hairline);
    doc.setLineWidth(0.3);
    doc.roundedRect(x, y, tW, 24, 2.2, 2.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    setText(doc, isHighlight ? C.gold : C.indigoAccent);
    doc.text(kpi.target, x + 4, y + 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setText(doc, isHighlight ? C.white : C.ink);
    const indLines = doc.splitTextToSize(kpi.indicator, tW - 8);
    doc.text(indLines, x + 4, y + 16.2, { lineHeightFactor: 1.25 });
  });

  y += 28;

  // Planning Disclaimer Note
  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, y, CONTENT_W, 13.5, 2, 2, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, y, CONTENT_W, 13.5, 2, 2);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  setText(doc, C.mutedDark);
  const discLines = doc.splitTextToSize(ZUPEE_INFLUENCER_PROPOSAL.targetsDisclaimer, CONTENT_W - 10);
  doc.text(discLines, MARGIN + 5, y + 5.5, { lineHeightFactor: 1.35 });

  y += 20;

  // 5 Objectives List
  const objGap = 4.5;
  const objW = (CONTENT_W - objGap) / 2;
  const objH = 15.5;
  ZUPEE_INFLUENCER_PROPOSAL.objectives.forEach((obj, idx) => {
    const isLastFull = idx === ZUPEE_INFLUENCER_PROPOSAL.objectives.length - 1;
    const col = isLastFull ? 0 : idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (objW + objGap);
    const w = isLastFull ? CONTENT_W : objW;
    const cy = y + row * (objH + 3.2);

    setFill(doc, C.softBg);
    doc.roundedRect(x, cy, w, objH, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(x, cy, w, objH, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.indigoAccent);
    doc.text(`0${idx + 1}`, x + 4.5, cy + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.ink);
    const lines = doc.splitTextToSize(obj, w - 15.5);
    doc.text(lines, x + 12, cy + 6.5, { lineHeightFactor: 1.32 });
  });

  y += 3 * (objH + 3.2) + 8;

  // Engagement & Client Context Strip
  setFill(doc, C.indigoDark);
  doc.roundedRect(MARGIN, y, CONTENT_W, 28, 2.5, 2.5, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, y, CONTENT_W, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.gold);
  doc.text('CLIENT & ENGAGEMENT CONTEXT', MARGIN + 6, y + 8.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, C.white);
  doc.text(
    `${ZUPEE_INFLUENCER_PROPOSAL.clientCompany}  ·  Reg: ${ZUPEE_INFLUENCER_PROPOSAL.clientRegistrationNo}`,
    MARGIN + 6,
    y + 15,
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  setText(doc, C.mutedLight);
  const contactStr = `Contacts: ${ZUPEE_INFLUENCER_PROPOSAL.clientContacts[0].name} (Event Director) & ${ZUPEE_INFLUENCER_PROPOSAL.clientContacts[1].name} (Marketing Director)  ·  ${ZUPEE_INFLUENCER_PROPOSAL.campaignCommitment}`;
  const contactLines = doc.splitTextToSize(contactStr, CONTENT_W - 12);
  doc.text(contactLines, MARGIN + 6, y + 21, { lineHeightFactor: 1.28 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 3: 03. SCOPE OF SERVICES · 04. PLATFORM DELIVERABLES MATRIX
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nepal Influencer Campaign Proposal',
    'Scope of Services & Platform Deliverables Matrix',
    'Sections 03 – 04',
  );

  y = 35;
  drawSectionHeading(doc, '03.', 'Scope of Services', y);
  y += 6.5;

  const pGap = 5;
  const pW = (CONTENT_W - pGap) / 2;
  const pH = 65;

  ZUPEE_INFLUENCER_PROPOSAL.scopePillars.forEach((pillar, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (pW + pGap);
    const cy = y + row * (pH + 5);

    setFill(doc, C.softBg);
    doc.roundedRect(x, cy, pW, pH, 2.5, 2.5, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.28);
    doc.roundedRect(x, cy, pW, pH, 2.5, 2.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    setText(doc, C.indigoAccent);
    doc.text(`PILLAR ${pillar.code}`, x + 5, cy + 7.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    setText(doc, C.ink);
    doc.text(pillar.title, x + 5, cy + 13.5);

    let py = cy + 20.5;
    pillar.items.forEach((item) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.9);
      setText(doc, C.mutedDark);
      const lines = doc.splitTextToSize(`•  ${item}`, pW - 10);
      doc.text(lines, x + 5, py, { lineHeightFactor: 1.3 });
      py += lines.length * 3.6 + 2;
    });
  });

  y += 2 * (pH + 5) + 4;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 8.5;

  drawSectionHeading(doc, '04.', 'Platform Deliverables Matrix', y);
  y += 6.5;

  // Platform Table Header
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.gold);
  doc.text('PLATFORM', MARGIN + 4.5, y + 5.7);
  doc.text('DISTRIBUTION FOCUS', MARGIN + 50, y + 5.7);
  doc.text('DELIVERABLES', PAGE_W - MARGIN - 4.5, y + 5.7, { align: 'right' });
  y += 8.5;

  ZUPEE_INFLUENCER_PROPOSAL.platformDeliverables.forEach((row, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const notesLines = doc.splitTextToSize(row.notes, 102);
    const rowH = Math.max(10, notesLines.length * 3.8 + 4.8);

    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.ink);
    doc.text(row.platform, MARGIN + 4.5, y + 6.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, C.mutedDark);
    doc.text(notesLines, MARGIN + 50, y + 6.2, { lineHeightFactor: 1.28 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    setText(doc, C.indigoAccent);
    doc.text(row.deliverables, PAGE_W - MARGIN - 4.5, y + 6.2, { align: 'right' });
    y += rowH;
  });

  // Total Placements Row
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 10.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.white);
  doc.text('TOTAL PLATFORM PLACEMENTS (30 ORIGINAL VIDEOS × 3 PLATFORMS)', MARGIN + 4.5, y + 7);
  setText(doc, C.gold);
  doc.setFontSize(10.5);
  doc.text('90', PAGE_W - MARGIN - 4.5, y + 7, { align: 'right' });
  y += 14.5;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  setText(doc, C.mutedDark);
  const pNoteL = doc.splitTextToSize(ZUPEE_INFLUENCER_PROPOSAL.platformNote, CONTENT_W);
  doc.text(pNoteL, MARGIN, y, { lineHeightFactor: 1.32 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 4: 05. INFLUENCER TIER STRUCTURE & COMPENSATION ALLOCATION
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nepal Influencer Campaign Proposal',
    'Influencer Tier Structure & Compensation Allocation',
    'Section 05',
  );

  y = 36;
  drawSectionHeading(doc, '05.', 'Influencer Tier Structure & Compensation', y);
  y += 7;

  // Tier Table Header
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.gold);
  doc.text('CATEGORY', MARGIN + 4.5, y + 6);
  doc.text('FOLLOWER RANGE', MARGIN + 42, y + 6);
  doc.text('QTY', MARGIN + 92, y + 6, { align: 'right' });
  doc.text('FEE / CREATOR', MARGIN + 132, y + 6, { align: 'right' });
  doc.text('TOTAL', PAGE_W - MARGIN - 4.5, y + 6, { align: 'right' });
  y += 9;

  ZUPEE_INFLUENCER_PROPOSAL.influencerTiers.forEach((tier, idx) => {
    const rowH = 11;
    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    setText(doc, C.ink);
    doc.text(tier.category, MARGIN + 4.5, y + 7.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    setText(doc, C.mutedDark);
    doc.text(tier.followerRange, MARGIN + 42, y + 7.2);

    doc.setFont('helvetica', 'bold');
    setText(doc, C.ink);
    doc.text(String(tier.quantity), MARGIN + 92, y + 7.2, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    setText(doc, C.mutedDark);
    doc.text(tier.feePerInfluencer, MARGIN + 132, y + 7.2, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    setText(doc, C.indigoAccent);
    doc.text(tier.total, PAGE_W - MARGIN - 4.5, y + 7.2, { align: 'right' });
    y += rowH;
  });

  // Total Row
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 11.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.white);
  doc.text('TOTAL CREATOR ALLOCATION', MARGIN + 4.5, y + 7.6);
  doc.text(String(ZUPEE_INFLUENCER_PROPOSAL.influencerTotals.quantity), MARGIN + 92, y + 7.6, {
    align: 'right',
  });
  setText(doc, C.gold);
  doc.setFontSize(10.5);
  doc.text(ZUPEE_INFLUENCER_PROPOSAL.influencerTotals.amount, PAGE_W - MARGIN - 4.5, y + 7.6, {
    align: 'right',
  });
  y += 19;

  // Visual Share Breakdown Box
  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, y, CONTENT_W, 56, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, y, CONTENT_W, 56, 2.5, 2.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  setText(doc, C.indigoAccent);
  doc.text('CREATOR BUDGET DISTRIBUTION BY TIER (NPR 280,000 POOL)', MARGIN + 6, y + 9);

  let barY = y + 17;
  ZUPEE_INFLUENCER_PROPOSAL.influencerTiers.forEach((tier) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.ink);
    doc.text(`${tier.category} (${tier.quantity} creators)`, MARGIN + 6, barY + 3.5);

    const trackX = MARGIN + 54;
    const trackW = 86;
    setFill(doc, [226, 224, 238]);
    doc.roundedRect(trackX, barY, trackW, 4.5, 1.5, 1.5, 'F');

    setFill(doc, C.indigoAccent);
    doc.roundedRect(trackX, barY, (trackW * tier.sharePercent) / 40, 4.5, 1.5, 1.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    setText(doc, C.mutedDark);
    doc.text(
      `${tier.sharePercent.toFixed(1)}% · ${tier.total}`,
      PAGE_W - MARGIN - 6,
      barY + 3.5,
      { align: 'right' },
    );
    barY += 9.5;
  });

  y += 66;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.ink);
  doc.text('CREATOR SELECTION & BUDGET GOVERNANCE TERMS', MARGIN, y);
  y += 6;

  ZUPEE_INFLUENCER_PROPOSAL.influencerTerms.forEach((term, idx) => {
    setFill(doc, C.softBg);
    doc.roundedRect(MARGIN, y, CONTENT_W, 13.5, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(MARGIN, y, CONTENT_W, 13.5, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.indigoAccent);
    doc.text(`0${idx + 1}`, MARGIN + 4.5, y + 7.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    setText(doc, C.ink);
    const tLines = doc.splitTextToSize(term, CONTENT_W - 18);
    doc.text(tLines, MARGIN + 12.5, tLines.length > 1 ? y + 5.5 : y + 7.8, {
      lineHeightFactor: 1.32,
    });
    y += 16.5;
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 5: 06. COMMERCIAL INVESTMENT & PAYMENT SCHEDULE
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nepal Influencer Campaign Proposal',
    'Commercial Investment & Milestone Payment Schedule',
    'Section 06',
  );

  y = 35;
  drawSectionHeading(doc, '06.', 'Commercial Investment & Payment Schedule', y);
  y += 7.5;

  // Sub-section A: Commercial Structure
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, C.indigoAccent);
  doc.text('A. CAMPAIGN COMMERCIAL STRUCTURE', MARGIN, y);
  y += 4.5;

  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.gold);
  doc.text('DESCRIPTION', MARGIN + 5, y + 5.7);
  doc.text('AMOUNT (NPR)', PAGE_W - MARGIN - 5, y + 5.7, { align: 'right' });
  y += 8.5;

  ZUPEE_INFLUENCER_PROPOSAL.commercialRows.forEach((row, idx) => {
    const rowH = row.isTotal ? 11.5 : 10;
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
    doc.setFontSize(row.isTotal ? 9.6 : 9);
    setText(doc, row.isTotal ? C.white : C.ink);
    doc.text(
      row.isTotal ? row.description.toUpperCase() : row.description,
      MARGIN + 5,
      y + (row.isTotal ? 7.5 : 6.7),
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(row.isTotal ? 11 : 9.4);
    setText(doc, row.isTotal ? C.gold : C.indigoAccent);
    doc.text(row.amount, PAGE_W - MARGIN - 5, y + (row.isTotal ? 7.5 : 6.7), { align: 'right' });
    y += rowH;
  });

  y += 12;

  // Sub-section B: Three-Instalment Payment Schedule
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, C.indigoAccent);
  doc.text('B. THREE-INSTALMENT PAYMENT SCHEDULE (40% / 30% / 30%)', MARGIN, y);
  y += 4.5;

  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  setText(doc, C.gold);
  doc.text('INSTALMENT', MARGIN + 4.5, y + 5.7);
  doc.text('PAYMENT MILESTONE', MARGIN + 38, y + 5.7);
  doc.text('SHARE', MARGIN + 138, y + 5.7, { align: 'right' });
  doc.text('AMOUNT', PAGE_W - MARGIN - 4.5, y + 5.7, { align: 'right' });
  y += 8.5;

  ZUPEE_INFLUENCER_PROPOSAL.paymentSchedule.forEach((ms, idx) => {
    const rowH = 14.5;
    if (idx % 2 === 1) {
      setFill(doc, C.softBg);
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    setText(doc, C.ink);
    const instL = doc.splitTextToSize(ms.instalment, 30);
    doc.text(instL, MARGIN + 4.5, instL.length > 1 ? y + 5.6 : y + 7.5, {
      lineHeightFactor: 1.25,
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.mutedDark);
    const mLines = doc.splitTextToSize(ms.milestone, 88).slice(0, 2);
    doc.text(mLines, MARGIN + 38, mLines.length > 1 ? y + 5.6 : y + 7.5, {
      lineHeightFactor: 1.32,
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setText(doc, C.indigoAccent);
    doc.text(ms.percentage, MARGIN + 138, y + 7.5, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.9);
    setText(doc, C.ink);
    doc.text(ms.amount, PAGE_W - MARGIN - 4.5, y + 7.5, { align: 'right' });
    y += rowH;
  });

  // Payment Total Row
  setFill(doc, C.indigoDark);
  doc.rect(MARGIN, y, CONTENT_W, 10.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.white);
  doc.text('TOTAL CAMPAIGN INVESTMENT', MARGIN + 4.5, y + 7);
  doc.text('100%', MARGIN + 138, y + 7, { align: 'right' });
  setText(doc, C.gold);
  doc.setFontSize(10.2);
  doc.text(ZUPEE_INFLUENCER_PROPOSAL.totalInvestmentAmount, PAGE_W - MARGIN - 4.5, y + 7, {
    align: 'right',
  });
  y += 18;

  // Sub-section C: Invoicing & Payment Conditions
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, C.indigoAccent);
  doc.text('C. INVOICING & COMMERCIAL CONDITIONS', MARGIN, y);
  y += 5.5;

  ZUPEE_INFLUENCER_PROPOSAL.paymentConditions.forEach((cond, idx) => {
    setFill(doc, C.softBg);
    doc.roundedRect(MARGIN, y, CONTENT_W, 11.5, 1.8, 1.8, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(MARGIN, y, CONTENT_W, 11.5, 1.8, 1.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setText(doc, C.indigoAccent);
    doc.text(`0${idx + 1}`, MARGIN + 4, y + 6.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.ink);
    const cLines = doc.splitTextToSize(cond, CONTENT_W - 16).slice(0, 2);
    doc.text(cLines, MARGIN + 11.5, cLines.length > 1 ? y + 4.8 : y + 7, {
      lineHeightFactor: 1.28,
    });
    y += 13.8;
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 6: 07. GOVERNANCE, IP & COMPLIANCE · 08. IMPLEMENTATION ROADMAP
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawPageBanner(
    doc,
    'Part I · Zupee Nepal Influencer Campaign Proposal',
    'Governance, Legal Compliance & Implementation Roadmap',
    'Sections 07 – 08',
  );

  y = 34.5;
  drawSectionHeading(doc, '07.', 'Approval Workflow, Usage Rights & Compliance', y);
  y += 5.5;

  const gGap = 4.5;
  const gW = (CONTENT_W - gGap) / 2;

  const measureGovCard = (card: (typeof ZUPEE_INFLUENCER_PROPOSAL.governance)[number]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    let h = 13.5;
    card.points.forEach((pt) => {
      const lines = doc.splitTextToSize(`•  ${pt}`, gW - 9);
      h += lines.length * 3.3 + 1.6;
    });
    return Math.max(48, h + 2.5);
  };

  for (let row = 0; row < 2; row++) {
    const leftCard = ZUPEE_INFLUENCER_PROPOSAL.governance[row * 2];
    const rightCard = ZUPEE_INFLUENCER_PROPOSAL.governance[row * 2 + 1];
    const rowH = Math.max(
      leftCard ? measureGovCard(leftCard) : 48,
      rightCard ? measureGovCard(rightCard) : 48,
    );

    [leftCard, rightCard].forEach((card, col) => {
      if (!card) return;
      const idx = row * 2 + col;
      const x = MARGIN + col * (gW + gGap);
      const cy = y;
      const isCompliance = idx === 2;

      setFill(doc, isCompliance ? C.indigoDark : C.softBg);
      doc.roundedRect(x, cy, gW, rowH, 2.2, 2.2, 'F');
      setDraw(doc, isCompliance ? C.gold : C.hairline);
      doc.roundedRect(x, cy, gW, rowH, 2.2, 2.2);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      setText(doc, isCompliance ? C.gold : C.indigoAccent);
      const gTitle = doc.splitTextToSize(card.title.toUpperCase(), gW - 9);
      doc.text(gTitle, x + 4.5, cy + 7.2);

      let gy = cy + 7.2 + gTitle.length * 3.8 + 2.4;
      card.points.forEach((pt) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.4);
        setText(doc, isCompliance ? C.mutedLight : C.mutedDark);
        const lines = doc.splitTextToSize(`•  ${pt}`, gW - 9);
        doc.text(lines, x + 4.5, gy, { lineHeightFactor: 1.25 });
        gy += lines.length * 3.3 + 1.6;
      });
    });

    y += rowH + 4;
  }

  y += 1.5;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 6.5;

  drawSectionHeading(doc, '08.', 'Implementation Roadmap & Next Steps', y);
  y += 5;

  ZUPEE_INFLUENCER_PROPOSAL.nextSteps.forEach((step, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    const sLines = doc.splitTextToSize(step, CONTENT_W - 24).slice(0, 2);
    const sH = sLines.length > 1 ? 11.8 : 10.6;

    setFill(doc, C.softBg);
    doc.roundedRect(MARGIN, y, CONTENT_W, sH, 1.8, 1.8, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(MARGIN, y, CONTENT_W, sH, 1.8, 1.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setText(doc, C.indigoAccent);
    doc.text(`STEP 0${idx + 1}`, MARGIN + 4, y + (sLines.length > 1 ? 6.8 : 6.6));

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    setText(doc, C.ink);
    doc.text(sLines, MARGIN + 20, sLines.length > 1 ? y + 4.8 : y + 6.6, {
      lineHeightFactor: 1.25,
    });
    y += sH + 2;
  });

  // Compact Transition Strip to Part II Brochure
  const stripY = Math.min(y + 1.5, 259.5);
  setFill(doc, C.indigoDark);
  doc.roundedRect(MARGIN, stripY, CONTENT_W, 18.5, 2.5, 2.5, 'F');
  setFill(doc, C.gold);
  doc.rect(MARGIN, stripY, CONTENT_W, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, C.gold);
  doc.text('PREPARED BY: FUNMEDIA (SAMIR GURUNG, DIRECTOR)', MARGIN + 5.5, stripY + 8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.white);
  doc.text('CLIENT: SKY DREAM EVENT (ZUPEE NEPAL)', PAGE_W - MARGIN - 5.5, stripY + 8, {
    align: 'right',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  setText(doc, C.mutedLight);
  const stripNote = doc.splitTextToSize(
    `WhatsApp: ${SITE_CONFIG.whatsappDisplay}  ·  Email: ${SITE_CONFIG.email}  ·  Full Funmedia Company Brochure Follows on Next Page`,
    CONTENT_W - 11,
  )[0];
  doc.text(stripNote, MARGIN + 5.5, stripY + 14.5);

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
    'Operating from Lazimpat (Kathmandu) and Damside (Pokhara), Funmedia is a full-service creative, influencer marketing, and digital growth agency uniting vetted creator partnerships, short-form video production, social media management, and brand activations across Nepal.',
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
      'Selected Works & Campaign Photography',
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
    ZUPEE_INFLUENCER_PROPOSAL.referenceId,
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
  doc.text(ZUPEE_INFLUENCER_PROPOSAL.signature.motto, MARGIN + 9, signY + 21);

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
    `Email: ${SITE_CONFIG.email}   ·   Web: ${ZUPEE_INFLUENCER_PROPOSAL.signature.website}`,
    MARGIN + 9,
    signY + 63,
  );

  // Signature lines
  setDraw(doc, [110, 102, 148]);
  doc.line(MARGIN + 9, signY + 78, MARGIN + 78, signY + 78);
  doc.line(MARGIN + 94, signY + 78, PAGE_W - MARGIN - 9, signY + 78);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.9);
  setText(doc, C.mutedLight);
  doc.text('FOR FUNMEDIA (SAMIR GURUNG, DIRECTOR)', MARGIN + 9, signY + 83);
  const clientSigLines = doc.splitTextToSize('FOR SKY DREAM EVENT (PEK MIN HAN, EVENT DIRECTOR)', 76);
  doc.text(clientSigLines[0], MARGIN + 94, signY + 83);

  drawFooter(doc, currentPage, totalPages, false);

  doc.save('Funmedia-Zupee-Influencer-Marketing-Proposal-and-Brochure.pdf');
}
