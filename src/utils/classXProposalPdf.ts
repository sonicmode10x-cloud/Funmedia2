import { jsPDF } from 'jspdf';
import { CLASS_X_PROPOSAL } from '../data/classXProposal';
import { SITE_CONFIG } from '../data/site';

const PAGE_W = 210; // A4 Portrait width (mm)
const PAGE_H = 297; // A4 Portrait height (mm)
const MARGIN = 14;
const CONTENT_W = PAGE_W - MARGIN * 2; // 182mm

type Rgb = readonly [number, number, number];

const C = {
  dark: [17, 13, 36] as Rgb,
  indigo: [76, 43, 191] as Rgb,
  indigoSoft: [237, 233, 254] as Rgb,
  gold: [245, 196, 0] as Rgb,
  white: [255, 255, 255] as Rgb,
  softBg: [247, 246, 251] as Rgb,
  hairline: [222, 219, 234] as Rgb,
  ink: [17, 13, 36] as Rgb,
  muted: [82, 79, 98] as Rgb,
  green: [21, 128, 61] as Rgb,
  greenBg: [240, 253, 244] as Rgb,
  greenBorder: [187, 247, 208] as Rgb,
  greenText: [20, 83, 45] as Rgb,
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

function drawFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  const y = PAGE_H - 9;
  setDraw(doc, C.hairline);
  doc.setLineWidth(0.25);
  doc.line(MARGIN, y - 4, PAGE_W - MARGIN, y - 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  setText(doc, C.muted);
  doc.text(
    `${CLASS_X_PROPOSAL.preparedBy}  ·  ${CLASS_X_PROPOSAL.partnerName} x ${CLASS_X_PROPOSAL.campaignBrand}  ·  REF: ${CLASS_X_PROPOSAL.referenceId}`,
    MARGIN,
    y,
  );
  doc.text(`Page ${pageNum} of ${totalPages}`, PAGE_W - MARGIN, y, { align: 'right' });
}

function sanitizeAscii(text: string): string {
  return text
    .replaceAll('—', '-')
    .replaceAll('–', '-')
    .replaceAll('’', "'")
    .replaceAll('‘', "'")
    .replaceAll('“', '"')
    .replaceAll('”', '"')
    .replaceAll('×', 'x')
    .replaceAll('·', '|')
    .replaceAll('•', '-');
}

export function downloadClassXProposalPdf(): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const totalPages = 2;

  // ========================================================================
  // PAGE 1: COVER + 4 KEY HIGHLIGHTS + HOW IT WORKS + ARTIST CHECKLIST
  // ========================================================================
  setFill(doc, C.dark);
  doc.rect(0, 0, PAGE_W, 96, 'F');

  // Gold accent bar at top
  setFill(doc, C.gold);
  doc.rect(0, 0, PAGE_W, 2.5, 'F');

  // Top meta bar
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.gold);
  doc.text(`PROPOSAL FOR: ${sanitizeAscii(CLASS_X_PROPOSAL.partnerName).toUpperCase()}`, MARGIN, 16);

  doc.setFont('helvetica', 'normal');
  setText(doc, [210, 206, 228]);
  doc.text(`REF: ${CLASS_X_PROPOSAL.referenceId}`, PAGE_W - MARGIN, 16, { align: 'right' });

  doc.setFontSize(7.5);
  doc.text(
    `${sanitizeAscii(CLASS_X_PROPOSAL.partnerType)}  |  Prepared by ${CLASS_X_PROPOSAL.preparedBy}`,
    MARGIN,
    21,
  );

  setDraw(doc, [60, 52, 92]);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, 25, PAGE_W - MARGIN, 25);

  // Campaign pill text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, C.gold);
  doc.text(
    `${sanitizeAscii(CLASS_X_PROPOSAL.partnerName).toUpperCase()}  x  ${CLASS_X_PROPOSAL.campaignBrand.toUpperCase()}`,
    MARGIN,
    34,
  );

  // Headline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  setText(doc, C.white);
  const headlineLines = doc.splitTextToSize(sanitizeAscii(CLASS_X_PROPOSAL.headline), CONTENT_W);
  doc.text(headlineLines, MARGIN, 43);

  // Summary
  const summaryStartY = 43 + headlineLines.length * 8.5 + 1;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setText(doc, [222, 219, 236]);
  const summaryLines = doc.splitTextToSize(sanitizeAscii(CLASS_X_PROPOSAL.summary), CONTENT_W);
  doc.text(summaryLines, MARGIN, summaryStartY);

  // Instagram reference link
  const igY = summaryStartY + summaryLines.length * 4.5 + 3;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.gold);
  doc.textWithLink(`Instagram: ${CLASS_X_PROPOSAL.brandInstagramUrl}`, MARGIN, igY, {
    url: CLASS_X_PROPOSAL.brandInstagramUrl,
  });

  // 4 Key Highlight Cards inside the bottom of the cover header
  const cardsY = 76;
  const cardGap = 3.5;
  const cardW = (CONTENT_W - cardGap * 3) / 4;
  const cardH = 14.5;

  CLASS_X_PROPOSAL.keyHighlights.forEach((item, idx) => {
    const cx = MARGIN + idx * (cardW + cardGap);
    setFill(doc, [32, 26, 62]);
    setDraw(doc, [74, 65, 118]);
    doc.setLineWidth(0.25);
    doc.roundedRect(cx, cardsY, cardW, cardH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    setText(doc, [186, 180, 210]);
    doc.text(item.label.toUpperCase(), cx + 3.2, cardsY + 5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.gold);
    const valLines = doc.splitTextToSize(sanitizeAscii(item.value), cardW - 6);
    doc.text(valLines[0] ?? '', cx + 3.2, cardsY + 10.6);
  });

  // SECTION 01: HOW IT WORKS (4 SIMPLE STEPS)
  let y = 107;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.indigo);
  doc.text('01  |  HOW IT WORKS', MARGIN, y);

  y += 6;
  doc.setFontSize(14);
  setText(doc, C.ink);
  doc.text('4 Simple Steps', MARGIN, y);

  y += 4.5;
  const stepGap = 3.5;
  const stepW = (CONTENT_W - stepGap) / 2;
  const stepH = 26.5;

  CLASS_X_PROPOSAL.howItWorks.forEach((step, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = MARGIN + col * (stepW + stepGap);
    const sy = y + row * (stepH + stepGap);

    setFill(doc, C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.25);
    doc.roundedRect(sx, sy, stepW, stepH, 2.2, 2.2, 'FD');

    // Indigo top-left accent strip
    setFill(doc, C.indigo);
    doc.roundedRect(sx, sy, 1.5, stepH, 0.8, 0.8, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    setText(doc, C.indigo);
    doc.text(`STEP ${step.number}`, sx + 5, sy + 5.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    setText(doc, C.ink);
    doc.text(sanitizeAscii(step.title), sx + 5, sy + 11.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.muted);
    const descLines = doc.splitTextToSize(sanitizeAscii(step.description), stepW - 9);
    doc.text(descLines, sx + 5, sy + 16.2);
  });

  // SECTION 02: ARTIST GUIDELINES
  y = y + stepH * 2 + stepGap + 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.indigo);
  doc.text('02  |  ARTIST GUIDELINES', MARGIN, y);

  y += 6;
  doc.setFontSize(14);
  setText(doc, C.ink);
  doc.text('What Each Artist Needs to Do', MARGIN, y);

  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.muted);
  doc.text('Super easy - post your regular video and collaborate with @zupeenepal on Instagram.', MARGIN, y);

  y += 4.8;
  const checkGap = 3.2;
  const checkW = (CONTENT_W - checkGap) / 2;
  const checkH = 19.5;

  CLASS_X_PROPOSAL.artistChecklist.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = MARGIN + col * (checkW + checkGap);
    const cy = y + row * (checkH + checkGap);

    setFill(doc, C.white);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.25);
    doc.roundedRect(cx, cy, checkW, checkH, 2, 2, 'FD');

    // Green checkmark badge
    setFill(doc, C.greenBg);
    setDraw(doc, C.greenBorder);
    doc.circle(cx + 6, cy + 6.5, 2.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setText(doc, C.green);
    doc.text('v', cx + 5, cy + 7.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.9);
    setText(doc, C.ink);
    doc.text(sanitizeAscii(item.title), cx + 10.8, cy + 7.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setText(doc, C.muted);
    const dLines = doc.splitTextToSize(sanitizeAscii(item.detail), checkW - 14);
    doc.text(dLines, cx + 10.8, cy + 12);
  });

  drawFooter(doc, 1, totalPages);

  // ========================================================================
  // PAGE 2: ROLES + RATE GUIDE + BENEFITS & TERMS + NEXT STEP CONTACT
  // ========================================================================
  doc.addPage();

  // Compact top bar
  setFill(doc, C.dark);
  doc.rect(0, 0, PAGE_W, 18, 'F');
  setFill(doc, C.gold);
  doc.rect(0, 0, PAGE_W, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.white);
  doc.text(
    `${sanitizeAscii(CLASS_X_PROPOSAL.partnerName)}  x  ${CLASS_X_PROPOSAL.campaignBrand}  -  Proposal`,
    MARGIN,
    11.5,
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  setText(doc, C.gold);
  doc.text(`REF: ${CLASS_X_PROPOSAL.referenceId}`, PAGE_W - MARGIN, 11.5, { align: 'right' });

  // SECTION 03: ROLES
  y = 28;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.indigo);
  doc.text('03  |  ROLES', MARGIN, y);

  y += 6;
  doc.setFontSize(14);
  setText(doc, C.ink);
  doc.text('Who Does What', MARGIN, y);

  y += 4.5;
  const roleGap = 4.5;
  const roleW = (CONTENT_W - roleGap) / 2;
  const roleH = 49;

  // Left card: Class X Presentation
  setFill(doc, C.softBg);
  setDraw(doc, C.indigo);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, y, roleW, roleH, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.indigo);
  doc.text('CLASS X PRESENTATION PROVIDES', MARGIN + 5, y + 7.5);

  let ry = y + 13.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  setText(doc, C.ink);
  CLASS_X_PROPOSAL.classXProvides.forEach((point) => {
    const lines = doc.splitTextToSize(`-  ${sanitizeAscii(point)}`, roleW - 9.5);
    doc.text(lines, MARGIN + 5, ry);
    ry += lines.length * 3.8 + 1.5;
  });

  // Right card: Funmedia Nepal
  const rx = MARGIN + roleW + roleGap;
  setFill(doc, C.dark);
  doc.roundedRect(rx, y, roleW, roleH, 2.5, 2.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.gold);
  doc.text('FUNMEDIA NEPAL PROVIDES', rx + 5, y + 7.5);

  ry = y + 13.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  setText(doc, [235, 233, 245]);
  CLASS_X_PROPOSAL.weProvide.forEach((point) => {
    const lines = doc.splitTextToSize(`-  ${sanitizeAscii(point)}`, roleW - 9.5);
    doc.text(lines, rx + 5, ry);
    ry += lines.length * 3.8 + 1.5;
  });

  // SECTION 04: RATE GUIDE & PAYMENT
  y += roleH + 10.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.indigo);
  doc.text('04  |  PRICING & PAYMENT', MARGIN, y);

  y += 6;
  doc.setFontSize(14);
  setText(doc, C.ink);
  doc.text('Rate Guide (Open for Studio Package)', MARGIN, y);

  y += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.muted);
  doc.text(
    "Typical campaign rates below. Share each artist's rate - or one combined package rate for all artists.",
    MARGIN,
    y,
  );

  y += 4.5;
  const colWidths = [32, 32, 44, CONTENT_W - 108]; // 182mm total
  const colStarts = [
    MARGIN,
    MARGIN + colWidths[0],
    MARGIN + colWidths[0] + colWidths[1],
    MARGIN + colWidths[0] + colWidths[1] + colWidths[2],
  ];

  // Table header
  setFill(doc, C.dark);
  doc.rect(MARGIN, y, CONTENT_W, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  setText(doc, C.gold);
  doc.text('ARTIST TIER', colStarts[0] + 3, y + 5.2);
  doc.text('FOLLOWERS', colStarts[1] + 3, y + 5.2);
  doc.text('TYPICAL RATE / ARTIST', colStarts[2] + 3, y + 5.2);
  doc.text('BEST FIT', colStarts[3] + 3, y + 5.2);

  y += 8;
  CLASS_X_PROPOSAL.rateGuide.forEach((row, idx) => {
    const rowH = 8.4;
    setFill(doc, idx % 2 === 0 ? C.white : C.softBg);
    setDraw(doc, C.hairline);
    doc.setLineWidth(0.2);
    doc.rect(MARGIN, y, CONTENT_W, rowH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.indigo);
    doc.text(sanitizeAscii(row.tier), colStarts[0] + 3, y + 5.4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, C.ink);
    doc.text(sanitizeAscii(row.followers), colStarts[1] + 3, y + 5.4);

    doc.setFont('helvetica', 'bold');
    doc.text(sanitizeAscii(row.typicalRange), colStarts[2] + 3, y + 5.4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setText(doc, C.muted);
    doc.text(sanitizeAscii(row.note), colStarts[3] + 3, y + 5.4);

    y += rowH;
  });

  // Payment callout bar
  y += 3.5;
  setFill(doc, C.greenBg);
  setDraw(doc, C.greenBorder);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, y, CONTENT_W, 10, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.greenText);
  doc.text(
    'Payment Terms:  100% payment after completion, once the agreed video is live and verified.',
    MARGIN + 4.5,
    y + 6.4,
  );

  // SECTION 05 & 06: BENEFITS + SIMPLE TERMS
  y += 18;
  const colGap = 6;
  const halfW = (CONTENT_W - colGap) / 2;

  // Left: Why It Works
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.indigo);
  doc.text('05  |  WHY IT WORKS', MARGIN, y);

  doc.setFontSize(12);
  setText(doc, C.ink);
  doc.text('Easy Win for the Studio', MARGIN, y + 6);

  let by = y + 11.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  setText(doc, C.muted);
  CLASS_X_PROPOSAL.benefits.forEach((b) => {
    const lines = doc.splitTextToSize(`+  ${sanitizeAscii(b)}`, halfW - 2);
    doc.text(lines, MARGIN, by);
    by += lines.length * 3.8 + 1.6;
  });

  // Right: Simple Terms
  const tx = MARGIN + halfW + colGap;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.indigo);
  doc.text('06  |  SIMPLE TERMS', tx, y);

  doc.setFontSize(12);
  setText(doc, C.ink);
  doc.text('Clear & Fair Agreement', tx, y + 6);

  let ty = y + 11.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.9);
  setText(doc, C.muted);
  CLASS_X_PROPOSAL.simpleTerms.forEach((t) => {
    const lines = doc.splitTextToSize(`-  ${sanitizeAscii(t)}`, halfW - 2);
    doc.text(lines, tx, ty);
    ty += lines.length * 3.8 + 1.6;
  });

  // NEXT STEP / CONTACT FOOTER CARD
  const contactY = Math.min(244, Math.max(by, ty) + 8);
  setFill(doc, C.dark);
  doc.roundedRect(MARGIN, contactY, CONTENT_W, 33, 3, 3, 'F');
  setFill(doc, C.gold);
  doc.roundedRect(MARGIN, contactY, CONTENT_W, 1.8, 1, 1, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  setText(doc, C.gold);
  doc.text('NEXT STEP', MARGIN + 6.5, contactY + 7.5);

  doc.setFontSize(13);
  setText(doc, C.white);
  doc.text('Ready to Start? Send Us Your Artist List', MARGIN + 6.5, contactY + 14.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  setText(doc, [216, 212, 232]);
  const nextLines = doc.splitTextToSize(
    'Share your interested artists, their social links, and your best rates. We will confirm the final list and send the official Zupee Nepal lower-third file right away.',
    CONTENT_W - 13,
  );
  doc.text(nextLines, MARGIN + 6.5, contactY + 19.8);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  setText(doc, C.gold);
  doc.text(
    `${CLASS_X_PROPOSAL.agencyRepresentative}  |  ${CLASS_X_PROPOSAL.agencyAddress}  |  ${SITE_CONFIG.email}  |  ${SITE_CONFIG.whatsappDisplay}`,
    MARGIN + 6.5,
    contactY + 28.5,
  );

  drawFooter(doc, 2, totalPages);

  doc.save('Class-X-Presentation-Zupee-Nepal-Proposal.pdf');
}
