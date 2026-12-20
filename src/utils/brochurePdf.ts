import { jsPDF } from 'jspdf';
import { GALLERY_IMAGES } from '../data/gallery';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { PROCESS_STEPS, SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 18;
const CONTENT_W = PAGE_W - MARGIN * 2;
const PHOTOS_PER_PAGE = 12;

const COLORS = {
  black: [9, 9, 9] as const,
  surface: [20, 20, 22] as const,
  orange: [255, 79, 23] as const,
  white: [255, 255, 255] as const,
  mutedLight: [185, 185, 192] as const,
  ink: [18, 18, 20] as const,
  mutedDark: [82, 82, 91] as const,
  hairline: [228, 228, 231] as const,
  darkRule: [45, 45, 50] as const,
  softBg: [244, 244, 245] as const,
};

export const BROCHURE_TOTAL_PAGES = 4 + Math.ceil(GALLERY_IMAGES.length / PHOTOS_PER_PAGE);

function drawPageFooter(doc: jsPDF, pageNum: number, totalPages: number, dark = false) {
  const y = PAGE_H - 12;
  const ruleColor: readonly [number, number, number] = dark ? COLORS.darkRule : COLORS.hairline;
  const textColor: readonly [number, number, number] = dark ? COLORS.mutedLight : COLORS.mutedDark;

  doc.setDrawColor(ruleColor[0], ruleColor[1], ruleColor[2]);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, y - 5, PAGE_W - MARGIN, y - 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.text(
    `Funmedia · Creative & Digital Marketing Agency · ${SITE_CONFIG.location}`,
    MARGIN,
    y,
  );
  doc.text(
    `${String(pageNum).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`,
    PAGE_W - MARGIN,
    y,
    { align: 'right' },
  );
}

function drawPageHeader(doc: jsPDF, sectionLabel: string, title: string, rightNote?: string) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.orange);
  doc.text(sectionLabel.toUpperCase(), MARGIN, 20);

  if (rightNote) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.mutedDark);
    doc.text(rightNote, PAGE_W - MARGIN, 20, { align: 'right' });
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(...COLORS.ink);
  doc.text(title, MARGIN, 29.5);

  doc.setDrawColor(...COLORS.hairline);
  doc.setLineWidth(0.4);
  doc.line(MARGIN, 34.5, PAGE_W - MARGIN, 34.5);
}

/**
 * Loads an image (including WebP/JPEG/PNG), center-crops it to a crisp square
 * without distortion, and returns a JPEG data URL compatible with jsPDF.
 */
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

        // Fill neutral background in case of transparency
        ctx.fillStyle = '#F4F4F5';
        ctx.fillRect(0, 0, size, size);

        // Center-crop ("object-cover") math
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

