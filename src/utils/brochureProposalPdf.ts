import { jsPDF } from 'jspdf';
import { SITE_CONFIG, PROCESS_STEPS, WHY_FUNMEDIA_STRENGTHS } from '../data/site';
import { SERVICES, type ServiceItem } from '../data/services';
import { PROJECTS } from '../data/projects';
import { GALLERY_IMAGES } from '../data/gallery';

export interface ProposalTier {
  id: string;
  name: string;
  tagline: string;
  cadence: string;
  recommended?: boolean;
  deliverables: string[];
}

export const PROPOSAL_TIERS: ProposalTier[] = [
  {
    id: 'launch-growth',
    name: 'Brand Launch & Social Growth',
    tagline: 'Consistent social authority, monthly production & targeted awareness',
    cadence: 'Monthly Retainer / Campaign Sprint',
    deliverables: [
      'Monthly content strategy, editorial calendar & brand voice direction',
      '12–16 static/carousel brand creatives & social design assets',
      '4–6 vertical short-form Reels/TikToks (on-location shoot + edit)',
      'Meta (Instagram & Facebook) ad campaign setup & audience targeting',
      'Monthly performance insights & optimization call',
    ],
  },
  {
    id: 'full-funnel',
    name: 'Full-Funnel Creative & Performance Partner',
    tagline: 'End-to-end content production, multi-channel ads & creator amplification',
    cadence: 'Monthly Retainer (Recommended)',
    recommended: true,
    deliverables: [
      'Full-funnel digital marketing roadmap & campaign architecture',
      'Dedicated monthly photography & cinema-grade video production days',
      '8–12 high-retention vertical Reels + commercial hero cutdowns',
      'Always-on Meta Ads & Google Search/Display lead generation management',
      'Curated Nepalese influencer & creator campaign coordination',
      'Landing page conversion optimization & bi-weekly reporting',
    ],
  },
  {
    id: 'flagship-360',
    name: '360° Flagship Brand, Web & Experience Engine',
    tagline: 'Bespoke brand transformation, custom web platform, commercial films & events',
    cadence: 'Custom Project or Enterprise Retainer',
    deliverables: [
      'Complete brand identity system, visual guidelines & packaging/collateral',
      'Custom high-converting website design & full-stack development',
      'Flagship commercial video production, aerial cinematography & photography library',
      'National multi-channel media buying (Meta, Google, YouTube & TikTok)',
      'On-ground event marketing, launch activation & live production coverage',
      'Dedicated senior creative director & account strategist',
    ],
  },
];

export interface BrochureProposalOptions {
  clientName: string;
  clientContact: string;
  clientIndustry: string;
  projectObjective: string;
  selectedServiceSlugs: string[];
  selectedTierId: string;
  timeline: string;
  customNotes: string;
  documentReference: string;
  issueDate: string;
}

function sanitizeFileSlug(text: string): string {
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'client';
}

const PHOTOS_PER_PAGE = 12;

export const PROPOSAL_TOTAL_PAGES = 3 + Math.ceil(GALLERY_IMAGES.length / PHOTOS_PER_PAGE);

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

