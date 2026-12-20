import { jsPDF } from 'jspdf';
import { ARCFOX_PROPOSAL } from '../data/arcfoxProposal';
import { GALLERY_IMAGES } from '../data/gallery';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { PROCESS_STEPS, SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;
const PHOTOS_PER_PAGE = 12;

type Rgb = readonly [number, number, number];

const C = {
  black: [9, 9, 9] as Rgb,
  surface: [20, 20, 23] as Rgb,
  orange: [255, 79, 23] as Rgb,
  white: [255, 255, 255] as Rgb,
  mutedLight: [188, 188, 196] as Rgb,
  ink: [16, 16, 18] as Rgb,
  mutedDark: [82, 82, 91] as Rgb,
  hairline: [228, 228, 231] as Rgb,
  darkRule: [45, 45, 50] as Rgb,
  softBg: [246, 246, 248] as Rgb,
};

export const ARCFOX_PROPOSAL_TOTAL_PAGES =
  11 + Math.ceil(GALLERY_IMAGES.length / PHOTOS_PER_PAGE);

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
    `FUNMEDIA × ${ARCFOX_PROPOSAL.clientName}  ·  ${ARCFOX_PROPOSAL.signatureWebsiteDisplay}`,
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

function drawLightPageBanner(
  doc: jsPDF,
  kicker: string,
  title: string,
  rightLabel?: string,
) {
  setFill(doc, C.white);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  setFill(doc, C.black);
  doc.rect(0, 0, PAGE_W, 24, 'F');

  setFill(doc, C.orange);
  doc.rect(0, 24, PAGE_W, 1.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.orange);
  doc.text(kicker.toUpperCase(), MARGIN, 10);

  if (rightLabel) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    setText(doc, C.mutedLight);
    doc.text(rightLabel, PAGE_W - MARGIN, 10, { align: 'right' });
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, C.white);
  doc.text(title.toUpperCase(), MARGIN, 18.5);
}