export async function downloadFunmediaBrochure(
  onProgress?: (loaded: number, total: number) => void,
): Promise<void> {
  const totalPhotos = GALLERY_IMAGES.length;
  let loadedCount = 0;

  // Load logo and all portfolio photos in parallel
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
  const totalPages = 4 + portfolioPageCount;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // =========================================================================
  // PAGE 1: FULL-BLEED JET BLACK COVER
  // =========================================================================
  doc.setFillColor(...COLORS.black);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  doc.setFillColor(...COLORS.orange);
  doc.rect(0, 0, PAGE_W, 4, 'F');

  if (logoAsset) {
    const logoH = 22;
    const logoW = logoH * logoAsset.aspect;
    doc.addImage(logoAsset.dataUrl, 'PNG', MARGIN - 12, 13, logoW, logoH, undefined, 'FAST');
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...COLORS.white);
    doc.text('funmedia', MARGIN, 28);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text('AGENCY PROPOSAL & BROCHURE · 2026', PAGE_W - MARGIN, 28, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...COLORS.orange);
  doc.text(SITE_CONFIG.tagline.toUpperCase(), MARGIN, 78);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(42);
  doc.setTextColor(...COLORS.white);
  doc.text('YOUR BRAND.', MARGIN, 97);
  doc.text('OUR PLAYGROUND.', MARGIN, 114);

  doc.setFillColor(...COLORS.orange);
  doc.rect(MARGIN, 124, 28, 1.5, 'F');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(...COLORS.mutedLight);
  const coverIntro = doc.splitTextToSize(
    'Funmedia is a full-service creative and digital marketing agency in Pokhara and Kathmandu, Nepal—combining brand strategy, social media, content production, video, influencer marketing, paid advertising, live events, and website development.',
    CONTENT_W - 12,
  );
  doc.text(coverIntro, MARGIN, 137, { lineHeightFactor: 1.5 });

  // Cover Preview Strip of 4 Featured Works
  const stripY = 166;
  const stripGap = 4;
  const stripSize = (CONTENT_W - stripGap * 3) / 4;
  for (let i = 0; i < 4; i++) {
    const px = MARGIN + i * (stripSize + stripGap);
    const imgUrl = photoDataUrls[i];
    if (imgUrl) {
      doc.addImage(imgUrl, 'JPEG', px, stripY, stripSize, stripSize, undefined, 'FAST');
    } else {
      doc.setFillColor(...COLORS.surface);
      doc.rect(px, stripY, stripSize, stripSize, 'F');
    }
  }

  // Cover Contents Strip
  const contentsTop = 214;
  doc.setDrawColor(...COLORS.darkRule);
  doc.setLineWidth(0.35);
  doc.line(MARGIN, contentsTop, PAGE_W - MARGIN, contentsTop);

  const tocItems = [
    ['01', 'Agency Overview & 5-Step Process'],
    ['02', '12 Full-Service Capabilities'],
    ['03', `Visual Portfolio (${totalPhotos} Works)`],
    ['04', 'Client Roster & Office Contacts'],
  ];

  tocItems.forEach(([num, label], index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = MARGIN + col * (CONTENT_W / 2 + 4);
    const y = contentsTop + 9 + row * 11;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.orange);
    doc.text(num, x, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...COLORS.white);
    const tocLabelL = doc.splitTextToSize(label, CONTENT_W / 2 - 12);
    doc.text(tocLabelL, x + 8, y, { lineHeightFactor: 1.2 });
  });

  // Cover Contact Footer Box
  const boxY = 244;
  doc.setFillColor(...COLORS.surface);
  doc.roundedRect(MARGIN, boxY, CONTENT_W, 31, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.orange);
  doc.text('DIRECT ENQUIRIES', MARGIN + 8, boxY + 9);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLORS.white);
  doc.text(`WhatsApp: ${SITE_CONFIG.whatsappDisplay}`, MARGIN + 8, boxY + 17.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(`${SITE_CONFIG.email}  ·  ${SITE_CONFIG.websiteUrl}`, MARGIN + 8, boxY + 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text('Kathmandu · Pokhara · Nepal', PAGE_W - MARGIN - 8, boxY + 17.5, { align: 'right' });

  drawPageFooter(doc, 1, totalPages, true);

  // =========================================================================
  // PAGE 2: ABOUT FUNMEDIA & 5-STEP PROCESS
  // =========================================================================
  doc.addPage();
  drawPageHeader(doc, '01 · Agency Overview', 'Why Brands Partner With Funmedia');

  let y = 45;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(...COLORS.mutedDark);
  const aboutText = doc.splitTextToSize(
    'With teams operating out of Lazimpat (Kathmandu) and Damside (Pokhara), Funmedia bridges local market fluency with cinema-grade creative production and measurable performance marketing.',
    CONTENT_W,
  );
  doc.text(aboutText, MARGIN, y, { lineHeightFactor: 1.5 });
  y += aboutText.length * 5.6 + 8;

  WHY_FUNMEDIA_STRENGTHS.forEach((item) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...COLORS.orange);
    doc.text(item.number, MARGIN, y);

    doc.setTextColor(...COLORS.ink);
    doc.text(item.title, MARGIN + 10, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.3);
    doc.setTextColor(...COLORS.mutedDark);
    const descLines = doc.splitTextToSize(item.description, CONTENT_W - 10);
    doc.text(descLines, MARGIN + 10, y + 5, { lineHeightFactor: 1.45 });

    y += descLines.length * 4.7 + 9;
  });

  y += 4;
  doc.setDrawColor(...COLORS.hairline);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.orange);
  doc.text('OUR METHODOLOGY', MARGIN, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...COLORS.ink);
  doc.text('Five Steps From Strategy to Measurable Growth', MARGIN, y + 8);
  y += 16;

  PROCESS_STEPS.forEach((step) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    const stepLines = doc.splitTextToSize(step.description, CONTENT_W - 48).slice(0, 2);
    const stepH = stepLines.length > 1 ? 15.5 : 13.5;

    doc.setFillColor(...COLORS.softBg);
    doc.roundedRect(MARGIN, y - 4.5, CONTENT_W, stepH, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.orange);
    doc.text(step.number, MARGIN + 4, y + 3.2);

    doc.setTextColor(...COLORS.ink);
    doc.text(step.title, MARGIN + 13, y + 3.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...COLORS.mutedDark);
    doc.text(stepLines, MARGIN + 44, y + 2.8, { lineHeightFactor: 1.3 });

    y += stepH + 2;
  });

  drawPageFooter(doc, 2, totalPages);

  // =========================================================================
  // PAGE 3: ALL 12 FULL-SERVICE CAPABILITIES
  // =========================================================================
  doc.addPage();
  drawPageHeader(doc, '02 · Full-Service Capabilities', '12 Core Services Under One Roof');

  const colGap = 8;
  const colW = (CONTENT_W - colGap) / 2;
  const rowStartY = 44;
  const rowH = 38;

  SERVICES.slice(0, 12).forEach((service, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = MARGIN + col * (colW + colGap);
    const cardY = rowStartY + row * rowH;

    doc.setDrawColor(...COLORS.hairline);
    doc.setLineWidth(0.3);
    doc.line(x, cardY, x + colW, cardY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.orange);
    doc.text(service.number, x, cardY + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...COLORS.ink);
    doc.text(service.title, x + 7.5, cardY + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.mutedDark);
    const shortLines = doc.splitTextToSize(service.shortDescription, colW).slice(0, 3);
    doc.text(shortLines, x, cardY + 12.5, { lineHeightFactor: 1.4 });

    const topDeliverable = service.deliverables[0];
    if (topDeliverable) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(115, 115, 125);
      const delivLines = doc.splitTextToSize(`• ${topDeliverable}`, colW).slice(0, 2);
      doc.text(delivLines, x, cardY + 29, { lineHeightFactor: 1.25 });
    }
  });

  drawPageFooter(doc, 3, totalPages);

  // =========================================================================
  // PAGES 4..(3 + portfolioPageCount): VISUAL PORTFOLIO (ALL WORK PHOTOS)
  // =========================================================================
  const gridCols = 3;
  const gridGap = 4.5;
  const cellSize = (CONTENT_W - gridGap * (gridCols - 1)) / gridCols; // 55mm square
  const gridStartY = 42;

  for (let p = 0; p < portfolioPageCount; p++) {
    const pageNum = 4 + p;
    doc.addPage();

    const startIdx = p * PHOTOS_PER_PAGE;
    const endIdx = Math.min(startIdx + PHOTOS_PER_PAGE, totalPhotos);

    drawPageHeader(
      doc,
      '03 · Visual Portfolio',
      'Our Works & Campaign Gallery',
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
        doc.setFillColor(...COLORS.softBg);
        doc.rect(x, cellY, cellSize, cellSize, 'F');
      }

      // Subtle hairline frame around each photograph
      doc.setDrawColor(...COLORS.hairline);
      doc.setLineWidth(0.2);
      doc.rect(x, cellY, cellSize, cellSize);
    }

    drawPageFooter(doc, pageNum, totalPages);
  }

  // =========================================================================
  // FINAL PAGE: FEATURED CLIENT COLLABORATIONS, OFFICES & DIRECT CONTACT
  // =========================================================================
  doc.addPage();
  drawPageHeader(doc, '04 · Client Roster & Contact', 'Featured Collaborations Across Nepal');

  let finalY = 44;
  PROJECTS.slice(0, 6).forEach((project) => {
    const tagStr = `${project.category} · ${project.industry}`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    const tagW = doc.getTextWidth(tagStr);
    const nameMaxW = Math.max(45, CONTENT_W - tagW - 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(...COLORS.ink);
    const nameLines = doc.splitTextToSize(project.clientName, nameMaxW);
    doc.text(nameLines[0], MARGIN, finalY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.3);
    doc.setTextColor(...COLORS.orange);
    doc.text(tagStr, PAGE_W - MARGIN, finalY, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...COLORS.mutedDark);
    const projDesc = doc.splitTextToSize(project.description, CONTENT_W).slice(0, 2);
    doc.text(projDesc, MARGIN, finalY + 4.8, { lineHeightFactor: 1.38 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(115, 115, 125);
    const srvLines = doc.splitTextToSize(
      `Services: ${project.servicesProvided.join(' · ')}`,
      CONTENT_W,
    ).slice(0, 2);
    const srvY = finalY + 4.8 + projDesc.length * 4.2 + 1.2;
    doc.text(srvLines, MARGIN, srvY, { lineHeightFactor: 1.28 });

    finalY = srvY + srvLines.length * 3.4 + 4.2;
    doc.setDrawColor(...COLORS.hairline);
    doc.setLineWidth(0.25);
    doc.line(MARGIN, finalY - 2.2, PAGE_W - MARGIN, finalY - 2.2);
    finalY += 2.2;
  });

  // Offices & Direct Contact Card
  const contactY = Math.max(finalY + 2, 198);
  doc.setFillColor(...COLORS.black);
  doc.roundedRect(MARGIN, contactY, CONTENT_W, 74, 4, 4, 'F');

  doc.setFillColor(...COLORS.orange);
  doc.rect(MARGIN, contactY, CONTENT_W, 2.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.orange);
  doc.text('START YOUR NEXT CAMPAIGN', MARGIN + 10, contactY + 13);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.white);
  doc.text("Let's Build Something Impossible to Ignore.", MARGIN + 10, contactY + 23);

  SITE_CONFIG.offices.forEach((office, idx) => {
    const ox = MARGIN + 10 + idx * 84;
    const oy = contactY + 35;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.orange);
    doc.text(`${office.city.toUpperCase()} OFFICE`, ox, oy);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLORS.white);
    doc.text(office.address, ox, oy + 5.5);

    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.mutedLight);
    doc.text(`${office.region}, Nepal`, ox, oy + 10.5);
  });

  doc.setDrawColor(...COLORS.darkRule);
  doc.line(MARGIN + 10, contactY + 53, PAGE_W - MARGIN - 10, contactY + 53);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...COLORS.white);
  doc.text(`WhatsApp Enquiries: ${SITE_CONFIG.whatsappDisplay}`, MARGIN + 10, contactY + 62);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.mutedLight);
  doc.text(
    `Email: ${SITE_CONFIG.email}   ·   Web: ${SITE_CONFIG.websiteUrl}`,
    MARGIN + 10,
    contactY + 68,
  );

  drawPageFooter(doc, totalPages, totalPages);

  doc.save('Funmedia-Agency-Brochure.pdf');
}
