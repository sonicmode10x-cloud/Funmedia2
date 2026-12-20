import { jsPDF } from 'jspdf';
import { GALLERY_IMAGES } from '../data/gallery';
import { HILIFE_PROPOSAL } from '../data/hilifeProposal';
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

export const HILIFE_PROPOSAL_TOTAL_PAGES =
  10 + Math.ceil(GALLERY_IMAGES.length / PHOTOS_PER_PAGE);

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
    `HILIFE FOODS × FUNMEDIA  ·  ${HILIFE_PROPOSAL.signature.websiteDisplay}`,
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

function drawSectionHeading(doc: jsPDF, num: string, title: string, y: number) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.orange);
  doc.text(num, MARGIN, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  setText(doc, C.ink);
  doc.text(title.toUpperCase(), MARGIN + 8, y);
}

export async function downloadHilifeProposalPdf(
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
  const totalPages = 10 + portfolioPageCount;
  let currentPage = 1;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // =========================================================================
  // PAGE 1: FULL-BLEED COVER — HILIFE FOODS × FUNMEDIA + AGENCY BROCHURE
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
  doc.text(`REF: ${HILIFE_PROPOSAL.referenceId}`, PAGE_W - MARGIN, 21, { align: 'right' });
  doc.text('PROPOSAL + AGENCY BROCHURE', PAGE_W - MARGIN, 26.5, { align: 'right' });

  // Cover Headline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.orange);
  doc.text('FMCG · FOOD & BEVERAGE DIGITAL GROWTH PARTNERSHIP', MARGIN, 56);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(31);
  setText(doc, C.white);
  doc.text('DIGITAL MARKETING', MARGIN, 71);
  doc.text('PROPOSAL', MARGIN, 85);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17.5);
  setText(doc, C.orange);
  doc.text(HILIFE_PROPOSAL.partnershipTitle, MARGIN, 97);

  // Prepared For Card
  const cardTop = 107;
  const coverLeftW = 95;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const legalLines = doc.splitTextToSize(HILIFE_PROPOSAL.brandLegalName, coverLeftW);
  const indLines = doc.splitTextToSize(`Industry: ${HILIFE_PROPOSAL.industry}`, coverLeftW);
  const platLines = doc.splitTextToSize(`Platforms: ${HILIFE_PROPOSAL.platforms}`, coverLeftW);
  const prepLines = doc.splitTextToSize(`Prepared by: ${HILIFE_PROPOSAL.preparedBy}`, coverLeftW);
  const leftBlockH =
    19 + (legalLines.length + indLines.length + platLines.length + prepLines.length) * 4.3 + 5;
  const cardH = Math.max(49, leftBlockH);

  setFill(doc, C.surface);
  setDraw(doc, C.orange);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN, cardTop, CONTENT_W, cardH, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  setText(doc, C.orange);
  doc.text('PREPARED FOR', MARGIN + 8, cardTop + 8.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  setText(doc, C.white);
  doc.text('HILIFE FOODS', MARGIN + 8, cardTop + 16.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.mutedLight);
  let infoY = cardTop + 23;
  [legalLines, indLines, platLines, prepLines].forEach((blk) => {
    doc.text(blk, MARGIN + 8, infoY, { lineHeightFactor: 1.32 });
    infoY += blk.length * 4.3 + 1.4;
  });

  // Right side investment summary inside cover card
  setDraw(doc, C.darkRule);
  doc.setLineWidth(0.3);
  doc.line(MARGIN + 109, cardTop + 7, MARGIN + 109, cardTop + cardH - 7);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  setText(doc, C.mutedLight);
  doc.text('TOTAL MONTHLY INVESTMENT', PAGE_W - MARGIN - 8, cardTop + 10, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16.5);
  setText(doc, C.orange);
  doc.text('NPR 1,29,950', PAGE_W - MARGIN - 8, cardTop + 19.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, C.white);
  doc.text('NPR 1,15,000 + 13% VAT', PAGE_W - MARGIN - 8, cardTop + 27, { align: 'right' });

  doc.setFontSize(7.8);
  setText(doc, C.mutedLight);
  doc.text('26 Monthly Feed Posts', PAGE_W - MARGIN - 8, cardTop + 34.5, { align: 'right' });
  doc.text('6 Videos · 20 Static & Carousel', PAGE_W - MARGIN - 8, cardTop + 41, {
    align: 'right',
  });

  // 4-Photo Portfolio Strip
  const stripY = Math.max(164, cardTop + cardH + 6);
  const stripGap = 4;
  const stripSize = (CONTENT_W - stripGap * 3) / 4;
  for (let i = 0; i < 4; i++) {
    const px = MARGIN + i * (stripSize + stripGap);
    const url = photoDataUrls[i];
    if (url) {
      doc.addImage(url, 'JPEG', px, stripY, stripSize, stripSize, undefined, 'FAST');
    } else {
      setFill(doc, C.surface);
      doc.rect(px, stripY, stripSize, stripSize, 'F');
    }
    setDraw(doc, C.darkRule);
    doc.setLineWidth(0.25);
    doc.rect(px, stripY, stripSize, stripSize);
  }

  // Document Contents Map
  const mapY = stripY + stripSize + 9;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.orange);
  doc.text('DOCUMENT CONTENTS', MARGIN, mapY);

  const contentsMap = [
    ['PART I · SECTIONS 01–06', 'Intro, Objectives, Audience, Content, Video & Static'],
    ['PART I · SECTIONS 07–13', 'Deliverables, Management, KPIs, Outcomes & Pricing'],
    ['PART II · COMPANY BROCHURE', 'Funmedia Overview, 5-Step Process & 12 Core Services'],
    ['PART III & IV · PORTFOLIO', `All ${totalPhotos} Work Photos, Clients, Offices & Sign-Off`],
  ];

  const mapColW = (CONTENT_W - 8) / 2;
  contentsMap.forEach(([label, desc], idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const mx = MARGIN + col * (mapColW + 8);
    const my = mapY + 7 + row * 17;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    const descLines = doc.splitTextToSize(desc, mapColW - 8).slice(0, 2);
    const cardMapH = descLines.length > 1 ? 15 : 13.5;

    setFill(doc, C.surface);
    doc.roundedRect(mx, my - 3.5, mapColW, cardMapH, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.3);
    setText(doc, C.orange);
    doc.text(label, mx + 4, my + 1.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    setText(doc, C.white);
    doc.text(descLines, mx + 4, my + 6.5, { lineHeightFactor: 1.25 });
  });

  drawFooter(doc, currentPage, totalPages, true);

  // =========================================================================
  // PAGE 2: 01. INTRODUCTION, 02. MARKETING OBJECTIVES & 03. TARGET AUDIENCE
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Hilife Foods Digital Marketing Proposal',
    'Introduction, Objectives & Target Audience',
    HILIFE_PROPOSAL.referenceId,
  );

  let p2y = 33.5;
  drawSectionHeading(doc, '01.', 'Introduction', p2y);
  p2y += 6.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  HILIFE_PROPOSAL.introduction.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, p2y, { lineHeightFactor: 1.42 });
    p2y += lines.length * 4.5 + 3.2;
  });

  p2y += 1.5;
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, p2y, PAGE_W - MARGIN, p2y);
  p2y += 7;

  drawSectionHeading(doc, '02.', 'Marketing Objectives', p2y);
  p2y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  setText(doc, C.mutedDark);
  const objIntroLines = doc.splitTextToSize(HILIFE_PROPOSAL.objectivesIntro, CONTENT_W);
  doc.text(objIntroLines, MARGIN, p2y, { lineHeightFactor: 1.35 });
  p2y += objIntroLines.length * 4 + 1.5;

  const twoColGap = 6;
  const twoColW = (CONTENT_W - twoColGap) / 2;

  for (let row = 0; row < 3; row++) {
    const pair = HILIFE_PROPOSAL.objectives.slice(row * 2, row * 2 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    const wrappedPair = pair.map((item) => doc.splitTextToSize(item.description, twoColW - 10));
    const maxLines = Math.max(...wrappedPair.map((w) => w.length));
    const boxH = 10 + maxLines * 4.0 + 3.2;

    pair.forEach((item, col) => {
      const bx = MARGIN + col * (twoColW + twoColGap);
      setFill(doc, C.softBg);
      doc.roundedRect(bx, p2y, twoColW, boxH, 2, 2, 'F');
      setFill(doc, C.orange);
      doc.rect(bx, p2y, 1.5, boxH, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      setText(doc, C.ink);
      doc.text(item.title, bx + 5.5, p2y + 6.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      setText(doc, C.mutedDark);
      doc.text(wrappedPair[col], bx + 5.5, p2y + 11.5, { lineHeightFactor: 1.36 });
    });

    p2y += boxH + 3.2;
  }

  p2y += 2;
  setDraw(doc, C.hairline);
  doc.line(MARGIN, p2y, PAGE_W - MARGIN, p2y);
  p2y += 6.5;

  drawSectionHeading(doc, '03.', 'Target Audience', p2y);
  p2y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  setText(doc, C.mutedDark);
  const taIntroLines = doc.splitTextToSize(HILIFE_PROPOSAL.targetAudienceIntro, CONTENT_W);
  doc.text(taIntroLines, MARGIN, p2y, { lineHeightFactor: 1.35 });
  p2y += taIntroLines.length * 4 + 1.5;

  for (let row = 0; row < 3; row++) {
    const pair = HILIFE_PROPOSAL.targetAudience.slice(row * 2, row * 2 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    const wrappedPair = pair.map((item) => doc.splitTextToSize(item.description, twoColW - 10));
    const maxLines = Math.max(...wrappedPair.map((w) => w.length));
    const boxH = 10 + maxLines * 4.0 + 3.2;

    pair.forEach((item, col) => {
      const bx = MARGIN + col * (twoColW + twoColGap);
      setFill(doc, C.white);
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.3);
      doc.roundedRect(bx, p2y, twoColW, boxH, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      setText(doc, C.orange);
      doc.text(`0${row * 2 + col + 1}`, bx + 4.5, p2y + 6.5);

      setText(doc, C.ink);
      doc.text(item.title, bx + 11.5, p2y + 6.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      setText(doc, C.mutedDark);
      doc.text(wrappedPair[col], bx + 4.5, p2y + 11.5, { lineHeightFactor: 1.36 });
    });

    p2y += boxH + 3.2;
  }

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 3: 04. CONTENT STRATEGY (ALL 5 CATEGORIES A–E)
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Hilife Foods Digital Marketing Proposal',
    'Content Strategy — Five Core Pillars',
    'Section 04',
  );

  let p3y = 34;
  drawSectionHeading(doc, '04.', 'Content Strategy', p3y);
  p3y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  setText(doc, C.mutedDark);
  const p3IntroLines = doc.splitTextToSize(HILIFE_PROPOSAL.contentStrategyIntro, CONTENT_W);
  doc.text(p3IntroLines, MARGIN, p3y, { lineHeightFactor: 1.36 });
  p3y += p3IntroLines.length * 4.2 + 2.5;

  const bulletColW = (CONTENT_W - 22) / 2;

  HILIFE_PROPOSAL.contentCategories.forEach((category) => {
    const leftBullets = category.bullets.slice(0, 3);
    const rightBullets = category.bullets.slice(3);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);

    const measureCol = (items: readonly string[]) =>
      items.reduce((acc, text) => {
        const lines = doc.splitTextToSize(`•  ${text}`, bulletColW);
        return acc + lines.length * 3.8 + 1.6;
      }, 0);

    const colBodyH = Math.max(measureCol(leftBullets), measureCol(rightBullets));
    const cardHeight = 12 + colBodyH + 3;

    setFill(doc, C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN, p3y, CONTENT_W, cardHeight, 2.5, 2.5, 'FD');

    setFill(doc, C.orange);
    doc.rect(MARGIN, p3y, 2, cardHeight, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    setText(doc, C.orange);
    doc.text(`${category.code}.`, MARGIN + 7, p3y + 7.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    setText(doc, C.ink);
    doc.text(category.title, MARGIN + 14.5, p3y + 7.2);

    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.line(MARGIN + 7, p3y + 9.8, PAGE_W - MARGIN - 7, p3y + 9.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    setText(doc, C.mutedDark);

    let ly = p3y + 14.5;
    leftBullets.forEach((b) => {
      const lines = doc.splitTextToSize(`•  ${b}`, bulletColW);
      doc.text(lines, MARGIN + 7, ly, { lineHeightFactor: 1.34 });
      ly += lines.length * 3.8 + 1.6;
    });

    let ry = p3y + 14.5;
    rightBullets.forEach((b) => {
      const lines = doc.splitTextToSize(`•  ${b}`, bulletColW);
      doc.text(lines, MARGIN + 14 + bulletColW, ry, { lineHeightFactor: 1.34 });
      ry += lines.length * 3.8 + 1.6;
    });

    p3y += cardHeight + 3.4;
  });

  // Pillar balance highlight footer card
  const p3NoteText =
    'Each monthly content calendar balances all five content pillars across Hilife’s full product portfolio—from oats, muesli, cornflakes and chiura to rice, pulses, peanut butter, honey and seeds.';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const p3NoteLines = doc.splitTextToSize(p3NoteText, CONTENT_W - 14);
  const p3NoteH = 8 + p3NoteLines.length * 4.2 + 4;

  setFill(doc, C.black);
  doc.roundedRect(MARGIN, p3y + 1, CONTENT_W, p3NoteH, 2.5, 2.5, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p3y + 1, 2.5, p3NoteH, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.white);
  doc.text(p3NoteLines, MARGIN + 8, p3y + 8.5, { lineHeightFactor: 1.4 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 4: 05. VIDEO CONTENT STRATEGY & 06. STATIC & CAROUSEL CONTENT STRATEGY
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Hilife Foods Digital Marketing Proposal',
    'Video, Static & Carousel Content Strategy',
    'Sections 05 – 06',
  );

  let p4y = 32;
  drawSectionHeading(doc, '05.', 'Video Content Strategy', p4y);
  p4y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.7);
  setText(doc, C.mutedDark);
  const vidIntroLines = doc.splitTextToSize(HILIFE_PROPOSAL.videoStrategy.intro, CONTENT_W);
  doc.text(vidIntroLines, MARGIN, p4y, { lineHeightFactor: 1.35 });
  p4y += vidIntroLines.length * 3.9 + 2.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.ink);
  doc.text(HILIFE_PROPOSAL.videoStrategy.categoriesLabel, MARGIN, p4y);
  p4y += 3.5;

  const vidCats = HILIFE_PROPOSAL.videoStrategy.categories;
  for (let i = 0; i < 6; i += 2) {
    const pair = vidCats.slice(i, i + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    const wrapped = pair.map((item) => doc.splitTextToSize(item.description, twoColW - 10));
    const maxL = Math.max(...wrapped.map((w) => w.length));
    const bh = 8.5 + maxL * 3.7 + 2.4;

    pair.forEach((item, col) => {
      const bx = MARGIN + col * (twoColW + twoColGap);
      setFill(doc, C.softBg);
      doc.roundedRect(bx, p4y, twoColW, bh, 2, 2, 'F');
      setFill(doc, C.orange);
      doc.rect(bx, p4y, 1.5, bh, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.6);
      setText(doc, C.ink);
      doc.text(item.title, bx + 5.5, p4y + 5.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      setText(doc, C.mutedDark);
      doc.text(wrapped[col], bx + 5.5, p4y + 9.8, { lineHeightFactor: 1.32 });
    });

    p4y += bh + 2.2;
  }

  // 7th Video Category (Full Width)
  const seventhVid = vidCats[6];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  const seventhDescLines = doc.splitTextToSize(seventhVid.description, CONTENT_W - 11);
  const seventhH = 8.5 + seventhDescLines.length * 3.7 + 2.4;
  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, p4y, CONTENT_W, seventhH, 2, 2, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p4y, 1.5, seventhH, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.6);
  setText(doc, C.ink);
  doc.text(seventhVid.title, MARGIN + 5.5, p4y + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  setText(doc, C.mutedDark);
  doc.text(seventhDescLines, MARGIN + 5.5, p4y + 9.8, { lineHeightFactor: 1.32 });
  p4y += seventhH + 2.8;

  // Creative Direction Card (Dark)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  const cdLines1 = doc.splitTextToSize(
    HILIFE_PROPOSAL.videoStrategy.creativeDirection[0],
    CONTENT_W - 14,
  );
  const cdLines2 = doc.splitTextToSize(
    HILIFE_PROPOSAL.videoStrategy.creativeDirection[1],
    CONTENT_W - 14,
  );
  const cdH = 10.5 + cdLines1.length * 3.8 + 2 + cdLines2.length * 3.8 + 3;

  setFill(doc, C.black);
  doc.roundedRect(MARGIN, p4y, CONTENT_W, cdH, 2.5, 2.5, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p4y, CONTENT_W, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.orange);
  doc.text(
    HILIFE_PROPOSAL.videoStrategy.creativeDirectionTitle.toUpperCase(),
    MARGIN + 7,
    p4y + 7.2,
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.white);
  doc.text(cdLines1, MARGIN + 7, p4y + 12, { lineHeightFactor: 1.34 });
  setText(doc, C.mutedLight);
  doc.text(cdLines2, MARGIN + 7, p4y + 12 + cdLines1.length * 3.8 + 2, {
    lineHeightFactor: 1.34,
  });

  p4y += cdH + 4.5;

  setDraw(doc, C.hairline);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, p4y, PAGE_W - MARGIN, p4y);
  p4y += 5;

  drawSectionHeading(doc, '06.', 'Static & Carousel Content Strategy', p4y);
  p4y += 4.8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.mutedDark);
  const stIntroLines = doc.splitTextToSize(HILIFE_PROPOSAL.staticStrategy.intro, CONTENT_W);
  doc.text(stIntroLines, MARGIN, p4y, { lineHeightFactor: 1.34 });
  p4y += stIntroLines.length * 3.9 + 2.2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.ink);
  doc.text(HILIFE_PROPOSAL.staticStrategy.typesLabel, MARGIN, p4y);
  p4y += 3.5;

  const staticTypes = HILIFE_PROPOSAL.staticStrategy.contentTypes;
  for (let row = 0; row < 4; row++) {
    const pair = staticTypes.slice(row * 2, row * 2 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    const wrapped = pair.map((t) => doc.splitTextToSize(t, twoColW - 14));
    const maxL = Math.max(...wrapped.map((w) => w.length));
    const rh = Math.max(9.5, maxL * 3.7 + 4.2);

    pair.forEach((_, col) => {
      const bx = MARGIN + col * (twoColW + twoColGap);
      setFill(doc, C.white);
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.28);
      doc.roundedRect(bx, p4y, twoColW, rh, 1.8, 1.8, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      setText(doc, C.orange);
      doc.text(`0${row * 2 + col + 1}`, bx + 4, p4y + 5.6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      setText(doc, C.ink);
      doc.text(wrapped[col], bx + 11, p4y + 5.6, { lineHeightFactor: 1.32 });
    });

    p4y += rh + 2;
  }

  // Closing static planning note
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  const stCloseLines = doc.splitTextToSize(
    HILIFE_PROPOSAL.staticStrategy.closingNote,
    CONTENT_W - 12,
  );
  const stCloseH = 5 + stCloseLines.length * 3.7 + 3;

  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, p4y + 0.5, CONTENT_W, stCloseH, 2, 2, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p4y + 0.5, 2, stCloseH, 'F');

  setText(doc, C.mutedDark);
  doc.text(stCloseLines, MARGIN + 6.5, p4y + 6, { lineHeightFactor: 1.34 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 5: 07. MONTHLY CONTENT DELIVERABLES & 08. SOCIAL MEDIA MANAGEMENT
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Hilife Foods Digital Marketing Proposal',
    'Monthly Content Deliverables & Social Media Management',
    'Sections 07 – 08',
  );

  let p5y = 31.5;
  drawSectionHeading(doc, '07.', 'Monthly Content Deliverables', p5y);
  p5y += 5;

  // Deliverables Table Header
  setFill(doc, C.black);
  doc.rect(MARGIN, p5y, CONTENT_W, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.white);
  doc.text('DELIVERABLE', MARGIN + 6, p5y + 5.3);
  doc.text('MONTHLY QUANTITY', PAGE_W - MARGIN - 6, p5y + 5.3, { align: 'right' });
  p5y += 8;

  HILIFE_PROPOSAL.deliverables.rows.forEach((row, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    const delivLines = doc.splitTextToSize(row.deliverable, CONTENT_W - 50);
    const rowH = Math.max(8, delivLines.length * 3.8 + 4);

    setFill(doc, idx % 2 === 0 ? C.white : C.softBg);
    doc.rect(MARGIN, p5y, CONTENT_W, rowH, 'F');
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.22);
    doc.line(MARGIN, p5y + rowH, PAGE_W - MARGIN, p5y + rowH);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    setText(doc, C.ink);
    doc.text(delivLines, MARGIN + 6, p5y + 5.3, { lineHeightFactor: 1.3 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.6);
    setText(doc, C.orange);
    doc.text(row.quantity, PAGE_W - MARGIN - 6, p5y + 5.3, { align: 'right' });
    p5y += rowH;
  });

  // Total Monthly Feed Content Row
  setFill(doc, C.black);
  doc.rect(MARGIN, p5y, CONTENT_W, 9, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p5y, 2.5, 9, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.white);
  doc.text(HILIFE_PROPOSAL.deliverables.totalHeadline.toUpperCase(), MARGIN + 7, p5y + 6);
  doc.setFontSize(8);
  setText(doc, C.orange);
  doc.text('6 VIDEOS + 20 STATIC & CAROUSEL', PAGE_W - MARGIN - 6, p5y + 6, {
    align: 'right',
  });
  p5y += 12.5;

  // Side-by-side Production Scope Cards
  const measureBulletList = (items: readonly string[], width: number) =>
    items.reduce((sum, item) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      const lines = doc.splitTextToSize(`•  ${item}`, width);
      return sum + lines.length * 3.7 + 1.8;
    }, 0);

  const prodInnerW = twoColW - 12;
  const prodCardH =
    12.5 +
    Math.max(
      measureBulletList(HILIFE_PROPOSAL.deliverables.videoProduction, prodInnerW),
      measureBulletList(HILIFE_PROPOSAL.deliverables.staticProduction, prodInnerW),
    ) +
    2.5;

  const prodPanels = [
    {
      title: HILIFE_PROPOSAL.deliverables.videoProductionTitle,
      items: HILIFE_PROPOSAL.deliverables.videoProduction,
    },
    {
      title: HILIFE_PROPOSAL.deliverables.staticProductionTitle,
      items: HILIFE_PROPOSAL.deliverables.staticProduction,
    },
  ];

  prodPanels.forEach((panel, col) => {
    const px = MARGIN + col * (twoColW + twoColGap);
    setFill(doc, C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.3);
    doc.roundedRect(px, p5y, twoColW, prodCardH, 2.5, 2.5, 'FD');
    setFill(doc, C.orange);
    doc.rect(px, p5y, twoColW, 1.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    setText(doc, C.ink);
    doc.text(panel.title, px + 6, p5y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.mutedDark);
    let by = p5y + 13.5;
    panel.items.forEach((item) => {
      const lines = doc.splitTextToSize(`•  ${item}`, prodInnerW);
      doc.text(lines, px + 6, by, { lineHeightFactor: 1.32 });
      by += lines.length * 3.7 + 1.8;
    });
  });

  p5y += prodCardH + 3.5;

  // Calendar Note Strip
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  const calNoteLines = doc.splitTextToSize(
    HILIFE_PROPOSAL.deliverables.closingNote,
    CONTENT_W - 12,
  );
  const calNoteH = 4.5 + calNoteLines.length * 3.7 + 3;
  setFill(doc, C.white);
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, p5y, CONTENT_W, calNoteH, 2, 2, 'FD');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p5y, 2, calNoteH, 'F');
  setText(doc, C.mutedDark);
  doc.text(calNoteLines, MARGIN + 6.5, p5y + 5.8, { lineHeightFactor: 1.32 });
  p5y += calNoteH + 4.5;

  setDraw(doc, C.hairline);
  doc.line(MARGIN, p5y, PAGE_W - MARGIN, p5y);
  p5y += 5;

  drawSectionHeading(doc, '08.', 'Social Media Management', p5y);
  p5y += 4.8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.mutedDark);
  const smmIntroLines = doc.splitTextToSize(
    HILIFE_PROPOSAL.socialMediaManagement.intro,
    CONTENT_W,
  );
  doc.text(smmIntroLines, MARGIN, p5y, { lineHeightFactor: 1.34 });
  p5y += smmIntroLines.length * 3.9 + 2.5;

  const smmItems = HILIFE_PROPOSAL.socialMediaManagement.items;
  for (let i = 0; i < 6; i += 2) {
    const pair = smmItems.slice(i, i + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    const wrapped = pair.map((item) => doc.splitTextToSize(item, twoColW - 15));
    const maxL = Math.max(...wrapped.map((w) => w.length));
    const rh = Math.max(9.2, maxL * 3.6 + 4.2);

    pair.forEach((_, col) => {
      const bx = MARGIN + col * (twoColW + twoColGap);
      setFill(doc, C.softBg);
      doc.roundedRect(bx, p5y, twoColW, rh, 1.8, 1.8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      setText(doc, C.orange);
      doc.text(`0${i + col + 1}`, bx + 4, p5y + 5.6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      setText(doc, C.ink);
      doc.text(wrapped[col], bx + 11.5, p5y + 5.6, { lineHeightFactor: 1.3 });
    });
    p5y += rh + 2;
  }

  // 7th SMM Item full width
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  const smm7Lines = doc.splitTextToSize(smmItems[6], CONTENT_W - 16);
  const smm7H = Math.max(9.2, smm7Lines.length * 3.6 + 4.2);
  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, p5y, CONTENT_W, smm7H, 1.8, 1.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.orange);
  doc.text('07', MARGIN + 4, p5y + 5.6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  setText(doc, C.ink);
  doc.text(smm7Lines, MARGIN + 11.5, p5y + 5.6, { lineHeightFactor: 1.3 });
  p5y += smm7H + 2.5;

  // Objective Highlight Card
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  const smmObjLines = doc.splitTextToSize(
    HILIFE_PROPOSAL.socialMediaManagement.objectiveNote,
    CONTENT_W - 14,
  );
  const smmObjH = 5.5 + smmObjLines.length * 3.8 + 3;
  setFill(doc, C.black);
  doc.roundedRect(MARGIN, p5y, CONTENT_W, smmObjH, 2.5, 2.5, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p5y, 2.5, smmObjH, 'F');
  setText(doc, C.white);
  doc.text(smmObjLines, MARGIN + 8, p5y + 6.8, { lineHeightFactor: 1.34 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 6: 09. REPORTING, 10. EXPECTED OUTCOMES & 11. WHY FUNMEDIA?
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Hilife Foods Digital Marketing Proposal',
    'Reporting, Expected Outcomes & Why Funmedia',
    'Sections 09 – 11',
  );

  let p6y = 31.5;
  drawSectionHeading(doc, '09.', 'Reporting & Performance Measurement', p6y);
  p6y += 4.8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.mutedDark);
  const repIntroLines = doc.splitTextToSize(HILIFE_PROPOSAL.reporting.intro, CONTENT_W);
  doc.text(repIntroLines, MARGIN, p6y, { lineHeightFactor: 1.32 });
  p6y += repIntroLines.length * 3.8 + 1.8;

  const kpis = HILIFE_PROPOSAL.reporting.kpis;
  for (let i = 0; i < 6; i += 2) {
    const pair = kpis.slice(i, i + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const wrapped = pair.map((kpi) => doc.splitTextToSize(kpi, twoColW - 21));
    const maxL = Math.max(...wrapped.map((w) => w.length));
    const rh = Math.max(8.5, maxL * 3.5 + 3.8);

    pair.forEach((_, col) => {
      const bx = MARGIN + col * (twoColW + twoColGap);
      setFill(doc, C.softBg);
      doc.roundedRect(bx, p6y, twoColW, rh, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      setText(doc, C.orange);
      doc.text(`KPI 0${i + col + 1}`, bx + 4, p6y + 5.2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      setText(doc, C.ink);
      doc.text(wrapped[col], bx + 17.5, p6y + 5.2, { lineHeightFactor: 1.28 });
    });
    p6y += rh + 1.8;
  }

  // 7th KPI full width
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const kpi7Lines = doc.splitTextToSize(kpis[6], CONTENT_W - 22);
  const kpi7H = Math.max(8.5, kpi7Lines.length * 3.5 + 3.8);
  setFill(doc, C.softBg);
  doc.roundedRect(MARGIN, p6y, CONTENT_W, kpi7H, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  setText(doc, C.orange);
  doc.text('KPI 07', MARGIN + 4, p6y + 5.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, C.ink);
  doc.text(kpi7Lines, MARGIN + 17.5, p6y + 5.2, { lineHeightFactor: 1.28 });
  p6y += kpi7H + 2.8;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  setText(doc, C.mutedDark);
  const repCloseLines = doc.splitTextToSize(HILIFE_PROPOSAL.reporting.closingNote, CONTENT_W);
  doc.text(repCloseLines, MARGIN, p6y, { lineHeightFactor: 1.3 });
  p6y += repCloseLines.length * 3.6 + 2;

  setDraw(doc, C.hairline);
  doc.line(MARGIN, p6y, PAGE_W - MARGIN, p6y);
  p6y += 4.8;

  drawSectionHeading(doc, '10.', 'Expected Outcomes', p6y);
  p6y += 4.5;

  const outcomes = HILIFE_PROPOSAL.expectedOutcomes;
  for (let i = 0; i < 6; i += 2) {
    const pair = outcomes.slice(i, i + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const wrapped = pair.map((t) => doc.splitTextToSize(t, twoColW - 14));
    const maxL = Math.max(...wrapped.map((w) => w.length));
    const rh = Math.max(8.8, maxL * 3.5 + 3.8);

    pair.forEach((_, col) => {
      const bx = MARGIN + col * (twoColW + twoColGap);
      setFill(doc, C.white);
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.25);
      doc.roundedRect(bx, p6y, twoColW, rh, 1.6, 1.6, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      setText(doc, C.orange);
      doc.text(`0${i + col + 1}`, bx + 4, p6y + 5.2);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      setText(doc, C.ink);
      doc.text(wrapped[col], bx + 11, p6y + 5.2, { lineHeightFactor: 1.28 });
    });

    p6y += rh + 1.8;
  }

  // 7th Outcome full width
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const out7Lines = doc.splitTextToSize(outcomes[6], CONTENT_W - 16);
  const out7H = Math.max(8.8, out7Lines.length * 3.5 + 3.8);
  setFill(doc, C.white);
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, p6y, CONTENT_W, out7H, 1.6, 1.6, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.orange);
  doc.text('07', MARGIN + 4, p6y + 5.2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, C.ink);
  doc.text(out7Lines, MARGIN + 11, p6y + 5.2, { lineHeightFactor: 1.28 });
  p6y += out7H + 3.2;

  setDraw(doc, C.hairline);
  doc.line(MARGIN, p6y, PAGE_W - MARGIN, p6y);
  p6y += 4.8;

  drawSectionHeading(doc, '11.', 'Why Funmedia?', p6y);
  p6y += 4.8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  setText(doc, C.mutedDark);
  HILIFE_PROPOSAL.whyFunmedia.intro.forEach((para) => {
    const lines = doc.splitTextToSize(para, CONTENT_W);
    doc.text(lines, MARGIN, p6y, { lineHeightFactor: 1.32 });
    p6y += lines.length * 3.7 + 1.8;
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.1);
  setText(doc, C.ink);
  doc.text(HILIFE_PROPOSAL.whyFunmedia.bringsLabel, MARGIN, p6y + 0.5);
  p6y += 4;

  const brings = HILIFE_PROPOSAL.whyFunmedia.brings;
  for (let i = 0; i < brings.length; i += 2) {
    const pair = brings.slice(i, i + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const wrapped = pair.map((item) => doc.splitTextToSize(item, twoColW - 9));
    const maxL = Math.max(...wrapped.map((w) => w.length));
    const rh = Math.max(8.5, maxL * 3.5 + 3.8);

    pair.forEach((_, col) => {
      const bx = MARGIN + col * (twoColW + twoColGap);
      setFill(doc, C.softBg);
      doc.roundedRect(bx, p6y, twoColW, rh, 1.5, 1.5, 'F');
      setFill(doc, C.orange);
      doc.rect(bx, p6y, 1.4, rh, 'F');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      setText(doc, C.ink);
      doc.text(wrapped[col], bx + 5, p6y + 5.2, { lineHeightFactor: 1.28 });
    });
    p6y += rh + 1.8;
  }

  // Closing partnership card
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  const whyCloseLines = doc.splitTextToSize(
    HILIFE_PROPOSAL.whyFunmedia.closing,
    CONTENT_W - 14,
  );
  const whyCloseH = 5 + whyCloseLines.length * 3.7 + 3;
  setFill(doc, C.black);
  doc.roundedRect(MARGIN, p6y + 0.8, CONTENT_W, whyCloseH, 2.2, 2.2, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p6y + 0.8, 2.5, whyCloseH, 'F');
  setText(doc, C.white);
  doc.text(whyCloseLines, MARGIN + 8, p6y + 6.5, { lineHeightFactor: 1.32 });

  drawFooter(doc, currentPage, totalPages, false);

  // =========================================================================
  // PAGE 7: 12. INVESTMENT & PRICING, 13. NEXT STEPS & EXECUTIVE SIGNATURE
  // =========================================================================
  doc.addPage();
  currentPage += 1;
  drawLightPageBanner(
    doc,
    'Part I · Hilife Foods Digital Marketing Proposal',
    'Investment, Pricing & Next Steps',
    'Sections 12 – 13',
  );

  let p7y = 33.5;
  drawSectionHeading(doc, '12.', 'Investment & Pricing', p7y);
  p7y += 5.5;

  // Pricing Table Header
  setFill(doc, C.black);
  doc.rect(MARGIN, p7y, CONTENT_W, 8.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.white);
  doc.text('DESCRIPTION', MARGIN + 6, p7y + 5.8);
  doc.text('INVESTMENT', PAGE_W - MARGIN - 6, p7y + 5.8, { align: 'right' });
  p7y += 8.8;

  HILIFE_PROPOSAL.investment.tableRows.forEach((row) => {
    doc.setFont('helvetica', row.isTotal ? 'bold' : 'normal');
    doc.setFontSize(row.isTotal ? 9.6 : 8.7);
    const descLines = doc.splitTextToSize(row.description, CONTENT_W - 44);
    const rowH = row.isTotal ? 10.5 : Math.max(8.8, descLines.length * 3.9 + 4.4);

    setFill(doc, row.isTotal ? C.black : C.softBg);
    doc.rect(MARGIN, p7y, CONTENT_W, rowH, 'F');
    if (row.isTotal) {
      setFill(doc, C.orange);
      doc.rect(MARGIN, p7y, 2.5, rowH, 'F');
    } else {
      setDraw(doc, C.hairline);
      doc.setLineWidth(0.22);
      doc.line(MARGIN, p7y + rowH, PAGE_W - MARGIN, p7y + rowH);
    }

    doc.setFont('helvetica', row.isTotal ? 'bold' : 'normal');
    doc.setFontSize(row.isTotal ? 9.6 : 8.7);
    setText(doc, row.isTotal ? C.white : C.ink);
    doc.text(descLines, MARGIN + 6, p7y + (row.isTotal ? 6.9 : 5.6), { lineHeightFactor: 1.3 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(row.isTotal ? 10.5 : 8.8);
    setText(doc, row.isTotal ? C.orange : C.ink);
    doc.text(row.amount, PAGE_W - MARGIN - 6, p7y + (row.isTotal ? 6.9 : 5.6), {
      align: 'right',
    });
    p7y += rowH;
  });

  p7y += 5;

  // Side-by-side Package Includes & Additional Services Cards
  const incInnerW = twoColW - 11;
  const incListH = HILIFE_PROPOSAL.investment.packageIncludes.reduce((sum, item) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const lines = doc.splitTextToSize(`•  ${item}`, incInnerW);
    return sum + lines.length * 3.8 + 2.2;
  }, 0);

  const addParasH = HILIFE_PROPOSAL.investment.additionalServices.reduce((sum, para) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const lines = doc.splitTextToSize(para, incInnerW);
    return sum + lines.length * 3.9 + 3.5;
  }, 0);

  const invCardH = 13.5 + Math.max(incListH, addParasH) + 3.5;

  // Left card: Package Includes
  setFill(doc, C.softBg);
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.28);
  doc.roundedRect(MARGIN, p7y, twoColW, invCardH, 2.5, 2.5, 'FD');
  setFill(doc, C.orange);
  doc.rect(MARGIN, p7y, twoColW, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.ink);
  doc.text(HILIFE_PROPOSAL.investment.packageIncludesTitle, MARGIN + 5.5, p7y + 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.mutedDark);
  let incY = p7y + 14.5;
  HILIFE_PROPOSAL.investment.packageIncludes.forEach((item) => {
    const lines = doc.splitTextToSize(`•  ${item}`, incInnerW);
    doc.text(lines, MARGIN + 5.5, incY, { lineHeightFactor: 1.36 });
    incY += lines.length * 3.8 + 2.2;
  });

  // Right card: Additional Services
  const rightCardX = MARGIN + twoColW + twoColGap;
  setFill(doc, C.white);
  setDraw(doc, C.hairline);
  doc.roundedRect(rightCardX, p7y, twoColW, invCardH, 2.5, 2.5, 'FD');
  setFill(doc, C.black);
  doc.rect(rightCardX, p7y, twoColW, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.ink);
  doc.text(HILIFE_PROPOSAL.investment.additionalServicesTitle, rightCardX + 5.5, p7y + 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.mutedDark);
  let addY = p7y + 14.5;
  HILIFE_PROPOSAL.investment.additionalServices.forEach((para) => {
    const lines = doc.splitTextToSize(para, incInnerW);
    doc.text(lines, rightCardX + 5.5, addY, { lineHeightFactor: 1.38 });
    addY += lines.length * 3.9 + 3.5;
  });

  p7y += invCardH + 6.5;

  setDraw(doc, C.hairline);
  doc.line(MARGIN, p7y, PAGE_W - MARGIN, p7y);
  p7y += 6.5;

  drawSectionHeading(doc, '13.', 'Next Steps', p7y);
  p7y += 5;

  HILIFE_PROPOSAL.nextSteps.forEach((step, idx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    const lines = doc.splitTextToSize(step, CONTENT_W - 18);
    const stepH = Math.max(8.5, lines.length * 3.9 + 4.2);

    setFill(doc, C.softBg);
    doc.roundedRect(MARGIN, p7y, CONTENT_W, stepH, 1.6, 1.6, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.orange);
    doc.text(`0${idx + 1}`, MARGIN + 4.5, p7y + 5.7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.ink);
    doc.text(lines, MARGIN + 12.5, p7y + 5.7, { lineHeightFactor: 1.35 });

    p7y += stepH + 2.2;
  });

  // Executive Closing Signature Card
  const sigY = p7y + 2.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  const sigMsgLines = doc.splitTextToSize(
    HILIFE_PROPOSAL.signature.closingNote,
    CONTENT_W - 16,
  );
  const sigContactLines = doc.splitTextToSize(
    `Website: ${HILIFE_PROPOSAL.signature.website}   ·   WhatsApp: ${SITE_CONFIG.whatsappDisplay}   ·   Email: ${SITE_CONFIG.email}`,
    CONTENT_W - 16,
  );
  doc.setFontSize(7.4);
  const sigOfficeLines = doc.splitTextToSize(
    'Kathmandu (Uttardhoka, Lazimpat)  ·  Pokhara (Damside)  ·  Complete Funmedia Agency Brochure Follows on Next Page',
    CONTENT_W - 16,
  );
  const sigMsgBottom = sigY + 21.5 + sigMsgLines.length * 3.7 + 2.5;
  const sigContactBottom = sigMsgBottom + sigContactLines.length * 3.7 + 2;
  const sigH = sigContactBottom + sigOfficeLines.length * 3.4 + 3.5 - sigY;

  setFill(doc, C.black);
  doc.roundedRect(MARGIN, sigY, CONTENT_W, sigH, 3, 3, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, sigY, CONTENT_W, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  setText(doc, C.orange);
  doc.text(HILIFE_PROPOSAL.signature.agency, MARGIN + 8, sigY + 11.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.white);
  doc.text(HILIFE_PROPOSAL.signature.motto, PAGE_W - MARGIN - 8, sigY + 11.5, {
    align: 'right',
  });

  setDraw(doc, C.darkRule);
  doc.line(MARGIN + 8, sigY + 16, PAGE_W - MARGIN - 8, sigY + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  setText(doc, C.mutedLight);
  doc.text(sigMsgLines, MARGIN + 8, sigY + 21.5, { lineHeightFactor: 1.34 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, C.white);
  doc.text(sigContactLines, MARGIN + 8, sigMsgBottom, { lineHeightFactor: 1.32 });

  doc.setFontSize(7.4);
  setText(doc, C.mutedLight);
  doc.text(sigOfficeLines, MARGIN + 8, sigContactBottom, { lineHeightFactor: 1.3 });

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
    const stepLines = doc.splitTextToSize(step.description, CONTENT_W - 47).slice(0, 2);
    const stepH = stepLines.length > 1 ? 14.5 : 13;

    setFill(doc, C.softBg);
    doc.roundedRect(MARGIN, b1y - 4, CONTENT_W, stepH, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    setText(doc, C.orange);
    doc.text(step.number, MARGIN + 4, b1y + 3.6);

    setText(doc, C.ink);
    doc.text(step.title, MARGIN + 13, b1y + 3.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.mutedDark);
    doc.text(stepLines, MARGIN + 43, stepLines.length > 1 ? b1y + 1.8 : b1y + 3.6, {
      lineHeightFactor: 1.28,
    });

    b1y += stepH + 2.2;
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
    doc.setFontSize(10);
    setText(doc, C.ink);
    const capTitleLine = doc.splitTextToSize(service.title, capColW - 8)[0];
    doc.text(capTitleLine, x + 7.5, cardY + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.mutedDark);
    const shortLines = doc.splitTextToSize(service.shortDescription, capColW).slice(0, 3);
    doc.text(shortLines, x, cardY + 12, { lineHeightFactor: 1.32 });

    const topDeliv = service.deliverables[0];
    if (topDeliv) {
      doc.setFontSize(7.5);
      setText(doc, [115, 115, 125]);
      const delivLines = doc.splitTextToSize(`• ${topDeliv}`, capColW).slice(0, 2);
      const delivY = Math.max(cardY + 29, cardY + 12 + shortLines.length * 3.8 + 1.5);
      doc.text(delivLines, x, delivY, { lineHeightFactor: 1.25 });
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
    HILIFE_PROPOSAL.referenceId,
  );

  let fy = 35;
  PROJECTS.slice(0, 6).forEach((project) => {
    const tagStr = `${project.category} · ${project.industry}`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const tagW = doc.getTextWidth(tagStr);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    setText(doc, C.ink);
    const clientLine = doc.splitTextToSize(project.clientName, CONTENT_W - tagW - 6)[0];
    doc.text(clientLine, MARGIN, fy);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, C.orange);
    doc.text(tagStr, PAGE_W - MARGIN, fy, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.mutedDark);
    const projDesc = doc.splitTextToSize(project.description, CONTENT_W).slice(0, 2);
    doc.text(projDesc, MARGIN, fy + 4.5, { lineHeightFactor: 1.35 });

    doc.setFontSize(7.5);
    setText(doc, [115, 115, 125]);
    const svcLines = doc
      .splitTextToSize(`Services: ${project.servicesProvided.join(' · ')}`, CONTENT_W)
      .slice(0, 2);
    const svcY = fy + 4.5 + projDesc.length * 3.8 + 1.5;
    doc.text(svcLines, MARGIN, svcY, { lineHeightFactor: 1.25 });

    fy = svcY + svcLines.length * 3.3 + 4.2;
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.25);
    doc.line(MARGIN, fy - 2.2, PAGE_W - MARGIN, fy - 2.2);
  });

  // Offices & Acceptance Block
  const signY = Math.max(fy + 1, 182);
  const signH = Math.min(90, 274 - signY);
  setFill(doc, C.black);
  doc.roundedRect(MARGIN, signY, CONTENT_W, signH, 3.5, 3.5, 'F');
  setFill(doc, C.orange);
  doc.rect(MARGIN, signY, CONTENT_W, 2.2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.orange);
  doc.text('OFFICES & PROPOSAL ACCEPTANCE', MARGIN + 9, signY + 11.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  setText(doc, C.white);
  doc.text(HILIFE_PROPOSAL.signature.motto, MARGIN + 9, signY + 20);

  SITE_CONFIG.offices.forEach((office, idx) => {
    const ox = MARGIN + 9 + idx * 84;
    const oy = signY + 30;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, C.orange);
    doc.text(`${office.city.toUpperCase()} OFFICE`, ox, oy);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    setText(doc, C.white);
    const addrLine = doc.splitTextToSize(office.address, 78)[0];
    doc.text(addrLine, ox, oy + 5);

    doc.setFontSize(8);
    setText(doc, C.mutedLight);
    doc.text(`${office.region}, Nepal`, ox, oy + 9.8);
  });

  const divY = signY + 46;
  setDraw(doc, C.darkRule);
  doc.line(MARGIN + 9, divY, PAGE_W - MARGIN - 9, divY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, C.white);
  doc.text(`WhatsApp Enquiries: ${SITE_CONFIG.whatsappDisplay}`, MARGIN + 9, divY + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  setText(doc, C.mutedLight);
  doc.text(
    `Email: ${SITE_CONFIG.email}   ·   Web: ${HILIFE_PROPOSAL.signature.website}`,
    MARGIN + 9,
    divY + 13.5,
  );

  // Signature lines
  const sigLineY = Math.min(signY + signH - 10, divY + 26);
  setDraw(doc, [95, 95, 102]);
  doc.line(MARGIN + 9, sigLineY, MARGIN + 78, sigLineY);
  doc.line(MARGIN + 94, sigLineY, PAGE_W - MARGIN - 9, sigLineY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.1);
  setText(doc, C.mutedLight);
  doc.text('FOR FUNMEDIA (AUTHORIZED SIGNATORY)', MARGIN + 9, sigLineY + 5);
  const clientSigLines = doc
    .splitTextToSize('FOR HILIFE FOODS (AUTHORIZED SIGNATORY)', 75)
    .slice(0, 2);
  doc.text(clientSigLines, MARGIN + 94, sigLineY + 5, { lineHeightFactor: 1.2 });

  drawFooter(doc, currentPage, totalPages, false);

  doc.save('Funmedia-Hilife-Foods-Proposal-and-Brochure.pdf');
}