export async function generateBrochureProposalPdf(
  options: BrochureProposalOptions,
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
  const totalPages = 3 + portfolioPageCount;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  const clientDisplay = options.clientName.trim() || 'Valued Client Partner';
  const contactDisplay = options.clientContact.trim() || 'Leadership & Marketing Team';
  const industryDisplay = options.clientIndustry.trim() || 'Hospitality, Lifestyle & Enterprise';
  const selectedServices: ServiceItem[] =
    options.selectedServiceSlugs.length > 0
      ? SERVICES.filter((s) => options.selectedServiceSlugs.includes(s.slug))
      : SERVICES.slice(0, 6);

  const selectedTier =
    PROPOSAL_TIERS.find((t) => t.id === options.selectedTierId) || PROPOSAL_TIERS[1];

  const drawPageFooter = (pageNum: number, totalPages: number, dark = false) => {
    doc.setDrawColor(dark ? 45 : 225, dark ? 45 : 225, dark ? 50 : 230);
    doc.setLineWidth(0.25);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(dark ? 180 : 90, dark ? 180 : 90, dark ? 185 : 95);
    doc.text(
      `FUNMEDIA · BROCHURE & PROPOSAL  |  ${SITE_CONFIG.websiteUrl.replace('https://', '')}`,
      margin,
      pageHeight - 9.5,
    );

    doc.setFont('helvetica', 'normal');
    doc.text(
      `WhatsApp: ${SITE_CONFIG.whatsappDisplay}  ·  Page ${pageNum} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 9.5,
      { align: 'right' },
    );
  };

  const drawLightPageBanner = (kicker: string, title: string, rightLabel: string) => {
    doc.setFillColor(9, 9, 9);
    doc.rect(0, 0, pageWidth, 24, 'F');
    doc.setFillColor(255, 79, 23);
    doc.rect(0, 24, pageWidth, 1.2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(255, 79, 23);
    doc.text(kicker.toUpperCase(), margin, 9.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(195, 195, 202);
    doc.text(rightLabel.toUpperCase(), pageWidth - margin, 9.8, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(255, 255, 255);
    doc.text(title.toUpperCase(), margin, 18.2);
  };

  // =========================================================================
  // PAGE 1: COVER & EXECUTIVE OVERVIEW
  // =========================================================================
  doc.setFillColor(9, 9, 9);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top orange accent bar
  doc.setFillColor(255, 79, 23);
  doc.rect(0, 0, pageWidth, 6, 'F');

  // Header brand logo & ref
  if (logoAsset) {
    const logoH = 22;
    const logoW = logoH * logoAsset.aspect;
    doc.addImage(logoAsset.dataUrl, 'PNG', margin - 12, 12, logoW, logoH, undefined, 'FAST');
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text('funmedia', margin, 24);

    doc.setFontSize(8);
    doc.setTextColor(255, 79, 23);
    doc.text('CREATIVE & DIGITAL MARKETING AGENCY — NEPAL', margin, 30);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(170, 170, 175);
  doc.text(`REF: ${options.documentReference}`, pageWidth - margin, 23, { align: 'right' });
  doc.text(`DATE: ${options.issueDate}`, pageWidth - margin, 28, { align: 'right' });

  // Cover Hero Title Box
  doc.setDrawColor(45, 45, 50);
  doc.setLineWidth(0.3);
  doc.line(margin, 38, pageWidth - margin, 38);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 79, 23);
  doc.text('COMPANY BROCHURE & STRATEGIC PARTNERSHIP PROPOSAL', margin, 52);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(31);
  doc.setTextColor(255, 255, 255);
  doc.text('WE MAKE BRANDS', margin, 67);
  doc.text('IMPOSSIBLE TO', margin, 80);
  doc.setTextColor(255, 79, 23);
  doc.text('IGNORE.', margin, 93);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(200, 200, 205);
  const introParagraph = doc.splitTextToSize(
    'Funmedia is a full-service creative and digital marketing agency operating from Kathmandu and Pokhara, Nepal. We combine brand strategy, social media management, commercial video production, photography, creator partnerships, performance advertising, and modern web development under one roof.',
    contentWidth,
  );
  doc.text(introParagraph, margin, 106);

  // Prepared For Card
  doc.setFillColor(20, 20, 23);
  doc.setDrawColor(255, 79, 23);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, 128, contentWidth, 50, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 79, 23);
  doc.text('PREPARED EXCLUSIVELY FOR', margin + 8, 138);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(clientDisplay, margin + 8, 147);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(190, 190, 195);
  doc.text(`Attention: ${contactDisplay}   |   Sector: ${industryDisplay}`, margin + 8, 154);

  const objectiveLines = doc.splitTextToSize(
    `Objective: ${
      options.projectObjective.trim() ||
      'Build high-impact brand visibility, cinema-grade social content, and measurable customer enquiries across digital channels.'
    }`,
    contentWidth - 16,
  );
  doc.setFontSize(9);
  doc.setTextColor(225, 225, 230);
  doc.text(objectiveLines.slice(0, 3), margin + 8, 163);

  // Why Funmedia 5 Pillars
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 79, 23);
  doc.text('WHY BRANDS PARTNER WITH FUNMEDIA', margin, 192);

  let pillarY = 200;
  WHY_FUNMEDIA_STRENGTHS.forEach((item) => {
    doc.setFillColor(26, 26, 30);
    doc.roundedRect(margin, pillarY, contentWidth, 13.5, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 79, 23);
    doc.text(item.number, margin + 4, pillarY + 5.5);

    doc.setTextColor(255, 255, 255);
    doc.text(item.title.toUpperCase(), margin + 13, pillarY + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(185, 185, 192);
    const descLines = doc.splitTextToSize(item.description, contentWidth - 18);
    doc.text(descLines[0], margin + 13, pillarY + 10.5);

    pillarY += 15.5;
  });

  drawPageFooter(1, totalPages, true);

  // =========================================================================
  // PAGE 2: AGENCY CAPABILITIES, TAILORED SCOPE & PORTFOLIO CREDENTIALS
  // =========================================================================
  doc.addPage();
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top Header Strip
  drawLightPageBanner(
    '01 · Agency Capabilities & Scope',
    'Agency Capabilities & Proposed Scope of Work',
    clientDisplay,
  );

  // Complete 12 Services Overview Pill Grid
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 79, 23);
  doc.text('FULL-SERVICE AGENCY CAPABILITIES (12 CORE DISCIPLINES)', margin, 34);

  const colW = (contentWidth - 8) / 3;
  SERVICES.forEach((service, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = margin + col * (colW + 4);
    const y = 38 + row * 10.5;
    const isSelected = selectedServices.some((s) => s.slug === service.slug);

    if (isSelected) {
      doc.setFillColor(255, 244, 240);
      doc.setDrawColor(255, 79, 23);
    } else {
      doc.setFillColor(245, 245, 247);
      doc.setDrawColor(228, 228, 232);
    }
    doc.setLineWidth(0.25);
    doc.roundedRect(x, y, colW, 8.5, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(isSelected ? 255 : 110, isSelected ? 79 : 110, isSelected ? 23 : 115);
    doc.text(service.number, x + 2.5, y + 5.5);

    doc.setTextColor(9, 9, 9);
    doc.text(service.shortTitle, x + 8.5, y + 5.5);
  });

  // Tailored Scope Breakdown for Selected Services
  let scopeY = 84.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(9, 9, 9);
  doc.text(
    `RECOMMENDED SERVICE MODULES FOR ${clientDisplay.toUpperCase()} (${selectedServices.length} SELECTED)`,
    margin,
    scopeY,
  );

  scopeY += 3.5;
  const displayedScopeServices = selectedServices.slice(0, 6);
  const cardHeight = displayedScopeServices.length <= 4 ? 24 : 18.8;

  displayedScopeServices.forEach((service) => {
    doc.setFillColor(249, 250, 251);
    doc.setDrawColor(225, 225, 230);
    doc.setLineWidth(0.25);
    doc.roundedRect(margin, scopeY, contentWidth, cardHeight, 2, 2, 'FD');

    // Left orange stripe
    doc.setFillColor(255, 79, 23);
    doc.rect(margin, scopeY, 2.2, cardHeight, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(9, 9, 9);
    doc.text(`${service.number}  ${service.title.toUpperCase()}`, margin + 6, scopeY + 5.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(75, 75, 82);
    const overviewLine = doc.splitTextToSize(service.shortDescription, contentWidth - 12);
    doc.text(overviewLine[0], margin + 6, scopeY + 10.4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(255, 79, 23);
    const keyDeliverables = service.deliverables.slice(0, 3).join('   •   ');
    const delivLine = doc.splitTextToSize(`Deliverables: ${keyDeliverables}`, contentWidth - 12);
    doc.text(delivLine[0], margin + 6, scopeY + 15.6);

    scopeY += cardHeight + 2;
  });

  // Proven Portfolio Credentials Section (clears footer rule at y=283mm by >=15mm)
  const portfolioTopY = Math.max(scopeY + 4, 216);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 79, 23);
  doc.text('SELECTED PORTFOLIO & INDUSTRY CREDENTIALS ACROSS NEPAL', margin, portfolioTopY);

  const featuredProjects = PROJECTS.slice(0, 6);
  const projColW = (contentWidth - 6) / 2;
  featuredProjects.forEach((proj, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = margin + col * (projColW + 6);
    const y = portfolioTopY + 3.5 + row * 15;

    doc.setFillColor(9, 9, 9);
    doc.roundedRect(x, y, projColW, 13.2, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(proj.clientName.toUpperCase(), x + 4, y + 5.3);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(255, 79, 23);
    doc.text(proj.category.toUpperCase(), x + projColW - 4, y + 5.3, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(195, 195, 200);
    const summary = doc.splitTextToSize(proj.servicesProvided.join(' · '), projColW - 8);
    doc.text(summary[0], x + 4, y + 10.1);
  });

  drawPageFooter(2, totalPages, false);

  // =========================================================================
  // PAGES 3..(2 + portfolioPageCount): VISUAL PORTFOLIO — ALL WORK PHOTOS
  // =========================================================================
  const gridCols = 3;
  const gridGap = 4.5;
  const cellSize = (contentWidth - gridGap * (gridCols - 1)) / gridCols;
  const gridStartY = 34;

  for (let p = 0; p < portfolioPageCount; p++) {
    const pageNum = 3 + p;
    const startIdx = p * PHOTOS_PER_PAGE;
    const endIdx = Math.min(startIdx + PHOTOS_PER_PAGE, totalPhotos);

    doc.addPage();
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    // Top Header Strip
    drawLightPageBanner(
      '02 · Visual Portfolio Showcase',
      'Visual Portfolio — Our Works',
      `Works ${startIdx + 1}–${endIdx} of ${totalPhotos}`,
    );

    for (let i = startIdx; i < endIdx; i++) {
      const localIdx = i - startIdx;
      const col = localIdx % gridCols;
      const row = Math.floor(localIdx / gridCols);
      const x = margin + col * (cellSize + gridGap);
      const cellY = gridStartY + row * (cellSize + gridGap);

      const dataUrl = photoDataUrls[i];
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', x, cellY, cellSize, cellSize, undefined, 'FAST');
      } else {
        doc.setFillColor(244, 244, 245);
        doc.rect(x, cellY, cellSize, cellSize, 'F');
      }

      doc.setDrawColor(225, 225, 230);
      doc.setLineWidth(0.2);
      doc.rect(x, cellY, cellSize, cellSize);
    }

    drawPageFooter(pageNum, totalPages, false);
  }

  // =========================================================================
  // FINAL PAGE: METHODOLOGY, COMMERCIAL PROPOSAL, TIMELINE & SIGN-OFF
  // =========================================================================
  doc.addPage();
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top Header Strip
  drawLightPageBanner(
    '03 · Roadmap, Engagement Models & Sign-Off',
    'Execution Roadmap, Engagement Models & Next Steps',
    `REF: ${options.documentReference}`,
  );

  // 5-Step Process Methodology
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 79, 23);
  doc.text('OUR 5-STAGE EXECUTION METHODOLOGY', margin, 34);

  const stepW = (contentWidth - 8) / 5;
  PROCESS_STEPS.forEach((step, idx) => {
    const x = margin + idx * (stepW + 2);
    const y = 38;
    doc.setFillColor(245, 245, 247);
    doc.setDrawColor(225, 225, 230);
    doc.roundedRect(x, y, stepW, 25, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 79, 23);
    doc.text(step.number, x + 3, y + 5.5);

    doc.setFontSize(8);
    doc.setTextColor(9, 9, 9);
    doc.text(step.title, x + 3, y + 10.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(82, 82, 91);
    const stepLines = doc.splitTextToSize(step.description, stepW - 6);
    doc.text(stepLines.slice(0, 3), x + 3, y + 15);
  });

  // Engagement Models Comparison (no pricing)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 79, 23);
  doc.text('PARTNERSHIP ENGAGEMENT MODELS', margin, 73);

  let tierY = 77;
  PROPOSAL_TIERS.forEach((tier) => {
    const isChosen = tier.id === selectedTier.id;
    const boxH = 31;

    if (isChosen) {
      doc.setFillColor(9, 9, 9);
      doc.setDrawColor(255, 79, 23);
      doc.setLineWidth(0.6);
    } else {
      doc.setFillColor(248, 249, 250);
      doc.setDrawColor(225, 225, 230);
      doc.setLineWidth(0.25);
    }
    doc.roundedRect(margin, tierY, contentWidth, boxH, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(isChosen ? 255 : 9, isChosen ? 255 : 9, isChosen ? 255 : 9);
    doc.text(tier.name.toUpperCase(), margin + 5, tierY + 6.5);

    if (isChosen) {
      doc.setFillColor(255, 79, 23);
      doc.roundedRect(margin + 5, tierY + 8.5, 38, 4.8, 1, 1, 'F');
      doc.setFontSize(6.5);
      doc.setTextColor(255, 255, 255);
      doc.text('RECOMMENDED FOR YOU', margin + 7, tierY + 11.8);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(255, 79, 23);
    doc.text(tier.cadence, pageWidth - margin - 5, tierY + 6.5, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(isChosen ? 215 : 65, isChosen ? 215 : 65, isChosen ? 220 : 72);
    const bulletText = tier.deliverables.slice(0, 4).map((d) => `• ${d}`).join('    ');
    const wrappedBullets = doc.splitTextToSize(bulletText, contentWidth - 10);
    doc.text(wrappedBullets.slice(0, 3), margin + 5, tierY + 17.5);

    tierY += boxH + 3.5;
  });

  // Tailored Notes & Engagement Details
  const notesY = tierY + 2;
  doc.setFillColor(245, 245, 247);
  doc.setDrawColor(220, 220, 225);
  doc.roundedRect(margin, notesY, contentWidth, 30, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(9, 9, 9);
  doc.text(
    `PROPOSED TIMELINE & ENGAGEMENT NOTES  (TARGET DURATION: ${options.timeline.toUpperCase()})`,
    margin + 5,
    notesY + 6,
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(65, 65, 72);
  const notesBody =
    options.customNotes.trim() ||
    'Includes dedicated creative direction, bi-weekly strategy syncs, content shoot scheduling in Kathmandu/Pokhara, and transparent monthly KPI reporting.';
  const splitNotes = doc.splitTextToSize(notesBody, contentWidth - 10);
  doc.text(splitNotes.slice(0, 3), margin + 5, notesY + 12);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(255, 79, 23);
  doc.text(
    'Custom scope & commercial proposal prepared upon discovery briefing · Production teams in Kathmandu & Pokhara.',
    margin + 5,
    notesY + 26,
  );

  // Proposal Approval & Direct Contact Block
  const signY = notesY + 35;
  doc.setFillColor(9, 9, 9);
  doc.roundedRect(margin, signY, contentWidth, 42, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 79, 23);
  doc.text('READY TO KICK OFF? CONTACT & PROPOSAL ACCEPTANCE', margin + 6, signY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(225, 225, 230);
  doc.text(`WhatsApp Enquiries: ${SITE_CONFIG.whatsappDisplay}`, margin + 6, signY + 15);
  doc.text(`Email: ${SITE_CONFIG.email}   |   Web: ${SITE_CONFIG.websiteUrl}`, margin + 6, signY + 20.5);
  doc.text(
    'Kathmandu Office: Uttardhoka, Lazimpat   |   Pokhara Office: Damside, Pokhara',
    margin + 6,
    signY + 26,
  );

  // Signature lines
  doc.setDrawColor(90, 90, 95);
  doc.line(margin + 6, signY + 35, margin + 78, signY + 35);
  doc.line(margin + 98, signY + 35, pageWidth - margin - 6, signY + 35);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(170, 170, 175);
  doc.text('FOR FUNMEDIA (AUTHORIZED SIGNATORY)', margin + 6, signY + 39);
  doc.text(`FOR ${clientDisplay.toUpperCase()} (CLIENT ACCEPTANCE)`, margin + 98, signY + 39);

  drawPageFooter(totalPages, totalPages, false);

  const fileSlug = sanitizeFileSlug(options.clientName);
  doc.save(`Funmedia-Brochure-Proposal-${fileSlug}.pdf`);
}