export async function downloadArcfoxProposalPdf(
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
  const totalPages = 11 + portfolioPageCount;
  let currentPage = 1;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // =========================================================================
  // PAGE 1: FULL-BLEED COVER — ARCFOX NEPAL PROPOSAL + FUNMEDIA BROCHURE
  // =========================================================================
  setFill(doc, C.black);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  setFill(doc, C.orange);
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
  doc.setFontSize(8.5);
  setText(doc, C.mutedLight);
  doc.text(`REF: ${ARCFOX_PROPOSAL.referenceId}`, PAGE_W - MARGIN, 21, { align: 'right' });
  doc.text('PROPOSAL + AGENCY BROCHURE', PAGE_W - MARGIN, 26.5, { align: 'right' });

  // Cover Headline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.orange);
  doc.text('AUTOMOTIVE & EV BRAND GROWTH PARTNERSHIP', MARGIN, 61);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(31);
  setText(doc, C.white);
  doc.text('DIGITAL MARKETING &', MARGIN, 76);
  doc.text('BRAND GROWTH', MARGIN, 90);
  setText(doc, C.orange);
  doc.text('PROPOSAL', MARGIN, 104);

  // Prepared For ARCFOX NEPAL Card
  setFill(doc, C.surface);
  setDraw(doc, C.orange);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN, 115, CONTENT_W, 43, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.orange);
  doc.text('PREPARED FOR', MARGIN + 8, 124);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  setText(doc, C.white);
  doc.text(ARCFOX_PROPOSAL.clientName, MARGIN + 8, 134);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedLight);
  doc.text(
    `Prepared by: ${ARCFOX_PROPOSAL.preparedBy}   ·   8 Posts + 8 Reels / Month + Owned Media Advantage`,
    MARGIN + 8,
    143,
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.orange);
  doc.text(ARCFOX_PROPOSAL.investment.retainerHeadline, MARGIN + 8, 152);

  // Featured Visual Strip (4 photos from Funmedia portfolio)
  const stripY = 167;
  const stripGap = 4;
  const stripSize = (CONTENT_W - stripGap * 3) / 4;
  const coverPhotoIndices = [0, 3, 8, 11];
  coverPhotoIndices.forEach((photoIdx, i) => {
    const px = MARGIN + i * (stripSize + stripGap);
    const imgUrl = photoDataUrls[photoIdx] ?? photoDataUrls[i];
    if (imgUrl) {
      doc.addImage(imgUrl, 'JPEG', px, stripY, stripSize, stripSize, undefined, 'FAST');
    } else {
      setFill(doc, C.surface);
      doc.rect(px, stripY, stripSize, stripSize, 'F');
    }
  });

  // Document Contents Map
  const tocY = 219;
  setDraw(doc, C.darkRule);
  doc.setLineWidth(0.35);
  doc.line(MARGIN, tocY, PAGE_W - MARGIN, tocY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.orange);
  doc.text('INCLUDED IN THIS DOCUMENT', MARGIN, tocY + 7);

  const tocEntries = [
    ['PART I', 'ARCFOX Nepal Digital Marketing & Brand Growth Proposal (Sections 1–13)'],
    ['PART II', 'Funmedia Company Brochure, 5-Step Process & 12 Core Capabilities'],
    ['PART III', `Visual Portfolio — All ${totalPhotos} Photos of Funmedia's Works`],
    ['PART IV', 'Featured Client Roster, Offices & Partnership Sign-Off'],
  ];

  tocEntries.forEach(([part, desc], idx) => {
    const rowY = tocY + 14.5 + idx * 8.5;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.orange);
    doc.text(part, MARGIN, rowY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    setText(doc, C.white);
    doc.text(desc, MARGIN + 20, rowY);
  });

  // Bottom Contact Line
  setFill(doc, C.surface);
  doc.roundedRect(MARGIN, 261, CONTENT_W, 18, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.white);
  doc.text(
    `WhatsApp: ${SITE_CONFIG.whatsappDisplay}   ·   ${SITE_CONFIG.email}   ·   ${ARCFOX_PROPOSAL.signatureWebsite}`,
    PAGE_W / 2,
    271.5,
    { align: 'center' },
  );

  drawFooter(doc, currentPage, totalPages, true);

  // =========================================================================
  // PAGE 2: 1. INTRODUCTION & 2. MARKETING OBJECTIVES
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Sections 1 & 2',
    'Introduction & Marketing Objectives',
    ARCFOX_PROPOSAL.clientName,
  );

  let p2y = 37;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.ink);
  doc.text('1. Introduction', MARGIN, p2y);
  p2y += 6.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setText(doc, C.mutedDark);
  ARCFOX_PROPOSAL.introduction.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, p2y, { lineHeightFactor: 1.48 });
    p2y += lines.length * 4.8 + 3.2;
  });

  p2y += 3;
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, p2y, PAGE_W - MARGIN, p2y);
  p2y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.ink);
  doc.text('2. Marketing Objectives', MARGIN, p2y);
  p2y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setText(doc, C.mutedDark);
  doc.text('Our primary objectives are to:', MARGIN, p2y);
  p2y += 7;

  ARCFOX_PROPOSAL.objectives.forEach((obj, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    const objLines = doc.splitTextToSize(obj, CONTENT_W - 20);
    const objH = Math.max(11.6, objLines.length * 4 + 5.2);

    setFill(doc, idx % 2 === 0 ? C.softBg : C.white);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.roundedRect(MARGIN, p2y, CONTENT_W, objH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.orange);
    doc.text(String(idx + 1).padStart(2, '0'), MARGIN + 5, p2y + 6.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    setText(doc, C.ink);
    doc.text(objLines, MARGIN + 14, p2y + 6.8, { lineHeightFactor: 1.3 });

    p2y += objH + 2.2;
  });

  // Bottom Focus Strip
  p2y += 3.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const focusPrefix = 'CORE FOCUS:';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  const focusOffset = doc.getTextWidth(focusPrefix) + 3;
  doc.setFontSize(8.1);
  const focusBodyLines = doc.splitTextToSize(
    'Educate EV buyers, build trust across Kathmandu & Pokhara, and drive test-drive enquiries.',
    CONTENT_W - 12 - focusOffset,
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  const focusSubLines = doc.splitTextToSize(
    'Uniting automotive cinematography, consistent social brand identity and owned motorsport/creator reach.',
    CONTENT_W - 12,
  );
  const focusH = Math.max(18, 6.5 + focusBodyLines.length * 3.8 + focusSubLines.length * 3.6 + 3.5);

  setFill(doc, C.black);
  doc.roundedRect(MARGIN, p2y, CONTENT_W, focusH, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  setText(doc, C.orange);
  doc.text(focusPrefix, MARGIN + 6, p2y + 7);
  setText(doc, C.white);
  doc.setFontSize(8.1);
  doc.text(focusBodyLines, MARGIN + 6 + focusOffset, p2y + 7, { lineHeightFactor: 1.28 });

  const subFocusY = p2y + 7 + focusBodyLines.length * 3.8 + 1.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  setText(doc, C.mutedLight);
  doc.text(focusSubLines, MARGIN + 6, subFocusY, { lineHeightFactor: 1.28 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 3: 3. PROPOSED MARKETING STRATEGY (A, B, C)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Section 3',
    'Proposed Marketing Strategy (A – C)',
    'Social · Video · Brand Campaigns',
  );

  let p3y = 34;

  ARCFOX_PROPOSAL.strategyGroups.forEach((group) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    const introLines = doc.splitTextToSize(group.intro, CONTENT_W - 12);
    const introHeight = introLines.length * 4.2;

    // Pre-measure 2-column bullets to compute exact card height with zero clipping
    const colW = (CONTENT_W - 16) / 2;
    const half = Math.ceil(group.items.length / 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);

    const colItems: [string[][], string[][]] = [[], []];
    group.items.forEach((item, i) => {
      const col = i < half ? 0 : 1;
      colItems[col].push(doc.splitTextToSize(`•  ${item}`, colW));
    });

    const measureColH = (items: string[][]) =>
      items.reduce((sum, lines) => sum + lines.length * 3.85 + 2.4, 0);
    const bulletsH = Math.max(measureColH(colItems[0]), measureColH(colItems[1]));
    const sepOffset = 19 + introHeight + 2;
    const cardH = sepOffset + 5.5 + bulletsH + 2.5;

    setFill(doc, C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.28);
    doc.roundedRect(MARGIN, p3y, CONTENT_W, cardH, 2.5, 2.5, 'FD');

    // Badge
    setFill(doc, C.black);
    doc.roundedRect(MARGIN + 5, p3y + 5, 8.5, 8.5, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    setText(doc, C.orange);
    doc.text(group.code, MARGIN + 9.25, p3y + 10.6, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    setText(doc, C.ink);
    doc.text(group.title, MARGIN + 16.5, p3y + 10.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    setText(doc, C.mutedDark);
    doc.text(introLines, MARGIN + 5, p3y + 18.5, { lineHeightFactor: 1.38 });

    const sepY = p3y + sepOffset;
    setDraw(doc, C.hairline);
    doc.line(MARGIN + 5, sepY, PAGE_W - MARGIN - 5, sepY);

    // 2-column bullet grid inside card with dynamic vertical cursor
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    setText(doc, C.ink);

    colItems.forEach((items, colIdx) => {
      const bx = MARGIN + 5 + colIdx * (colW + 6);
      let by = sepY + 6;
      items.forEach((wrapped) => {
        doc.text(wrapped, bx, by, { lineHeightFactor: 1.32 });
        by += wrapped.length * 3.85 + 2.4;
      });
    });

    p3y += cardH + 5.5;
  });

  // Alignment strip at bottom
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.6);
  const alignQuoteLines = doc.splitTextToSize(
    'One unified creative direction across Instagram, Facebook, TikTok, showrooms and launch campaigns.',
    CONTENT_W - 12,
  );
  const alignH = Math.max(16, alignQuoteLines.length * 4 + 10);
  setFill(doc, C.black);
  doc.roundedRect(MARGIN, p3y, CONTENT_W, alignH, 2.5, 2.5, 'F');
  setText(doc, C.white);
  doc.text(alignQuoteLines, PAGE_W / 2, p3y + (alignQuoteLines.length > 1 ? 6.8 : 9.8), {
    align: 'center',
    lineHeightFactor: 1.3,
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 4: 4. MONTHLY CONTENT DELIVERABLES & 5. CONTENT DIRECTION (5 PILLARS)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Sections 4 & 5',
    'Monthly Deliverables & Five Content Pillars',
    'Monthly Execution System',
  );

  let p4y = 35;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, C.ink);
  doc.text('4. Monthly Content Deliverables', MARGIN, p4y);
  p4y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  setText(doc, C.mutedDark);
  doc.text('The proposed monthly content package will include:', MARGIN, p4y);
  p4y += 5;

  // Deliverables Table Header
  setFill(doc, C.black);
  doc.rect(MARGIN, p4y, CONTENT_W, 9.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.white);
  doc.text('DELIVERABLES', MARGIN + 5, p4y + 6);
  setText(doc, C.orange);
  doc.text('MONTHLY QUANTITY', PAGE_W - MARGIN - 5, p4y + 6, { align: 'right' });
  p4y += 9.2;

  ARCFOX_PROPOSAL.monthlyDeliverables.forEach((row, idx) => {
    const rowH = 8.8;
    setFill(doc, idx % 2 === 0 ? C.white : C.softBg);
    doc.rect(MARGIN, p4y, CONTENT_W, rowH, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.2);
    doc.line(MARGIN, p4y + rowH, PAGE_W - MARGIN, p4y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    setText(doc, C.ink);
    doc.text(row.deliverable, MARGIN + 5, p4y + 5.8);

    doc.setFont('helvetica', 'bold');
    const isNumeric = /^\d+$/.test(row.quantity);
    setText(doc, isNumeric ? C.orange : C.mutedDark);
    doc.text(row.quantity, PAGE_W - MARGIN - 5, p4y + 5.8, { align: 'right' });

    p4y += rowH;
  });

  p4y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.4);
  setText(doc, C.mutedDark);
  const calNote = doc.splitTextToSize(ARCFOX_PROPOSAL.deliverablesNote, CONTENT_W);
  doc.text(calNote, MARGIN, p4y, { lineHeightFactor: 1.4 });
  p4y += calNote.length * 4 + 5;

  setDraw(doc, C.hairline);
  doc.line(MARGIN, p4y, PAGE_W - MARGIN, p4y);
  p4y += 8;

  // Section 5: Five Content Pillars
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, C.ink);
  doc.text('5. Content Direction — Five Core Pillars', MARGIN, p4y);
  p4y += 6.5;

  ARCFOX_PROPOSAL.contentPillars.forEach((pillar) => {
    const rowH = 19.5;
    setFill(doc, C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.roundedRect(MARGIN, p4y, CONTENT_W, rowH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    setText(doc, C.orange);
    doc.text(pillar.number, MARGIN + 5, p4y + 7.2);

    setText(doc, C.ink);
    doc.text(pillar.title, MARGIN + 14, p4y + 7.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    setText(doc, C.mutedDark);
    const descLines = doc.splitTextToSize(pillar.description, CONTENT_W - 19);
    doc.text(descLines, MARGIN + 14, p4y + 12.8, { lineHeightFactor: 1.35 });

    p4y += rowH + 2.8;
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 5: 6. OWNED MEDIA PARTNERSHIP ADVANTAGE & 7. OPTIONAL ADD-ON SERVICES
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Sections 6 & 7',
    'Owned Media Advantage & Optional Add-On Services',
    'Creator Summit · Himalayan Moto Enduro',
  );

  let p5y = 34;

  // Section 6: Additional Brand Exposure & Media Partnership Advantage
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.2);
  setText(doc, C.ink);
  doc.text('6. Additional Brand Exposure & Media Partnership Advantage', MARGIN, p5y);
  p5y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.mutedDark);
  const mpIntro = doc.splitTextToSize(
    `${ARCFOX_PROPOSAL.mediaPartnership.intro[0]} ${ARCFOX_PROPOSAL.mediaPartnership.intro[1]}`,
    CONTENT_W,
  );
  doc.text(mpIntro, MARGIN, p5y, { lineHeightFactor: 1.38 });
  p5y += mpIntro.length * 4 + 4;

  // Two Owned Media Platforms Highlight Cards
  const platGap = 5;
  const platW = (CONTENT_W - platGap) / 2;
  ARCFOX_PROPOSAL.mediaPartnership.platforms.forEach((plat, idx) => {
    const px = MARGIN + idx * (platW + platGap);
    setFill(doc, C.black);
    doc.roundedRect(px, p5y, platW, 24, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setText(doc, C.orange);
    doc.text(plat.name.toUpperCase(), px + 4.5, p5y + 7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setText(doc, C.mutedLight);
    const pLines = doc.splitTextToSize(plat.role, platW - 9).slice(0, 3);
    doc.text(pLines, px + 4.5, p5y + 12.2, { lineHeightFactor: 1.32 });
  });
  p5y += 28.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  setText(doc, C.ink);
  doc.text('Potential Promotional Benefits (No Additional Placement Fee):', MARGIN, p5y);
  p5y += 5;

  const benColW = (CONTENT_W - 6) / 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  setText(doc, C.mutedDark);
  for (let row = 0; row < Math.ceil(ARCFOX_PROPOSAL.mediaPartnership.benefits.length / 2); row++) {
    const leftBen = ARCFOX_PROPOSAL.mediaPartnership.benefits[row * 2];
    const rightBen = ARCFOX_PROPOSAL.mediaPartnership.benefits[row * 2 + 1];
    const lLines = leftBen ? doc.splitTextToSize(`•  ${leftBen}`, benColW) : [];
    const rLines = rightBen ? doc.splitTextToSize(`•  ${rightBen}`, benColW) : [];
    if (lLines.length) doc.text(lLines, MARGIN, p5y, { lineHeightFactor: 1.28 });
    if (rLines.length) doc.text(rLines, MARGIN + benColW + 6, p5y, { lineHeightFactor: 1.28 });
    const rowLines = Math.max(lLines.length, rLines.length, 1);
    p5y += rowLines * 3.6 + 2.2;
  }
  p5y += 1.5;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  const termsLines = doc.splitTextToSize(ARCFOX_PROPOSAL.mediaPartnership.termsNote, CONTENT_W - 8);
  const termsH = Math.max(12.5, termsLines.length * 3.5 + 5.5);
  setFill(doc, C.softBg);
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, p5y, CONTENT_W, termsH, 2, 2, 'FD');
  setText(doc, C.mutedDark);
  doc.text(termsLines, MARGIN + 4, p5y + 5, { lineHeightFactor: 1.32 });
  p5y += termsH + 4.5;

  setDraw(doc, C.hairline);
  doc.line(MARGIN, p5y, PAGE_W - MARGIN, p5y);
  p5y += 6.5;

  // Section 7: Optional Add-On Services (2 side-by-side cards)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setText(doc, C.ink);
  doc.text('7. Optional Add-On Services', MARGIN, p5y);
  p5y += 5;

  const addGap = 6;
  const addW = (CONTENT_W - addGap) / 2;
  const addH = Math.min(108, PAGE_H - 21 - p5y);
  ARCFOX_PROPOSAL.addOnServices.forEach((addon, idx) => {
    const ax = MARGIN + idx * (addW + addGap);
    setFill(doc, C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.28);
    doc.roundedRect(ax, p5y, addW, addH, 2.5, 2.5, 'FD');

    setFill(doc, C.black);
    doc.roundedRect(ax + 4.5, p5y + 4.5, 8, 8, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    setText(doc, C.orange);
    doc.text(addon.code, ax + 8.5, p5y + 9.9, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.6);
    setText(doc, C.ink);
    const addTitleL = doc.splitTextToSize(addon.title, addW - 19);
    doc.text(addTitleL, ax + 14.5, p5y + (addTitleL.length > 1 ? 7.6 : 9.8), {
      lineHeightFactor: 1.2,
    });

    const introY = p5y + Math.max(17, 7.6 + addTitleL.length * 4 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setText(doc, C.mutedDark);
    const aIntro = doc.splitTextToSize(addon.intro, addW - 9);
    doc.text(aIntro, ax + 4.5, introY, { lineHeightFactor: 1.3 });

    // Measure pricing & note footer first so bullets fit above it safely
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.3);
    const pLines = doc.splitTextToSize(`PRICING: ${addon.pricing}`, addW - 9);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    const nLines = addon.note ? doc.splitTextToSize(addon.note, addW - 9) : [];

    const pBlockH = pLines.length * 3.35;
    const nBlockH = nLines.length ? 2 + nLines.length * 3.15 : 0;
    const footerBlockH = 4.6 + pBlockH + nBlockH + 2.6;
    const priceBoxY = p5y + addH - footerBlockH;

    let ay = introY + aIntro.length * 3.5 + 2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setText(doc, C.ink);
    addon.items.forEach((item) => {
      const iLines = doc.splitTextToSize(`•  ${item}`, addW - 9);
      if (ay + iLines.length * 3.4 <= priceBoxY - 1.5) {
        doc.text(iLines, ax + 4.5, ay, { lineHeightFactor: 1.24 });
      }
      ay += iLines.length * 3.4 + 1;
    });

    setDraw(doc, C.hairline);
    doc.line(ax + 4.5, priceBoxY, ax + addW - 4.5, priceBoxY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.3);
    setText(doc, C.orange);
    doc.text(pLines, ax + 4.5, priceBoxY + 4.6, { lineHeightFactor: 1.28 });

    if (nLines.length > 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7);
      setText(doc, C.mutedDark);
      doc.text(nLines, ax + 4.5, priceBoxY + 4.6 + pBlockH + 1.6, { lineHeightFactor: 1.26 });
    }
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 6: 8. MONTHLY INVESTMENT & 9. COMMERCIAL & VEHICLE PURCHASE ARRANGEMENT
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Sections 8 & 9',
    'Monthly Investment & Vehicle Purchase Arrangement',
    'Commercial Terms · Pokhara Branch',
  );

  let p6y = 33.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, C.ink);
  doc.text('8. Monthly Investment', MARGIN, p6y);
  p6y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  setText(doc, C.mutedDark);
  doc.text(ARCFOX_PROPOSAL.investment.packageTitle, MARGIN, p6y);
  p6y += 4.5;

  // Monthly Investment Table Header
  setFill(doc, C.black);
  doc.rect(MARGIN, p6y, CONTENT_W, 8.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.white);
  doc.text('PARTICULARS', MARGIN + 5, p6y + 5.8);
  setText(doc, C.orange);
  doc.text('INVESTMENT', PAGE_W - MARGIN - 5, p6y + 5.8, { align: 'right' });
  p6y += 8.8;

  ARCFOX_PROPOSAL.investment.rows.forEach((row, idx) => {
    const rowH = row.isTotal ? 10.5 : 8;
    setFill(doc, row.isTotal ? C.black : idx % 2 === 0 ? C.white : C.softBg);
    doc.rect(MARGIN, p6y, CONTENT_W, rowH, 'F');
    if (!row.isTotal) {
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.2);
      doc.line(MARGIN, p6y + rowH, PAGE_W - MARGIN, p6y + rowH);
    }

    doc.setFont('helvetica', row.isTotal ? 'bold' : 'normal');
    doc.setFontSize(row.isTotal ? 9.5 : 8.5);
    setText(doc, row.isTotal ? C.white : C.ink);
    doc.text(row.particular, MARGIN + 5, p6y + (row.isTotal ? 6.9 : 5.4));

    doc.setFont('helvetica', 'bold');
    setText(doc, row.isTotal ? C.orange : C.mutedDark);
    doc.text(row.investment, PAGE_W - MARGIN - 5, p6y + (row.isTotal ? 6.9 : 5.4), {
      align: 'right',
    });

    p6y += rowH;
  });

  // Retainer Summary Box (dynamically sized for multi-line notes)
  p6y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  const invNote1 = doc.splitTextToSize(ARCFOX_PROPOSAL.investment.notes[0], CONTENT_W - 10);
  const invNote2 = doc.splitTextToSize(ARCFOX_PROPOSAL.investment.notes[1], CONTENT_W - 10);
  const invNote1Y = p6y + 12.2;
  const invNote2Y = invNote1Y + invNote1.length * 3.65 + 1.6;
  const invBoxH = invNote2Y - p6y + invNote2.length * 3.65 + 2.8;

  setFill(doc, C.softBg);
  setDraw(doc, C.orange);
  doc.setLineWidth(0.32);
  doc.roundedRect(MARGIN, p6y, CONTENT_W, invBoxH, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.8);
  setText(doc, C.ink);
  doc.text(ARCFOX_PROPOSAL.investment.retainerHeadline, MARGIN + 5, p6y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  setText(doc, C.mutedDark);
  doc.text(invNote1, MARGIN + 5, invNote1Y, { lineHeightFactor: 1.32 });
  doc.text(invNote2, MARGIN + 5, invNote2Y, { lineHeightFactor: 1.32 });

  p6y += invBoxH + 5.5;
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, p6y, PAGE_W - MARGIN, p6y);
  p6y += 8;

  // Section 9: Commercial & Vehicle Purchase Arrangement (Pokhara Branch)
  const vpa = ARCFOX_PROPOSAL.vehiclePurchaseArrangement;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, C.ink);
  doc.text(`9. ${vpa.title}`, MARGIN, p6y);
  p6y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.mutedDark);
  const vpaIntroLines = doc.splitTextToSize(vpa.intro, CONTENT_W);
  doc.text(vpaIntroLines, MARGIN, p6y, { lineHeightFactor: 1.4 });
  p6y += vpaIntroLines.length * 4 + 4;

  // 3-Column Vehicle Purchase Table
  const col2X = PAGE_W - MARGIN - 44;
  const col3X = PAGE_W - MARGIN - 5;

  setFill(doc, C.black);
  doc.rect(MARGIN, p6y, CONTENT_W, 9.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.white);
  doc.text(vpa.columns.component.toUpperCase(), MARGIN + 5, p6y + 6);
  setText(doc, C.orange);
  doc.text(vpa.columns.lv2.toUpperCase(), col2X, p6y + 6, { align: 'right' });
  doc.text(vpa.columns.lv3.toUpperCase(), col3X, p6y + 6, { align: 'right' });
  p6y += 9.2;

  vpa.rows.forEach((row) => {
    const rowH = row.isTotal ? 11.2 : 9.4;
    if (row.isTotal) {
      setFill(doc, C.black);
    } else if (row.isDiscount) {
      setFill(doc, [255, 247, 244]);
    } else {
      setFill(doc, C.white);
    }
    doc.rect(MARGIN, p6y, CONTENT_W, rowH, 'F');
    if (!row.isTotal) {
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.2);
      doc.line(MARGIN, p6y + rowH, PAGE_W - MARGIN, p6y + rowH);
    }

    const textY = p6y + (row.isTotal ? 7.3 : 6.2);
    doc.setFont('helvetica', row.isTotal || row.isDiscount ? 'bold' : 'normal');
    doc.setFontSize(row.isTotal ? 9.4 : 8.6);
    setText(doc, row.isTotal ? C.white : C.ink);
    doc.text(row.component, MARGIN + 5, textY);

    doc.setFont('helvetica', 'bold');
    setText(doc, row.isTotal || row.isDiscount ? C.orange : C.mutedDark);
    doc.text(row.lv2, col2X, textY, { align: 'right' });
    doc.text(row.lv3, col3X, textY, { align: 'right' });

    p6y += rowH;
  });

  // Partner Benefit Box (dynamically sized for multi-line notes)
  p6y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const vpaNote1 = doc.splitTextToSize(vpa.notes[0], CONTENT_W - 11);
  const vpaNote2 = doc.splitTextToSize(vpa.notes[1], CONTENT_W - 11);
  const vpaNote1Y = p6y + 13.4;
  const vpaNote2Y = vpaNote1Y + vpaNote1.length * 3.9 + 1.8;
  const vpaBoxH = vpaNote2Y - p6y + vpaNote2.length * 3.9 + 3;

  setFill(doc, C.softBg);
  setDraw(doc, C.orange);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, p6y, CONTENT_W, vpaBoxH, 2.2, 2.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.2);
  setText(doc, C.orange);
  doc.text(vpa.partnerBenefitHeadline, MARGIN + 5.5, p6y + 7.6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, C.mutedDark);
  doc.text(vpaNote1, MARGIN + 5.5, vpaNote1Y, { lineHeightFactor: 1.38 });
  doc.text(vpaNote2, MARGIN + 5.5, vpaNote2Y, { lineHeightFactor: 1.38 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 7: 10. COMPLIMENTARY WEBSITE DEVELOPMENT & 11. EXPECTED OUTCOMES
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Sections 10 & 11',
    'Complimentary Website Development & Expected Outcomes',
    'Investment: Complimentary',
  );

  let p7y = 34.5;
  const web = ARCFOX_PROPOSAL.complimentaryWebsite;

  // Section 10: Complimentary Website Development
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, C.ink);
  doc.text(`10. ${web.title}`, MARGIN, p7y);
  p7y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.mutedDark);
  web.intro.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, p7y, { lineHeightFactor: 1.4 });
    p7y += lines.length * 4 + 2.4;
  });

  p7y += 1.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  setText(doc, C.ink);
  doc.text('Proposed Website Features:', MARGIN, p7y);
  p7y += 5;

  // 2-column 10-feature grid (5 rows)
  const webColGap = 5;
  const webColW = (CONTENT_W - webColGap) / 2;
  for (let row = 0; row < Math.ceil(web.features.length / 2); row++) {
    const f1 = web.features[row * 2];
    const f2 = web.features[row * 2 + 1];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    const l1 = f1 ? doc.splitTextToSize(f1, webColW - 14) : [];
    const l2 = f2 ? doc.splitTextToSize(f2, webColW - 14) : [];
    const maxL = Math.max(l1.length, l2.length, 1);
    const webRowH = maxL > 1 ? 10.6 : 8.2;

    [
      { f: f1, lines: l1, idx: row * 2, col: 0 },
      { f: f2, lines: l2, idx: row * 2 + 1, col: 1 },
    ].forEach(({ f, lines, idx, col }) => {
      if (!f) return;
      const fx = MARGIN + col * (webColW + webColGap);
      setFill(doc, row % 2 === 0 ? C.softBg : C.white);
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.2);
      doc.roundedRect(fx, p7y, webColW, webRowH, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      setText(doc, C.orange);
      doc.text(String(idx + 1).padStart(2, '0'), fx + 3.5, p7y + (lines.length > 1 ? 4.8 : 5.4));

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.9);
      setText(doc, C.ink);
      doc.text(lines, fx + 10.5, p7y + (lines.length > 1 ? 4.6 : 5.4), { lineHeightFactor: 1.22 });
    });

    p7y += webRowH + 1.6;
  }

  p7y += 2;

  // Investment: Complimentary Callout Box (dynamically sized for multi-line notes)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const wNote1 = doc.splitTextToSize(web.notes[0], CONTENT_W - 11);
  const wNote2 = doc.splitTextToSize(web.notes[1], CONTENT_W - 11);
  const wNote1Y = p7y + 13;
  const wNote2Y = wNote1Y + wNote1.length * 3.85 + 1.8;
  const wBoxH = wNote2Y - p7y + wNote2.length * 3.85 + 2.8;

  setFill(doc, C.softBg);
  setDraw(doc, C.orange);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, p7y, CONTENT_W, wBoxH, 2.2, 2.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setText(doc, C.orange);
  doc.text(web.investmentHeadline, MARGIN + 5.5, p7y + 7.4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, C.mutedDark);
  doc.text(wNote1, MARGIN + 5.5, wNote1Y, { lineHeightFactor: 1.36 });
  doc.text(wNote2, MARGIN + 5.5, wNote2Y, { lineHeightFactor: 1.36 });

  p7y += wBoxH + 5.5;
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, p7y, PAGE_W - MARGIN, p7y);
  p7y += 7.5;

  // Section 11: Expected Outcomes (2x4 Grid)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, C.ink);
  doc.text('11. Expected Outcomes', MARGIN, p7y);
  p7y += 5.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.mutedDark);
  doc.text('Through consistent marketing execution, Funmedia aims to help ARCFOX Nepal achieve:', MARGIN, p7y);
  p7y += 5.5;

  const outGapX = 5;
  const outGapY = 3.5;
  const outW = (CONTENT_W - outGapX) / 2;
  const outH = 14.5;
  ARCFOX_PROPOSAL.expectedOutcomes.forEach((outcome, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ox = MARGIN + col * (outW + outGapX);
    const oy = p7y + row * (outH + outGapY);

    setFill(doc, C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.roundedRect(ox, oy, outW, outH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.orange);
    doc.text(String(idx + 1).padStart(2, '0'), ox + 4.2, oy + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.ink);
    const oLines = doc.splitTextToSize(outcome, outW - 15).slice(0, 2);
    doc.text(oLines, ox + 12, oy + 6.5, { lineHeightFactor: 1.32 });
  });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 8: 12. WHY FUNMEDIA? & 13. CLOSING
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Sections 12 & 13',
    'Why Funmedia & Closing Statement',
    ARCFOX_PROPOSAL.clientName,
  );

  let p8y = 36;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.ink);
  doc.text('12. Why Funmedia?', MARGIN, p8y);
  p8y += 6.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  ARCFOX_PROPOSAL.whyFunmedia.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, p8y, { lineHeightFactor: 1.45 });
    p8y += lines.length * 4.5 + 2.8;
  });

  p8y += 3.5;
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, p8y, PAGE_W - MARGIN, p8y);
  p8y += 8.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.ink);
  doc.text('13. Closing', MARGIN, p8y);
  p8y += 6.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  ARCFOX_PROPOSAL.closingParagraphs.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, p8y, { lineHeightFactor: 1.45 });
    p8y += lines.length * 4.5 + 2.8;
  });

  // Partnership Commercial Snapshot Strip (3 evenly spaced columns with value + sublabel)
  p8y += 3;
  setFill(doc, C.softBg);
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.25);
  doc.roundedRect(MARGIN, p8y, CONTENT_W, 25, 2.2, 2.2, 'FD');

  const snapColW = CONTENT_W / 3;
  const snapItems: [string, string, string][] = [
    ['MONTHLY RETAINER', 'NPR 1,00,000', '+ 13% VAT / Month'],
    ['PARTNER VEHICLE BENEFIT', 'Rs. 7,00,000', 'Pokhara Branch Discount'],
    ['WEBSITE DEVELOPMENT', 'Complimentary', 'Strategic Partnership Benefit'],
  ];
  snapItems.forEach(([label, val, sub], idx) => {
    const sx = MARGIN + 5.5 + idx * snapColW;
    if (idx > 0) {
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.25);
      doc.line(MARGIN + idx * snapColW, p8y + 4, MARGIN + idx * snapColW, p8y + 21);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    setText(doc, C.orange);
    doc.text(label, sx, p8y + 7.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setText(doc, C.ink);
    doc.text(val, sx, p8y + 14.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    setText(doc, C.mutedDark);
    doc.text(sub, sx, p8y + 20.2);
  });

  // Executive Closing Signature Card
  const sigY = p8y + 29.5;
  setFill(doc, C.black);
  doc.roundedRect(MARGIN, sigY, CONTENT_W, 48, 3, 3, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, sigY, CONTENT_W, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  setText(doc, C.orange);
  doc.text('FUNMEDIA', MARGIN + 8, sigY + 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  setText(doc, C.white);
  doc.text(ARCFOX_PROPOSAL.signatureMotto, PAGE_W - MARGIN - 8, sigY + 14, { align: 'right' });

  setDraw(doc, C.darkRule);
  doc.line(MARGIN + 8, sigY + 21, PAGE_W - MARGIN - 8, sigY + 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.white);
  doc.text(`Website: ${ARCFOX_PROPOSAL.signatureWebsite}`, MARGIN + 8, sigY + 29.5);
  doc.text(
    `WhatsApp Enquiries: ${SITE_CONFIG.whatsappDisplay}   ·   Email: ${SITE_CONFIG.email}`,
    MARGIN + 8,
    sigY + 36.5,
  );

  doc.setFontSize(7.8);
  setText(doc, C.mutedLight);
  doc.text(
    'Kathmandu (Uttardhoka, Lazimpat)  ·  Pokhara (Damside)  ·  Complete Funmedia Agency Brochure Follows on Next Page',
    MARGIN + 8,
    sigY + 43.5,
  );

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 8 (PART II — FUNMEDIA COMPANY BROCHURE: OVERVIEW & 5-STEP PROCESS)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part II · Included Funmedia Company Brochure',
    'Agency Overview & 5-Step Methodology',
    'Kathmandu & Pokhara',
  );

  let b1y = 36;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  setText(doc, C.mutedDark);
  const agencyIntro = doc.splitTextToSize(
    'Operating from Lazimpat (Kathmandu) and Damside (Pokhara), Funmedia is a full-service creative and digital marketing agency uniting brand strategy, cinema-grade content production, social media management, performance advertising, and web development.',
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
  // PAGE 9 (PART II — FUNMEDIA BROCHURE: ALL 12 FULL-SERVICE CAPABILITIES)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part II · Funmedia Company Brochure',
    '12 Core Capabilities Under One Roof',
    'Full-Service Agency',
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
  // PAGES 10..(9 + portfolioPageCount): VISUAL PORTFOLIO — ALL 36 WORK PHOTOS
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

    drawLightPageBanner(
      doc,
      'Part III · Funmedia Brochure Visual Portfolio',
      'Selected Works & Campaign Photography',
      `Works ${startIdx + 1}–${endIdx} of ${totalPhotos}`,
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
  drawLightPageBanner(
    doc,
    'Part IV · Funmedia Credentials & Sign-Off',
    'Featured Clients, Offices & Partnership Acceptance',
    ARCFOX_PROPOSAL.referenceId,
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
    setText(doc, C.orange);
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
  setFill(doc, C.black);
  doc.roundedRect(MARGIN, signY, CONTENT_W, 90, 3.5, 3.5, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, signY, CONTENT_W, 2.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.orange);
  doc.text('OFFICES & PROPOSAL ACCEPTANCE', MARGIN + 9, signY + 12);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  setText(doc, C.white);
  doc.text(ARCFOX_PROPOSAL.signatureMotto, MARGIN + 9, signY + 21);

  SITE_CONFIG.offices.forEach((office, idx) => {
    const ox = MARGIN + 9 + idx * 84;
    const oy = signY + 32;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.orange);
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
    `Email: ${SITE_CONFIG.email}   ·   Web: ${ARCFOX_PROPOSAL.signatureWebsite}`,
    MARGIN + 9,
    signY + 63,
  );

  // Signature lines
  setDraw(doc, [95, 95, 102]);
  doc.line(MARGIN + 9, signY + 78, MARGIN + 78, signY + 78);
  doc.line(MARGIN + 94, signY + 78, PAGE_W - MARGIN - 9, signY + 78);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  setText(doc, C.mutedLight);
  doc.text('FOR FUNMEDIA (AUTHORIZED SIGNATORY)', MARGIN + 9, signY + 83);
  doc.text('FOR ARCFOX NEPAL (AUTHORIZED SIGNATORY)', MARGIN + 94, signY + 83);

  drawFooter(doc, currentPage, totalPages, false);

  doc.save('Funmedia-ARCFOX-Nepal-Proposal-and-Brochure.pdf');
}
