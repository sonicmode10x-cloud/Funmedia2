import { jsPDF } from 'jspdf';
import { SITE_CONFIG } from '../data/site';
import {
  THAMEL_CARNIVAL_IMAGES,
  THAMEL_CARNIVAL_PROPOSAL,
  type StageKey,
} from '../data/thamelCarnivalProposal';

// A4 Landscape dimensions (297mm × 210mm) for international festival presentation
const PAGE_W = 297;
const PAGE_H = 210;
const MARGIN = 14;
const CONTENT_W = PAGE_W - MARGIN * 2;

export const THAMEL_CARNIVAL_PROPOSAL_TOTAL_PAGES = 22;

type Rgb = readonly [number, number, number];

const C = {
  charcoalDark: [11, 10, 9] as Rgb,
  charcoalSurface: [22, 19, 17] as Rgb,
  charcoalCard: [30, 26, 23] as Rgb,
  amber: [245, 158, 11] as Rgb,
  amberDeep: [180, 83, 9] as Rgb,
  gold: [251, 191, 36] as Rgb,
  goldSoft: [253, 230, 138] as Rgb,
  crimson: [220, 38, 38] as Rgb,
  crimsonSoft: [252, 165, 165] as Rgb,
  white: [255, 255, 255] as Rgb,
  warmPaper: [250, 248, 244] as Rgb,
  softSurface: [243, 239, 232] as Rgb,
  ink: [24, 20, 18] as Rgb,
  mutedDark: [87, 83, 78] as Rgb,
  mutedLight: [186, 179, 172] as Rgb,
  hairline: [224, 218, 209] as Rgb,
  darkRule: [52, 45, 40] as Rgb,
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

function loadJpegDataUrl(src: string, outW = 960, outH = 540): Promise<string | null> {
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
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#0B0A09';
        ctx.fillRect(0, 0, outW, outH);

        const targetAspect = outW / outH;
        const imgAspect = w / h;
        let sx = 0;
        let sy = 0;
        let sw = w;
        let sh = h;
        if (imgAspect > targetAspect) {
          sw = h * targetAspect;
          sx = (w - sw) / 2;
        } else {
          sh = w / targetAspect;
          sy = (h - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function loadCoverWithScrimDataUrl(src: string): Promise<string | null> {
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
        const outW = 1280;
        const outH = 905;
        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        const targetAspect = outW / outH;
        const imgAspect = w / h;
        let sx = 0;
        let sy = 0;
        let sw = w;
        let sh = h;
        if (imgAspect > targetAspect) {
          sw = h * targetAspect;
          sx = (w - sw) / 2;
        } else {
          sh = w / targetAspect;
          sy = (h - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

        // Dark charcoal directional scrim for high-contrast editorial typography
        const grad = ctx.createLinearGradient(0, 0, outW, 0);
        grad.addColorStop(0, 'rgba(11, 10, 9, 0.94)');
        grad.addColorStop(0.55, 'rgba(11, 10, 9, 0.80)');
        grad.addColorStop(1, 'rgba(11, 10, 9, 0.45)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, outW, outH);

        const bottomGrad = ctx.createLinearGradient(0, outH * 0.65, 0, outH);
        bottomGrad.addColorStop(0, 'rgba(11, 10, 9, 0)');
        bottomGrad.addColorStop(1, 'rgba(11, 10, 9, 0.92)');
        ctx.fillStyle = bottomGrad;
        ctx.fillRect(0, 0, outW, outH);

        resolve(canvas.toDataURL('image/jpeg', 0.86));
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
        const scale = Math.min(1, 600 / w);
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

function drawFooter(doc: jsPDF, pageNum: number, dark = false) {
  const y = PAGE_H - 9;
  setDraw(doc, dark ? C.darkRule : C.hairline);
  doc.setLineWidth(0.25);
  doc.line(MARGIN, y - 4.2, PAGE_W - MARGIN, y - 4.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  setText(doc, dark ? C.mutedLight : C.mutedDark);
  doc.text(
    `THAMEL CARNIVAL  ·  ${THAMEL_CARNIVAL_PROPOSAL.solidarityTheme.toUpperCase()}  ·  REF: ${THAMEL_CARNIVAL_PROPOSAL.referenceId}`,
    MARGIN,
    y,
  );
  doc.text(
    `Prepared by Funmedia Nepal  ·  Page ${String(pageNum).padStart(2, '0')} / ${THAMEL_CARNIVAL_PROPOSAL_TOTAL_PAGES}`,
    PAGE_W - MARGIN,
    y,
    { align: 'right' },
  );
}

function drawHeader(
  doc: jsPDF,
  sectionKicker: string,
  title: string,
  rightTag: string,
  dark = false,
  accent: Rgb = C.amber,
) {
  setFill(doc, dark ? C.charcoalDark : C.warmPaper);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

  setFill(doc, C.charcoalDark);
  doc.rect(0, 0, PAGE_W, 21, 'F');

  setFill(doc, accent);
  doc.rect(0, 21, PAGE_W, 1.1, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  setText(doc, accent);
  doc.text(sectionKicker.toUpperCase(), MARGIN, 8.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  setText(doc, C.mutedLight);
  doc.text(rightTag, PAGE_W - MARGIN, 8.2, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.2);
  setText(doc, C.white);
  doc.text(title.toUpperCase(), MARGIN, 16);
}

function fitTextFontSize(doc: jsPDF, text: string, maxW: number, startSize: number, minSize = 4.2) {
  let size = startSize;
  doc.setFontSize(size);
  while (size > minSize && doc.getTextWidth(text) > maxW) {
    size -= 0.2;
    doc.setFontSize(size);
  }
}

function drawStageSchematicVector(
  doc: jsPDF,
  stage: StageKey,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  setFill(doc, [15, 13, 12]);
  doc.roundedRect(x, y, w, h, 2, 2, 'F');
  setDraw(doc, C.darkRule);
  doc.setLineWidth(0.3);
  doc.roundedRect(x, y, w, h, 2, 2);

  const cx = x + w / 2;
  const compact = w < 70;
  const padX = compact ? 5 : 14;
  const topLabelSize = compact ? 4.8 : 6.5;
  const botLabelSize = compact ? 4.6 : 6.3;

  if (stage === 'himalayan') {
    setDraw(doc, C.amber);
    doc.setLineWidth(compact ? 0.38 : 0.5);
    doc.rect(x + padX, y + (compact ? 7 : 12), w - padX * 2, compact ? 2.5 : 4);
    doc.line(x + padX - 1.5, y + (compact ? 7 : 12), cx, y + (compact ? 3 : 5));
    doc.line(cx, y + (compact ? 3 : 5), x + w - padX + 1.5, y + (compact ? 7 : 12));
    setFill(doc, C.charcoalCard);
    const towerW = compact ? 2.2 : 4;
    doc.rect(x + padX, y + (compact ? 9.5 : 16), towerW, h - (compact ? 17 : 28), 'FD');
    doc.rect(x + w - padX - towerW, y + (compact ? 9.5 : 16), towerW, h - (compact ? 17 : 28), 'FD');
    const wingW = compact ? 6 : 14;
    const ledW = compact ? 16 : 44;
    const boxY = compact ? y + 11 : y + 19;
    const boxH = compact ? 10 : 24;
    setDraw(doc, C.crimson);
    doc.rect(x + padX + towerW + 1.5, boxY, wingW, boxH);
    doc.rect(x + w - padX - towerW - 1.5 - wingW, boxY, wingW, boxH);
    setDraw(doc, C.amber);
    doc.rect(cx - ledW / 2, boxY - 0.5, ledW, boxH + 1);
    setFill(doc, [36, 28, 22]);
    doc.rect(x + padX - 1.5, y + h - (compact ? 9 : 14), w - (padX - 1.5) * 2, compact ? 3.5 : 6, 'FD');

    const topTxt = compact ? '7.5M LED + DUAL IMAG' : '7.5M × 4.5M CENTRE LED WALL + DUAL IMAG WINGS';
    const botTxt = compact ? '16M TRUSS · LINE-ARRAY PA' : '16M × 10M BOX TRUSS · LINE-ARRAY PA · MOJO PIT';
    doc.setFont('helvetica', 'bold');
    setText(doc, C.goldSoft);
    fitTextFontSize(doc, topTxt, w - 4, topLabelSize);
    doc.text(topTxt, cx, compact ? y + 17.2 : y + 32, { align: 'center' });
    setText(doc, C.mutedLight);
    fitTextFontSize(doc, botTxt, w - 4, botLabelSize);
    doc.text(botTxt, cx, y + h - 2.6, { align: 'center' });
  } else if (stage === 'heritage') {
    const tPad = compact ? 7 : 22;
    const bPad = compact ? 4.5 : 14;
    const roofY1 = compact ? 9 : 16;
    const roofY2 = compact ? 13 : 23;
    setDraw(doc, C.crimson);
    doc.setLineWidth(compact ? 0.38 : 0.5);
    doc.line(x + tPad, y + roofY1, cx, y + (compact ? 3.5 : 6));
    doc.line(cx, y + (compact ? 3.5 : 6), x + w - tPad, y + roofY1);
    setDraw(doc, C.amber);
    doc.line(x + bPad, y + roofY2, cx, y + (compact ? 7 : 12));
    doc.line(cx, y + (compact ? 7 : 12), x + w - bPad, y + roofY2);
    const colW = compact ? 2.2 : 4.5;
    doc.rect(x + tPad, y + roofY2, colW, h - (compact ? 21 : 36));
    doc.rect(x + w - tPad - colW, y + roofY2, colW, h - (compact ? 21 : 36));
    doc.circle(cx, y + (compact ? 16 : 26), compact ? 3 : 5.5);
    setFill(doc, [44, 22, 18]);
    doc.rect(x + bPad, y + h - (compact ? 9 : 14), w - bPad * 2, compact ? 3.5 : 6, 'FD');

    const topTxt = compact ? 'NEWARI PROSCENIUM' : 'NEWARI TIMBER PROSCENIUM & MARLEY DANCE DECK';
    const botTxt = compact ? '10M×8M FOLK DANCE DECK' : '10M × 8M STAGE · TRADITIONAL INSTRUMENT MICING';
    doc.setFont('helvetica', 'bold');
    setText(doc, C.goldSoft);
    fitTextFontSize(doc, topTxt, w - 4, topLabelSize);
    doc.text(topTxt, cx, compact ? y + 21.5 : y + 40, { align: 'center' });
    setText(doc, C.mutedLight);
    fitTextFontSize(doc, botTxt, w - 4, botLabelSize);
    doc.text(botTxt, cx, y + h - 2.6, { align: 'center' });
  } else if (stage === 'electronic') {
    const oPad = compact ? 6 : 18;
    const iPad = compact ? 9.5 : 26;
    setDraw(doc, C.amber);
    doc.setLineWidth(compact ? 0.35 : 0.45);
    doc.rect(x + oPad, y + (compact ? 5 : 9), w - oPad * 2, h - (compact ? 12 : 22));
    setDraw(doc, C.crimson);
    doc.rect(x + iPad, y + (compact ? 8 : 14), w - iPad * 2, h - (compact ? 17 : 28));
    setFill(doc, [32, 24, 18]);
    const deckW = compact ? 16 : 36;
    const deckH = compact ? 6 : 11;
    doc.rect(cx - deckW / 2, y + h - (compact ? 14 : 25), deckW, deckH, 'FD');
    setDraw(doc, C.amber);
    const bars = compact ? [10, 13, 16] : [18, 23, 28];
    const barHalf = compact ? 10 : 24;
    bars.forEach((off) => {
      doc.line(cx - barHalf, y + off, cx + barHalf, y + off);
    });

    const topTxt = compact ? 'DJ CONSOLE · LED' : 'ELEVATED DJ CONSOLE · LED MONOLITHS';
    const botTxt = compact ? '4-PT CLUB PA · BAFFLED' : '4-POINT CLUB PA · DIRECTIONAL ACOUSTIC BAFFLING';
    doc.setFont('helvetica', 'bold');
    setText(doc, C.goldSoft);
    fitTextFontSize(doc, topTxt, w - 4, topLabelSize);
    doc.text(topTxt, cx, y + h - (compact ? 10.2 : 18), { align: 'center' });
    setText(doc, C.mutedLight);
    fitTextFontSize(doc, botTxt, w - 4, botLabelSize);
    doc.text(botTxt, cx, y + h - 2.6, { align: 'center' });
  } else if (stage === 'acoustic') {
    const pPad = compact ? 6 : 20;
    const cPad = compact ? 7.5 : 23;
    setDraw(doc, C.amber);
    doc.setLineWidth(compact ? 0.42 : 0.6);
    doc.line(x + pPad, y + (compact ? 8 : 14), x + w - pPad, y + (compact ? 8 : 14));
    doc.rect(x + cPad, y + (compact ? 8 : 14), compact ? 1.8 : 3, h - (compact ? 17 : 28));
    doc.rect(x + w - cPad - (compact ? 1.8 : 3), y + (compact ? 8 : 14), compact ? 1.8 : 3, h - (compact ? 17 : 28));
    const lanternCount = compact ? 4 : 5;
    for (let li = 0; li < lanternCount; li += 1) {
      const lx = x + cPad + 5 + li * ((w - (cPad + 5) * 2) / Math.max(lanternCount - 1, 1));
      setFill(doc, C.gold);
      doc.circle(lx, y + (compact ? 12.5 : 22) + (li % 2), compact ? 1 : 1.6, 'F');
    }
    setFill(doc, [48, 28, 16]);
    doc.rect(x + pPad - 1, y + h - (compact ? 9 : 15), w - (pPad - 1) * 2, compact ? 3.5 : 5, 'FD');

    const topTxt = compact ? 'TIMBER PAVILION' : 'TIMBER LATTICE PAVILION · LOKTA LANTERNS';
    const botTxt = compact ? '8M×6M WOOD DECK' : '8M × 6M WOOD DECK · DHAKA RUG FLOOR SEATING';
    doc.setFont('helvetica', 'bold');
    setText(doc, C.goldSoft);
    fitTextFontSize(doc, topTxt, w - 4, topLabelSize);
    doc.text(topTxt, cx, compact ? y + 20 : y + 36, { align: 'center' });
    setText(doc, C.mutedLight);
    fitTextFontSize(doc, botTxt, w - 4, botLabelSize);
    doc.text(botTxt, cx, y + h - 2.6, { align: 'center' });
  } else {
    const oPad = compact ? 5 : 14;
    const wPad = compact ? 6.5 : 17;
    const wingW = compact ? 6.5 : 18;
    setDraw(doc, C.crimson);
    doc.setLineWidth(compact ? 0.38 : 0.5);
    doc.rect(x + oPad, y + (compact ? 5.5 : 10), w - oPad * 2, h - (compact ? 15 : 28));
    setDraw(doc, C.amber);
    doc.rect(x + wPad, y + (compact ? 7 : 13), wingW, h - (compact ? 19 : 34));
    doc.rect(x + w - wPad - wingW, y + (compact ? 7 : 13), wingW, h - (compact ? 19 : 34));
    setFill(doc, [42, 20, 22]);
    const mcW = compact ? 16 : 44;
    const mcH = compact ? 6 : 11;
    doc.rect(cx - mcW / 2, y + h - (compact ? 16 : 29), mcW, mcH, 'FD');
    setDraw(doc, C.crimson);
    doc.ellipse(cx, y + h - (compact ? 7 : 11), compact ? 12 : 30, compact ? 2.4 : 5);

    const topTxt = compact ? 'MC + GRAFFITI WINGS' : 'MC DECK + LIVE GRAFFITI WINGS';
    const botTxt = compact ? '8M×8M CYPHER FLOOR' : '8M × 8M GROUND DANCE CYPHER FLOOR · 6× WIRELESS MICS';
    doc.setFont('helvetica', 'bold');
    setText(doc, C.goldSoft);
    fitTextFontSize(doc, topTxt, w - 4, topLabelSize);
    doc.text(topTxt, cx, y + h - (compact ? 12.2 : 22.5), { align: 'center' });
    setText(doc, C.mutedLight);
    fitTextFontSize(doc, botTxt, w - 4, botLabelSize);
    doc.text(botTxt, cx, y + h - 2.6, { align: 'center' });
  }
}

export async function downloadThamelCarnivalProposalPdf(
  onProgress?: (loaded: number, total: number) => void,
): Promise<void> {
  const imageSources = [
    THAMEL_CARNIVAL_IMAGES.cover,
    THAMEL_CARNIVAL_IMAGES.himalayanStage,
    THAMEL_CARNIVAL_IMAGES.heritageStage,
    THAMEL_CARNIVAL_IMAGES.electronicStage,
    THAMEL_CARNIVAL_IMAGES.acousticStage,
    THAMEL_CARNIVAL_IMAGES.foodMarket,
  ];
  const totalImages = imageSources.length;
  let loaded = 0;
  const track = <T,>(p: Promise<T>): Promise<T> =>
    p.then((res) => {
      loaded += 1;
      onProgress?.(loaded, totalImages);
      return res;
    });

  const [logoAsset, coverScrim, himalayanImg, heritageImg, electronicImg, acousticImg, foodImg] =
    await Promise.all([
      loadPngDataUrl(SITE_CONFIG.logoUrl),
      track(loadCoverWithScrimDataUrl(THAMEL_CARNIVAL_IMAGES.cover)),
      track(loadJpegDataUrl(THAMEL_CARNIVAL_IMAGES.himalayanStage, 960, 540)),
      track(loadJpegDataUrl(THAMEL_CARNIVAL_IMAGES.heritageStage, 960, 540)),
      track(loadJpegDataUrl(THAMEL_CARNIVAL_IMAGES.electronicStage, 960, 540)),
      track(loadJpegDataUrl(THAMEL_CARNIVAL_IMAGES.acousticStage, 960, 540)),
      track(loadJpegDataUrl(THAMEL_CARNIVAL_IMAGES.foodMarket, 1120, 480)),
    ]);

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const data = THAMEL_CARNIVAL_PROPOSAL;
  let page = 1;

  // =========================================================================
  // PAGE 01: COVER PAGE
  // =========================================================================
  setFill(doc, C.charcoalDark);
  doc.rect(0, 0, PAGE_W, PAGE_H, 'F');
  if (coverScrim) {
    doc.addImage(coverScrim, 'JPEG', 0, 0, PAGE_W, PAGE_H, undefined, 'FAST');
  }

  setFill(doc, C.amber);
  doc.rect(0, 0, PAGE_W, 3.2, 'F');
  setFill(doc, C.crimson);
  doc.rect(0, 3.2, PAGE_W, 1.1, 'F');

  if (logoAsset) {
    const lh = 16;
    doc.addImage(logoAsset.dataUrl, 'PNG', MARGIN - 6, 11, lh * logoAsset.aspect, lh, undefined, 'FAST');
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    setText(doc, C.white);
    doc.text('FUNMEDIA NEPAL', MARGIN, 21);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.goldSoft);
  doc.text('GOVERNMENT-SUPPORTED TOURISM & CULTURAL FESTIVAL PROPOSAL', PAGE_W - MARGIN, 17, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  setText(doc, C.mutedLight);
  doc.text(`REFERENCE: ${data.referenceId}  ·  ${data.location.toUpperCase()}`, PAGE_W - MARGIN, 22, {
    align: 'right',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setText(doc, C.crimsonSoft);
  doc.text(data.solidarityTheme.toUpperCase(), MARGIN, 52);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(42);
  setText(doc, C.white);
  doc.text(data.eventName, MARGIN, 70);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  setText(doc, C.amber);
  doc.text(data.mainObjective.toUpperCase(), MARGIN, 81);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setText(doc, C.goldSoft);
  doc.text(data.tagline, MARGIN, 91);

  // Key Highlight Strip on Cover
  const coverStats = [
    ['PROPOSED GOVT FUNDING', data.fundingHeadline, '100% Operational Grant'],
    ['FESTIVAL FORMAT', '5 STAGES · 2 DAYS', 'Free Public Access'],
    ['TARGET ATTENDANCE', '20,000–30,000', 'Planning Target'],
    ['TOTAL ECONOMIC VALUE', 'NPR 2.40 CRORE', 'Gov + Commercial Track'],
  ];
  const statW = (CONTENT_W - 12) / 4;
  coverStats.forEach(([kicker, val, sub], idx) => {
    const sx = MARGIN + idx * (statW + 4);
    const sy = 112;
    setFill(doc, [18, 15, 14]);
    doc.roundedRect(sx, sy, statW, 25, 2, 2, 'F');
    setDraw(doc, idx === 0 ? C.amber : C.darkRule);
    doc.setLineWidth(0.4);
    doc.roundedRect(sx, sy, statW, 25, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    setText(doc, C.amber);
    doc.text(kicker, sx + 4, sy + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    setText(doc, C.white);
    doc.text(val, sx + 4, sy + 14.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    setText(doc, C.mutedLight);
    doc.text(sub, sx + 4, sy + 20.5);
  });

  // Institutional Recipients Band
  setFill(doc, [16, 13, 12]);
  doc.roundedRect(MARGIN, 149, CONTENT_W, 40, 2, 2, 'F');
  setDraw(doc, C.darkRule);
  doc.roundedRect(MARGIN, 149, CONTENT_W, 40, 2, 2);
  setFill(doc, C.crimson);
  doc.rect(MARGIN, 149, CONTENT_W, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  setText(doc, C.amber);
  doc.text('PRESENTED FOR FORMAL CONSIDERATION TO', MARGIN + 6, 158);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  setText(doc, C.white);
  const sh1 = doc.splitTextToSize(data.stakeholders.slice(0, 3).join('   ·   '), CONTENT_W - 12);
  doc.text(sh1, MARGIN + 6, 165.5, { lineHeightFactor: 1.25 });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.mutedLight);
  const sh2 = doc.splitTextToSize(data.stakeholders.slice(3).join('   ·   '), CONTENT_W - 12);
  doc.text(sh2, MARGIN + 6, 173, { lineHeightFactor: 1.25 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  setText(doc, C.goldSoft);
  doc.text(
    `Prepared by: ${data.preparedBy}  ·  ${SITE_CONFIG.email}  ·  ${SITE_CONFIG.whatsappDisplay}`,
    MARGIN + 6,
    183.5,
  );

  drawFooter(doc, page, true);

  // =========================================================================
  // PAGE 02: EXECUTIVE SUMMARY
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 02 · Executive Summary',
    'Transforming Thamel Into an International Cultural Landmark',
    'Civic Solidarity & Tourism Mandate',
  );

  let y = 31;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.4);
  setText(doc, C.ink);
  const leadLines = doc.splitTextToSize(data.executiveSummary.lead, CONTENT_W);
  doc.text(leadLines, MARGIN, y, { lineHeightFactor: 1.38 });
  y += leadLines.length * 5.2 + 3.2;

  data.executiveSummary.paragraphs.forEach((p) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    setText(doc, C.mutedDark);
    const lines = doc.splitTextToSize(p, CONTENT_W);
    doc.text(lines, MARGIN, y, { lineHeightFactor: 1.4 });
    y += lines.length * 4.2 + 2.8;
  });

  y += 2;
  const pilW = (CONTENT_W - 6) / 2;
  const pilH = 30;
  data.executiveSummary.strategicPillars.forEach((pil, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = MARGIN + col * (pilW + 6);
    const py = y + row * (pilH + 4);

    setFill(doc, C.softSurface);
    doc.roundedRect(px, py, pilW, pilH, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(px, py, pilW, pilH, 2, 2);
    setFill(doc, idx % 2 === 0 ? C.amber : C.crimson);
    doc.rect(px, py, pilW, 1.4, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.6);
    setText(doc, C.ink);
    doc.text(`0${idx + 1}.  ${pil.title.toUpperCase()}`, px + 5, py + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.4);
    setText(doc, C.mutedDark);
    const dLines = doc.splitTextToSize(pil.detail, pilW - 10);
    doc.text(dLines, px + 5, py + 14.5, { lineHeightFactor: 1.32 });
  });

  const visY = Math.min(y + 2 * pilH + 8, 170);
  setFill(doc, C.charcoalDark);
  doc.roundedRect(MARGIN, visY, CONTENT_W, 20, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.amber);
  doc.text('LONG-TERM STRATEGIC VISION', MARGIN + 6, visY + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  setText(doc, C.white);
  const visLines = doc.splitTextToSize(
    'Establish THAMEL CARNIVAL as an annual flagship international cultural and tourism festival placing Kathmandu on the global event calendar.',
    CONTENT_W - 12,
  );
  doc.text(visLines, MARGIN + 6, visY + 13.5, { lineHeightFactor: 1.25 });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 03: EVENT OVERVIEW
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 03 · Event Overview',
    'Festival Parameters & Institutional Snapshot',
    'Official Event Fact Sheet',
  );

  const tblW = 178;
  const sideX = MARGIN + tblW + 8;
  const sideW = CONTENT_W - tblW - 8;

  y = 30;
  setFill(doc, C.charcoalDark);
  doc.rect(MARGIN, y, tblW, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.amber);
  doc.text('PARTICULARS', MARGIN + 4, y + 5.7);
  doc.text('PROPOSED FESTIVAL DETAILS', MARGIN + 60, y + 5.7);
  y += 8.5;

  data.eventOverview.forEach((row, idx) => {
    const rowH = 12.2;
    if (idx % 2 === 1) {
      setFill(doc, C.softSurface);
      doc.rect(MARGIN, y, tblW, rowH, 'F');
    } else {
      setFill(doc, C.white);
      doc.rect(MARGIN, y, tblW, rowH, 'F');
    }
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, MARGIN + tblW, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    setText(doc, C.ink);
    doc.text(row.particulars, MARGIN + 4, y + 7.6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    setText(doc, C.mutedDark);
    const detLines = doc.splitTextToSize(row.details, tblW - 64);
    doc.text(detLines, MARGIN + 60, detLines.length > 1 ? y + 4.7 : y + 7.5, { lineHeightFactor: 1.2 });
    y += rowH;
  });

  // Right Side Summary Callouts
  setFill(doc, C.charcoalDark);
  doc.roundedRect(sideX, 30, sideW, 92, 2.5, 2.5, 'F');
  setFill(doc, C.amber);
  doc.rect(sideX, 30, sideW, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.amber);
  doc.text('PUBLIC ACCESS & CAPACITY POLICY', sideX + 6, 40);

  const policyNotes = [
    ['Free Entry Mandate', 'Open to all domestic citizens and international visitors with zero ticket barrier.'],
    ['Target Attendance', '20,000–30,000 unique visitors across two festival days.'],
    ['Governance Caveat', 'Attendance is a planning target subject to engineered site capacity, crowd management, and KMC clearances.'],
  ];
  let sy = 49;
  policyNotes.forEach(([h, b]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setText(doc, C.white);
    doc.text(h, sideX + 6, sy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, C.mutedLight);
    const bl = doc.splitTextToSize(b, sideW - 12);
    doc.text(bl, sideX + 6, sy + 4.5, { lineHeightFactor: 1.32 });
    sy += bl.length * 3.8 + 9;
  });

  setFill(doc, C.softSurface);
  doc.roundedRect(sideX, 128, sideW, 56, 2.5, 2.5, 'F');
  setDraw(doc, C.crimson);
  doc.roundedRect(sideX, 128, sideW, 56, 2.5, 2.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.crimson);
  doc.text('ZENZ PROTEST SOLIDARITY NOTE', sideX + 6, 137);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.ink);
  const solLines = doc.splitTextToSize(
    'Thamel Carnival pairs tourism & cultural showcase with peaceful artistic expression, spoken word, and mural walls in solidarity with the Zenz protest.',
    sideW - 12,
  );
  doc.text(solLines, sideX + 6, 144, { lineHeightFactor: 1.4 });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 04: FIVE-STAGE ARCHITECTURE OVERVIEW
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 04 · Five-Stage Festival Concept',
    'One Thamel · Five Curated Performance Destinations',
    'Stages 01 – 05 Master Matrix',
    true,
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  setText(doc, C.mutedLight);
  const introStageLines = doc.splitTextToSize(
    'Each stage operates with a distinct sonic identity, cultural mission, spatial footprint, and curated artist roster to prevent crowd congestion and maximize dwell time across Thamel.',
    CONTENT_W,
  );
  doc.text(introStageLines, MARGIN, 30, { lineHeightFactor: 1.3 });

  const stCardW = (CONTENT_W - 16) / 5;
  const stCardY = 39;
  const stCardH = 149;
  data.stages.forEach((st, idx) => {
    const cx = MARGIN + idx * (stCardW + 4);
    setFill(doc, C.charcoalSurface);
    doc.roundedRect(cx, stCardY, stCardW, stCardH, 2.5, 2.5, 'F');
    setDraw(doc, C.darkRule);
    doc.roundedRect(cx, stCardY, stCardW, stCardH, 2.5, 2.5);
    setFill(doc, idx % 2 === 0 ? C.amber : C.crimson);
    doc.rect(cx, stCardY, stCardW, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setText(doc, idx % 2 === 0 ? C.amber : C.crimsonSoft);
    doc.text(st.number.toUpperCase(), cx + 4, stCardY + 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    setText(doc, C.white);
    const nLines = doc.splitTextToSize(st.name.toUpperCase(), stCardW - 8).slice(0, 2);
    doc.text(nLines, cx + 4, stCardY + 13.5, { lineHeightFactor: 1.18 });

    const subTop = stCardY + 13.5 + nLines.length * 3.6 + 1.4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    setText(doc, C.goldSoft);
    const sLines = doc.splitTextToSize(st.subtitle, stCardW - 8).slice(0, 2);
    doc.text(sLines, cx + 4, subTop, { lineHeightFactor: 1.2 });

    drawStageSchematicVector(doc, st.id, cx + 3, stCardY + 34, stCardW - 6, 35);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    setText(doc, C.amber);
    doc.text('KEY PROGRAMMING', cx + 4, stCardY + 75.5);

    let py = stCardY + 81;
    st.programming.slice(0, 3).forEach((item) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      setText(doc, C.mutedLight);
      const pLines = doc.splitTextToSize(`• ${item}`, stCardW - 8).slice(0, 2);
      if (py + pLines.length * 3.1 <= stCardY + 121.5) {
        doc.text(pLines, cx + 4, py, { lineHeightFactor: 1.22 });
        py += pLines.length * 3.1 + 1.8;
      }
    });

    setDraw(doc, C.darkRule);
    doc.line(cx + 4, stCardY + 123, cx + stCardW - 4, stCardY + 123);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.7);
    setText(doc, C.amber);
    doc.text('EST. ZONE CAPACITY', cx + 4, stCardY + 129);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    setText(doc, C.white);
    const capL = doc.splitTextToSize(st.capacityEstimate, stCardW - 8);
    doc.text(capL, cx + 4, stCardY + 134, { lineHeightFactor: 1.22 });
  });

  drawFooter(doc, page, true);

  // =========================================================================
  // PAGES 05 – 09: DEEP DIVE ON STAGES 1 TO 5
  // =========================================================================
  const stageImages: Record<StageKey, string | null> = {
    himalayan: himalayanImg,
    heritage: heritageImg,
    electronic: electronicImg,
    acoustic: acousticImg,
    street: null,
  };

  data.stages.forEach((st, sIdx) => {
    doc.addPage();
    page += 1;
    drawHeader(
      doc,
      `Section 05 · ${st.number} Specification`,
      `${st.number}: ${st.name}`,
      `${st.operatingWindow}  ·  ${st.capacityEstimate}`,
      true,
      sIdx % 2 === 0 ? C.amber : C.crimson,
    );

    const leftX = MARGIN;
    const leftW = 124;
    const rightX = MARGIN + leftW + 8;
    const rightW = CONTENT_W - leftW - 8;

    const photo = stageImages[st.id];
    if (photo) {
      doc.addImage(photo, 'JPEG', leftX, 29, leftW, 70, undefined, 'FAST');
      setDraw(doc, C.darkRule);
      doc.rect(leftX, 29, leftW, 70);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      setText(doc, C.amber);
      doc.text('ARCHITECTURAL ELEVATION & RIG SCHEMATIC', leftX, 107);
      drawStageSchematicVector(doc, st.id, leftX, 110, leftW, 72);
    } else {
      // Stage 5: Large custom street-culture vector blueprint + visual identity panel
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      setText(doc, C.crimsonSoft);
      doc.text('ARCHITECTURAL STREET STAGE & CYPHER SCHEMATIC', leftX, 33);
      drawStageSchematicVector(doc, st.id, leftX, 36, leftW, 92);

      setFill(doc, C.charcoalSurface);
      doc.roundedRect(leftX, 134, leftW, 48, 2, 2, 'F');
      setDraw(doc, C.crimson);
      doc.roundedRect(leftX, 134, leftW, 48, 2, 2);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      setText(doc, C.amber);
      doc.text('SOLIDARITY & YOUTH EXPRESSION MANDATE', leftX + 5, 143);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      setText(doc, C.mutedLight);
      const noteL = doc.splitTextToSize(
        'Anchored beside the Art & Solidarity Zone, Stage 5 empowers youth voices, spoken-word solidarity with the Zenz protest, street dance cyphers, and live aerosol murals within a safe municipal framework.',
        leftW - 10,
      );
      doc.text(noteL, leftX + 5, 150, { lineHeightFactor: 1.4 });
    }

    let ry = 29.5;
    const blocks: Array<[string, string | readonly string[]]> = [
      ['STAGE IDENTITY', st.identity],
      ['VISUAL & SCENIC REFERENCE', st.visualReference],
      ['PROGRAMMING STRATEGY', st.programming],
      ['TARGET AUDIENCE PROFILE', st.audienceProfile],
      ['TECHNICAL & PRODUCTION REQUIREMENTS', st.productionRequirements],
    ];

    blocks.forEach(([label, content]) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      setText(doc, C.amber);
      doc.text(label, rightX, ry);
      ry += 4;

      if (typeof content === 'string') {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.1);
        setText(doc, C.white);
        const lines = doc.splitTextToSize(content, rightW);
        doc.text(lines, rightX, ry, { lineHeightFactor: 1.3 });
        ry += lines.length * 3.7 + 3.6;
      } else {
        content.forEach((bullet) => {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.9);
          setText(doc, C.mutedLight);
          const lines = doc.splitTextToSize(`•  ${bullet}`, rightW);
          doc.text(lines, rightX, ry, { lineHeightFactor: 1.25 });
          ry += lines.length * 3.45 + 1.1;
        });
        ry += 2.4;
      }
    });

    drawFooter(doc, page, true);
  });

  // =========================================================================
  // PAGE 10: ADDITIONAL CARNIVAL EXPERIENCES
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 06 · Additional Carnival Experiences',
    'Culinary, Artisan, Tourism, Art & Brand Activation Zones',
    'Precinct-Wide Economic Participation',
  );

  if (foodImg) {
    doc.addImage(foodImg, 'JPEG', MARGIN, 26, CONTENT_W, 37, undefined, 'FAST');
    setFill(doc, [11, 10, 9]);
    doc.rect(MARGIN, 52, CONTENT_W, 11, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.9);
    setText(doc, C.amber);
    const foodBannerL = doc.splitTextToSize(
      'EXTENDING VISITOR DWELL TIME & CHANNELING SPEND DIRECTLY TO LOCAL THAMEL MERCHANTS, ARTISANS & HOSPITALITY',
      CONTENT_W - 10,
    );
    doc.text(foodBannerL, MARGIN + 5, 59, { lineHeightFactor: 1.2 });
  }

  const expW = (CONTENT_W - 8) / 3;
  const expTopY = 67;
  const expCardH = 58.5;
  data.experiences.forEach((exp, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const ex = MARGIN + col * (expW + 4);
    const ey = expTopY + row * 61.5;
    const cardW = row === 1 && idx === 4 ? expW * 2 + 4 : expW;

    setFill(doc, C.white);
    doc.roundedRect(ex, ey, cardW, expCardH, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(ex, ey, cardW, expCardH, 2, 2);
    setFill(doc, idx % 2 === 0 ? C.amber : C.crimson);
    doc.rect(ex, ey, cardW, 1.3, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setText(doc, C.amberDeep);
    doc.text(`ZONE ${exp.number}  ·  ${exp.subtitle.toUpperCase()}`, ex + 4, ey + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.4);
    setText(doc, C.ink);
    doc.text(exp.title, ex + 4, ey + 12.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    const bL = doc.splitTextToSize(`Impact: ${exp.economicBenefit}`, cardW - 8).slice(0, 2);
    const impactTopY = ey + expCardH - bL.length * 3.1 - 2.2;

    let iy = ey + 17.5;
    exp.items.forEach((pt) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      setText(doc, C.mutedDark);
      const l = doc.splitTextToSize(`• ${pt}`, cardW - 8).slice(0, 2);
      if (iy + l.length * 3.05 <= impactTopY - 2.4) {
        doc.text(l, ex + 4, iy, { lineHeightFactor: 1.2 });
        iy += l.length * 3.05 + 0.9;
      }
    });

    setDraw(doc, C.hairline);
    doc.line(ex + 4, impactTopY - 2.5, ex + cardW - 4, impactTopY - 2.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    setText(doc, C.crimson);
    doc.text(bL, ex + 4, impactTopY + 0.4, { lineHeightFactor: 1.2 });
  });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 11: CONCEPTUAL THAMEL MASTERPLAN
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 07 · Conceptual Location & Masterplan',
    'Thamel Carnival Precinct Zoning & Crowd Safety Blueprint',
    'Conceptual Planning Diagram — Approvals Pending',
    true,
  );

  const mapX = MARGIN;
  const mapY = 29;
  const mapW = 152;
  const mapH = 120;
  setFill(doc, [15, 13, 12]);
  doc.roundedRect(mapX, mapY, mapW, mapH, 2.5, 2.5, 'F');
  setDraw(doc, C.darkRule);
  doc.roundedRect(mapX, mapY, mapW, mapH, 2.5, 2.5);

  setDraw(doc, C.amberDeep);
  doc.setLineWidth(5);
  doc.line(mapX + 10, mapY + 59, mapX + mapW - 10, mapY + 59);
  doc.line(mapX + mapW / 2, mapY + 10, mapX + mapW / 2, mapY + mapH - 10);

  setDraw(doc, C.crimson);
  doc.setLineWidth(0.7);
  doc.line(mapX + 8, mapY + 59, mapX + mapW - 8, mapY + 59);
  doc.line(mapX + mapW / 2, mapY + 8, mapX + mapW / 2, mapY + mapH - 8);

  const drawNode = (
    nx: number,
    ny: number,
    nw: number,
    nh: number,
    title: string,
    sub: string,
    border: Rgb,
    fill: Rgb,
  ) => {
    setFill(doc, fill);
    doc.roundedRect(mapX + nx, mapY + ny, nw, nh, 1.5, 1.5, 'F');
    setDraw(doc, border);
    doc.setLineWidth(0.45);
    doc.roundedRect(mapX + nx, mapY + ny, nw, nh, 1.5, 1.5);
    doc.setFont('helvetica', 'bold');
    setText(doc, C.white);
    fitTextFontSize(doc, title, nw - 3, 6.4, 4.2);
    doc.text(title, mapX + nx + nw / 2, mapY + ny + nh * 0.44, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    setText(doc, C.mutedLight);
    fitTextFontSize(doc, sub, nw - 3, 5.5, 4.0);
    doc.text(sub, mapX + nx + nw / 2, mapY + ny + nh * 0.77, { align: 'center' });
  };

  drawNode(45, 6, 62, 19, 'S1 · HIMALAYAN MAIN STAGE', 'Headline Concerts & Ceremonies', C.amber, [42, 22, 11]);
  drawNode(4, 32, 36, 22, 'S3 · ELECTRONIC', 'Baffled Courtyard', C.amber, [30, 22, 12]);
  drawNode(112, 32, 36, 22, 'S2 · HERITAGE', 'Ethnic Cultural Deck', C.crimson, [44, 17, 17]);
  drawNode(4, 83, 36, 20, 'S4 · ACOUSTIC', 'Intimate Garden', C.gold, [28, 25, 16]);
  drawNode(112, 83, 36, 20, 'S5 · STREET', 'Hip-Hop & Graffiti', C.crimson, [36, 17, 20]);
  drawNode(43, 32, 31, 14, 'FOOD FESTIVAL', 'Newari & Street', C.amber, [35, 25, 18]);
  drawNode(78, 32, 31, 14, 'CRAFT & TOURISM', 'Artisans & Treks', C.amber, [35, 25, 18]);
  drawNode(43, 68, 31, 14, 'BRAND ZONES', 'Sponsor Booths', C.amberDeep, [31, 24, 22]);
  drawNode(78, 68, 31, 14, 'ART & SOLIDARITY', 'Live Murals', C.crimson, [31, 24, 22]);
  drawNode(46, 90, 60, 16, 'COMMAND & INFO HQ', 'KMC · Police · CCTV', C.white, [28, 25, 23]);
  drawNode(4, 7, 36, 12, '+ MEDICAL N & EXIT', 'Ambulance Standby', C.crimsonSoft, [100, 24, 24]);
  drawNode(112, 7, 36, 12, 'WASTE & WATER HUB', 'Segregated Green Hub', C.mutedLight, [31, 41, 55]);

  const legX = mapX + mapW + 6;
  const legW = CONTENT_W - mapW - 6;
  let ly = 30.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.amber);
  doc.text('MASTERPLAN ZONES & SAFETY NODES', legX, ly);
  ly += 5;

  data.masterplanZones.forEach((z) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    setText(doc, C.gold);
    doc.text(`${z.code}`, legX, ly);
    setText(doc, C.white);
    doc.text(z.name, legX + 8.5, ly);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.2);
    setText(doc, C.mutedLight);
    const noteL = doc.splitTextToSize(`${z.zone} — ${z.note}`, legW - 8.5).slice(0, 2);
    doc.text(noteL, legX + 8.5, ly + 3.2, { lineHeightFactor: 1.18 });
    ly += 3.2 + noteL.length * 2.5 + 2.1;
  });

  setFill(doc, [42, 16, 16]);
  doc.roundedRect(MARGIN, 155, CONTENT_W, 33, 2, 2, 'F');
  setDraw(doc, C.crimson);
  doc.roundedRect(MARGIN, 155, CONTENT_W, 33, 2, 2);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.crimsonSoft);
  doc.text('IMPORTANT SITE PLANNING & STATUTORY APPROVAL DISCLAIMER', MARGIN + 5, 163);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  setText(doc, C.white);
  const discLines = doc.splitTextToSize(data.masterplanDisclaimer, CONTENT_W - 10);
  doc.text(discLines, MARGIN + 5, 170, { lineHeightFactor: 1.38 });

  drawFooter(doc, page, true);

  // =========================================================================
  // PAGE 12: TARGET AUDIENCE & THAMEL TOURISM ECONOMY
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 08 · Target Audience Profile',
    'Visitor Mix & Thamel Hospitality Economy Impact',
    'Target: 20,000–30,000 Unique Visitors',
  );

  y = 32;
  const audW = (CONTENT_W - 8) / 2;
  data.audiences.forEach((aud, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ax = MARGIN + col * (audW + 8);
    const ay = y + row * 38;

    setFill(doc, C.white);
    doc.roundedRect(ax, ay, audW, 34, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(ax, ay, audW, 34, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    setText(doc, C.ink);
    doc.text(aud.segment.toUpperCase(), ax + 5, ay + 9);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.crimson);
    doc.text(aud.share, ax + audW - 5, ay + 9, { align: 'right' });

    const pct = parseInt(aud.share, 10) || 15;
    setFill(doc, C.softSurface);
    doc.rect(ax + 5, ay + 12.5, audW - 10, 2.2, 'F');
    setFill(doc, C.amber);
    doc.rect(ax + 5, ay + 12.5, ((audW - 10) * Math.min(pct * 2.5, 100)) / 100, 2.2, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.mutedDark);
    const vLines = doc.splitTextToSize(aud.value, audW - 10);
    doc.text(vLines, ax + 5, ay + 20.5, { lineHeightFactor: 1.36 });
  });

  // Thamel Tourism Economy Summary Banner
  setFill(doc, C.charcoalDark);
  doc.roundedRect(MARGIN, 152, CONTENT_W, 36, 2.5, 2.5, 'F');
  setFill(doc, C.amber);
  doc.rect(MARGIN, 152, CONTENT_W, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.amber);
  doc.text('MULTIPLIER BENEFITS FOR THE THAMEL TOURISM ECONOMY', MARGIN + 6, 161);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  setText(doc, C.white);
  const ecoSum = doc.splitTextToSize(
    'Welcoming a planned 20,000–30,000 unique visitors across two days (subject to approved site capacity and safety controls) stimulates immediate spending across Thamel’s hotels, boutique guesthouses, restaurants, souvenir artisans, and trekking operators while extending average Kathmandu tourist length of stay.',
    CONTENT_W - 12,
  );
  doc.text(ecoSum, MARGIN + 6, 169, { lineHeightFactor: 1.44 });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 13: GOVERNMENT SUPPORT & TRANSPARENCY MODEL
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 09 · Government Support & Governance Model',
    'Public Funding Structure & Private Execution Mandate',
    'Audit-Ready Dual-Track Framework',
  );

  setFill(doc, C.charcoalDark);
  doc.roundedRect(MARGIN, 29, CONTENT_W, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  setText(doc, C.white);
  const prinLines = doc.splitTextToSize(data.governmentFundingModel.principle, CONTENT_W - 12);
  doc.text(prinLines, MARGIN + 6, 38, { lineHeightFactor: 1.4 });

  const colW = (CONTENT_W - 8) / 2;
  // Left Box: Private Management Company Responsibilities
  setFill(doc, C.white);
  doc.roundedRect(MARGIN, 60, colW, 126, 2.5, 2.5, 'F');
  setDraw(doc, C.hairline);
  doc.roundedRect(MARGIN, 60, colW, 126, 2.5, 2.5);
  setFill(doc, C.amber);
  doc.rect(MARGIN, 60, colW, 1.6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.ink);
  doc.text('EVENT MANAGEMENT PARTNER SCOPE', MARGIN + 6, 70);
  let pY = 80;
  data.governmentFundingModel.privatePartnerRole.forEach((role, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.amberDeep);
    doc.text(`0${idx + 1}`, MARGIN + 6, pY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    setText(doc, C.mutedDark);
    const rL = doc.splitTextToSize(role, colW - 18);
    doc.text(rL, MARGIN + 14, pY, { lineHeightFactor: 1.38 });
    pY += rL.length * 4 + 6.5;
  });

  // Right Box: Governance & Strict Ledger Separation
  const rx = MARGIN + colW + 8;
  setFill(doc, C.softSurface);
  doc.roundedRect(rx, 60, colW, 126, 2.5, 2.5, 'F');
  setDraw(doc, C.crimson);
  doc.roundedRect(rx, 60, colW, 126, 2.5, 2.5);
  setFill(doc, C.crimson);
  doc.rect(rx, 60, colW, 1.6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.crimson);
  doc.text('FINANCIAL TRANSPARENCY & LEDGER RULES', rx + 6, 70);
  let rY = 80;
  data.governmentFundingModel.transparencyRules.forEach((rule, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.crimson);
    doc.text(`R${idx + 1}`, rx + 6, rY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    setText(doc, C.ink);
    const rL = doc.splitTextToSize(rule, colW - 18);
    doc.text(rL, rx + 15, rY, { lineHeightFactor: 1.4 });
    rY += rL.length * 4.2 + 9;
  });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 14: GOVERNMENT FUNDING REQUIREMENT (NPR 1,10,00,000)
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 10 · Government Budget Requirement',
    'Itemized Event Production & Operational Budget: NPR 1,10,00,000',
    '100% Ring-Fenced Government Grant',
  );

  y = 28.5;
  setFill(doc, C.charcoalDark);
  doc.rect(MARGIN, y, CONTENT_W, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.amber);
  doc.text('CODE', MARGIN + 3, y + 5.4);
  doc.text('EXPENSE CATEGORY', MARGIN + 16, y + 5.4);
  doc.text('ALLOCATION SHARE', MARGIN + 100, y + 5.4);
  doc.text('SCOPE & OPERATIONAL JUSTIFICATION', MARGIN + 136, y + 5.4);
  doc.text('BUDGET (NPR)', PAGE_W - MARGIN - 4, y + 5.4, { align: 'right' });
  y += 8;

  data.govBudget.forEach((row, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    const catL = doc.splitTextToSize(row.category, 80);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    const nL = doc.splitTextToSize(row.notes, 92);
    const maxLines = Math.max(catL.length, nL.length);
    const rowH = Math.max(11.6, maxLines * 3.4 + 4.4);

    setFill(doc, idx % 2 === 1 ? C.softSurface : C.white);
    doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.9);
    setText(doc, C.amberDeep);
    doc.text(row.code, MARGIN + 3.5, y + 6.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.1);
    setText(doc, C.ink);
    doc.text(catL, MARGIN + 16, catL.length > 1 ? y + 4.8 : y + 6.8, { lineHeightFactor: 1.2 });

    setFill(doc, [225, 220, 212]);
    doc.rect(MARGIN + 100, y + 4.6, 22, 2.8, 'F');
    setFill(doc, idx < 2 ? C.amber : C.crimson);
    doc.rect(MARGIN + 100, y + 4.6, (22 * row.sharePct) / 35, 2.8, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    setText(doc, C.mutedDark);
    doc.text(`${row.sharePct.toFixed(1)}%`, MARGIN + 124, y + 6.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    setText(doc, C.mutedDark);
    doc.text(nL, MARGIN + 136, nL.length > 1 ? y + 4.8 : y + 6.8, { lineHeightFactor: 1.2 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    setText(doc, C.ink);
    doc.text(row.amountLabel, PAGE_W - MARGIN - 4, y + 6.8, { align: 'right' });

    y += rowH;
  });

  setFill(doc, C.charcoalDark);
  doc.rect(MARGIN, y, CONTENT_W, 11.5, 'F');
  setFill(doc, C.amber);
  doc.rect(MARGIN, y, CONTENT_W, 1.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.8);
  setText(doc, C.white);
  doc.text('TOTAL PROPOSED GOVERNMENT FUNDING (NPR 1.10 CRORE)', MARGIN + 5, y + 7.6);
  setText(doc, C.gold);
  doc.setFontSize(11.2);
  doc.text(data.fundingAmountLabel, PAGE_W - MARGIN - 4, y + 7.6, { align: 'right' });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.6);
  setText(doc, C.mutedDark);
  const footNoteL = doc.splitTextToSize(
    'All expenditure items are strictly audited with original VAT bills, contracts, and vendor receipts. No government allocation is treated as agency profit.',
    CONTENT_W,
  );
  doc.text(footNoteL, MARGIN, Math.min(y + 16.5, 190), { lineHeightFactor: 1.25 });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 15: TWO-INSTALLMENT PAYMENT RELEASE SCHEDULE (80% / 20%)
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 11 · Government Funding Release Schedule',
    'Two-Installment Disbursement Architecture: 80% Pre / 20% Post',
    'Total Grant: NPR 1.10 Crore',
    true,
  );

  // Visual Split Bar Infographic
  const barY = 33;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.amber);
  doc.text('PROPORTIONAL RELEASE SPLIT (100% TOTAL — NPR 1.10 CRORE)', MARGIN, barY);

  const barH = 18;
  const barTop = barY + 4;
  const w80 = CONTENT_W * 0.8;
  const w20 = CONTENT_W * 0.2;

  setFill(doc, C.amber);
  doc.rect(MARGIN, barTop, w80, barH, 'F');
  setFill(doc, C.crimson);
  doc.rect(MARGIN + w80, barTop, w20, barH, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  setText(doc, C.charcoalDark);
  doc.text('80% PRE-EVENT RELEASE  ·  NPR 88 LAKHS (NPR 88,00,000)', MARGIN + 6, barTop + 11);

  setText(doc, C.white);
  doc.setFontSize(9.5);
  doc.text('20% POST  ·  22L', MARGIN + w80 + w20 / 2, barTop + 11, { align: 'center' });

  // Two Detailed Installment Cards
  const cardW = (CONTENT_W - 8) / 2;
  const cardY = 66;
  data.paymentSchedule.forEach((tranche, idx) => {
    const cx = MARGIN + idx * (cardW + 8);
    setFill(doc, C.charcoalSurface);
    doc.roundedRect(cx, cardY, cardW, 96, 2.5, 2.5, 'F');
    setDraw(doc, idx === 0 ? C.amber : C.crimson);
    doc.roundedRect(cx, cardY, cardW, 96, 2.5, 2.5);
    setFill(doc, idx === 0 ? C.amber : C.crimson);
    doc.rect(cx, cardY, cardW, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, idx === 0 ? C.amber : C.crimsonSoft);
    doc.text(tranche.shortLabel, cx + 6, cardY + 11);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    setText(doc, C.white);
    doc.text(tranche.amountLabel, cx + 6, cardY + 23);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, C.goldSoft);
    const tLines = doc.splitTextToSize(tranche.timing, cardW - 12);
    doc.text(tLines, cx + 6, cardY + 30.5, { lineHeightFactor: 1.28 });

    const gateHeadingY = cardY + 30.5 + tLines.length * 3.8 + 3.8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setText(doc, C.mutedLight);
    doc.text(idx === 0 ? 'PRE-EVENT UTILIZATION' : 'RELEASE VERIFICATION GATES', cx + 6, gateHeadingY);

    let py = gateHeadingY + 6.5;
    tranche.purpose.forEach((p) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      setText(doc, C.white);
      const pL = doc.splitTextToSize(`•  ${p}`, cardW - 12);
      doc.text(pL, cx + 6, py, { lineHeightFactor: 1.28 });
      py += pL.length * 3.8 + 2.8;
    });
  });

  setFill(doc, C.charcoalCard);
  doc.roundedRect(MARGIN, 169, CONTENT_W, 21, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.amber);
  doc.text('ACCOUNTABILITY GUARANTEE:', MARGIN + 6, 176.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  setText(doc, C.mutedLight);
  const accNoteL = doc.splitTextToSize(
    'Final 20% installment (NPR 22,00,000) is payable within 15 working days only after official acceptance of the Event Completion Report, financial audit, and invoices.',
    CONTENT_W - 12,
  );
  doc.text(accNoteL, MARGIN + 6, 182.5, { lineHeightFactor: 1.25 });

  drawFooter(doc, page, true);

  // =========================================================================
  // PAGE 16: COMMERCIAL REVENUE MODEL & SPONSORSHIP PACKAGES
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 12 · Commercial Revenue & Sponsorship Architecture',
    'Target Commercial Ecosystem: NPR 1,30,00,000 (Non-Guaranteed)',
    'Separate Commercial Ledger',
  );

  // Left: 8-row Commercial Revenue Table
  const revW = 140;
  y = 29;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  setText(doc, C.ink);
  doc.text('TARGET COMMERCIAL REVENUE BREAKDOWN', MARGIN, y);
  y += 4;

  setFill(doc, C.charcoalDark);
  doc.rect(MARGIN, y, revW, 7.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  setText(doc, C.amber);
  doc.text('REVENUE SOURCE', MARGIN + 3.5, y + 5.1);
  doc.text('SHARE', MARGIN + 82, y + 5.1);
  doc.text('TARGET (NPR)', MARGIN + revW - 3.5, y + 5.1, { align: 'right' });
  y += 7.5;

  data.commercialRevenue.forEach((row, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    const srcLines = doc.splitTextToSize(row.source, 74);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    const basLines = doc.splitTextToSize(row.basis, 74);
    const rH = Math.max(12.2, srcLines.length * 3.2 + basLines.length * 2.8 + 4.4);

    setFill(doc, idx % 2 === 1 ? C.softSurface : C.white);
    doc.rect(MARGIN, y, revW, rH, 'F');
    setDraw(doc, C.hairline);
    doc.line(MARGIN, y + rH, MARGIN + revW, y + rH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    setText(doc, C.ink);
    doc.text(srcLines, MARGIN + 3.5, y + 4.8, { lineHeightFactor: 1.15 });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    setText(doc, C.mutedDark);
    doc.text(basLines, MARGIN + 3.5, y + 4.8 + srcLines.length * 3.2 + 0.8, { lineHeightFactor: 1.15 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    setText(doc, C.mutedDark);
    doc.text(`${row.sharePct.toFixed(1)}%`, MARGIN + 82, y + 7.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    setText(doc, C.ink);
    doc.text(row.targetLabel, MARGIN + revW - 3.5, y + 7.2, { align: 'right' });
    y += rH;
  });

  setFill(doc, C.charcoalDark);
  doc.rect(MARGIN, y, revW, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  setText(doc, C.white);
  doc.text('TOTAL COMMERCIAL TARGET', MARGIN + 3.5, y + 6.6);
  setText(doc, C.gold);
  doc.text(data.commercialTargetLabel, MARGIN + revW - 3.5, y + 6.6, { align: 'right' });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.2);
  setText(doc, C.crimson);
  const cNote = doc.splitTextToSize(
    'Note: Figures represent commercial sales targets subject to market demand and signed partner contracts—not guaranteed income.',
    revW,
  );
  doc.text(cNote, MARGIN, y + 15.5, { lineHeightFactor: 1.25 });

  const spX = MARGIN + revW + 7;
  const spW = CONTENT_W - revW - 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.4);
  setText(doc, C.ink);
  doc.text('PROPOSED SPONSORSHIP TIERS', spX, 29);

  let spy = 33;
  data.sponsorshipTiers.forEach((tier, idx) => {
    const th = 37;
    setFill(doc, idx === 0 ? C.charcoalDark : C.white);
    doc.roundedRect(spX, spy, spW, th, 2, 2, 'F');
    setDraw(doc, idx === 0 ? C.amber : C.hairline);
    doc.roundedRect(spX, spy, spW, th, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    setText(doc, idx === 0 ? C.goldSoft : C.amberDeep);
    doc.text(tier.slots.toUpperCase(), spX + 4.5, spy + 5.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setText(doc, idx === 0 ? C.amber : C.crimson);
    doc.text(tier.investment, spX + spW - 4.5, spy + 5.8, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    setText(doc, idx === 0 ? C.gold : C.ink);
    doc.text(tier.name.toUpperCase(), spX + 4.5, spy + 11.2);

    let by = spy + 16.5;
    tier.benefits.slice(0, 3).forEach((b) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      setText(doc, idx === 0 ? C.mutedLight : C.mutedDark);
      const bl = doc.splitTextToSize(`• ${b}`, spW - 9)[0];
      doc.text(bl, spX + 4.5, by);
      by += 4.6;
    });

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(6.6);
    setText(doc, idx === 0 ? C.goldSoft : C.amberDeep);
    const safL = doc.splitTextToSize(tier.culturalSafeguard, spW - 9)[0];
    doc.text(safL, spX + 4.5, spy + 34);

    spy += th + 3.2;
  });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 17: PROJECTED FINANCIAL STATEMENT & ECONOMIC VALUE (NPR 2.40 CRORE)
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 13 · Projected Financial Statement (P&L)',
    'Combined Festival Economic Value: NPR 2.40 Crore',
    'Dual-Track Accounting Separation',
    true,
  );

  const pnlCards = [
    ['TRACK A · GOVERNMENT GRANT', 'NPR 1,10,00,000', '100% Approved Production & Ops Expenditure', C.amber],
    ['TRACK B · COMMERCIAL TARGET', 'NPR 1,30,00,000', 'Potential Pre-Tax Surplus (NPR 0 Assumed Cost*)', C.crimson],
    ['TOTAL EVENT ECONOMIC VALUE', 'NPR 2,40,00,000', 'Combined Public + Private Festival Footprint', C.gold],
  ] as const;
  const pCardW = (CONTENT_W - 8) / 3;
  pnlCards.forEach(([k, v, s, col], idx) => {
    const px = MARGIN + idx * (pCardW + 4);
    setFill(doc, C.charcoalSurface);
    doc.roundedRect(px, 31, pCardW, 33, 2, 2, 'F');
    setDraw(doc, col);
    doc.roundedRect(px, 31, pCardW, 33, 2, 2);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    setText(doc, col);
    doc.text(k, px + 5, 39.5);
    doc.setFontSize(16.5);
    setText(doc, C.white);
    doc.text(v, px + 5, 49.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    setText(doc, C.mutedLight);
    const sL = doc.splitTextToSize(s, pCardW - 10);
    doc.text(sL, px + 5, 56.5, { lineHeightFactor: 1.2 });
  });

  const pnlRows = [
    ['Government-Funded Event Expenditure (Production & Operations)', 'NPR 1,10,00,000', '100% Ring-Fenced Public Grant (Not Organiser Revenue)'],
    ['Additional Commercial Revenue Target (Sponsorships, Vendors, F&B, Merch)', 'NPR 1,30,00,000', 'Separate Commercial Track (Target Only; Non-Guaranteed)'],
    ['Additional Commercial Expenses', 'NPR 0', 'Preliminary Assumption* (Sales, Tax & Fulfillment May Arise)'],
    ['Potential Commercial Surplus (Pre-Tax)', 'NPR 1,30,00,000', 'Retention Strictly Governed by Signed Government Agreement'],
    ['TOTAL PROJECTED FESTIVAL ECONOMIC VALUE', 'NPR 2,40,00,000', 'Gov Expenditure (1.10 Cr) + Commercial Target (1.30 Cr)'],
  ];

  y = 70;
  setFill(doc, C.charcoalCard);
  doc.rect(MARGIN, y, CONTENT_W, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.amber);
  doc.text('FINANCIAL STATEMENT LINE ITEM', MARGIN + 4, y + 5.4);
  doc.text('GOVERNANCE & ACCOUNTING NOTE', MARGIN + 120, y + 5.4);
  doc.text('AMOUNT (NPR)', PAGE_W - MARGIN - 4, y + 5.4, { align: 'right' });
  y += 8;

  pnlRows.forEach(([line, amt, note], idx) => {
    const isTotal = idx === pnlRows.length - 1;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isTotal ? 8.6 : 8);
    const lineL = doc.splitTextToSize(line, 110);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    const noteL = doc.splitTextToSize(note, 100);
    const rH = Math.max(isTotal ? 12 : 11, Math.max(lineL.length, noteL.length) * 3.3 + 4.4);

    setFill(doc, isTotal ? [42, 28, 12] : idx % 2 === 1 ? C.charcoalSurface : C.charcoalDark);
    doc.rect(MARGIN, y, CONTENT_W, rH, 'F');
    setDraw(doc, isTotal ? C.amber : C.darkRule);
    doc.line(MARGIN, y + rH, PAGE_W - MARGIN, y + rH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isTotal ? 8.6 : 8);
    setText(doc, isTotal ? C.gold : C.white);
    doc.text(lineL, MARGIN + 4, lineL.length > 1 ? y + 4.8 : y + 6.8, { lineHeightFactor: 1.2 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    setText(doc, C.mutedLight);
    doc.text(noteL, MARGIN + 120, noteL.length > 1 ? y + 4.8 : y + 6.8, { lineHeightFactor: 1.2 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isTotal ? 9.8 : 8.5);
    setText(doc, isTotal ? C.amber : C.white);
    doc.text(amt, PAGE_W - MARGIN - 4, y + 6.8, { align: 'right' });
    y += rH;
  });

  y += 4.5;
  const rulesBoxH = Math.max(42, 191 - y);
  setFill(doc, C.charcoalSurface);
  doc.roundedRect(MARGIN, y, CONTENT_W, rulesBoxH, 2, 2, 'F');
  setDraw(doc, C.crimson);
  doc.roundedRect(MARGIN, y, CONTENT_W, rulesBoxH, 2, 2);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  setText(doc, C.crimsonSoft);
  doc.text('MANDATORY AUDIT & COMMERCIAL ACCOUNTING DISCLAIMERS', MARGIN + 5, y + 6.8);
  let dy = y + 12.5;
  data.pnlSummary.rules.forEach((r) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    setText(doc, C.mutedLight);
    const rL = doc.splitTextToSize(`•  ${r}`, CONTENT_W - 10);
    if (dy + rL.length * 3.1 <= y + rulesBoxH - 2) {
      doc.text(rL, MARGIN + 5, dy, { lineHeightFactor: 1.22 });
      dy += rL.length * 3.1 + 1.8;
    }
  });

  drawFooter(doc, page, true);

  // =========================================================================
  // PAGE 18: ECONOMIC IMPACT & KPI MEASUREMENT FRAMEWORK
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 14 · Tourism Impact & KPIs',
    'Measurable Economic Returns & Post-Event Verification',
    'National Tourism Dividend',
  );

  // Left: 8 Impact Points
  const impW = 94;
  setFill(doc, C.charcoalDark);
  doc.roundedRect(MARGIN, 29, impW, 158, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  setText(doc, C.amber);
  doc.text('DIRECT TOURISM & LOCAL IMPACT', MARGIN + 5, 38);

  let iy2 = 44.5;
  data.economicImpact.benefits.forEach((b, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.4);
    setText(doc, C.amber);
    doc.text(`0${idx + 1}`, MARGIN + 5, iy2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setText(doc, C.white);
    const bl = doc.splitTextToSize(b, impW - 16);
    doc.text(bl, MARGIN + 12, iy2, { lineHeightFactor: 1.28 });
    iy2 += bl.length * 3.45 + 4.4;
  });

  const kpiX = MARGIN + impW + 7;
  const kpiW = CONTENT_W - impW - 7;
  let ky = 29;
  setFill(doc, C.charcoalDark);
  doc.rect(kpiX, ky, kpiW, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  setText(doc, C.amber);
  doc.text('KEY PERFORMANCE INDICATOR', kpiX + 3.5, ky + 5.4);
  doc.text('PLANNING TARGET', kpiX + 58, ky + 5.4);
  doc.text('POST-EVENT AUDIT METHODOLOGY', kpiX + 102, ky + 5.4);
  ky += 8;

  data.economicImpact.kpis.forEach((k, idx) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    const mL = doc.splitTextToSize(k.metric, 52);
    const pL = doc.splitTextToSize(k.projected, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    const vL = doc.splitTextToSize(k.verificationMethod, kpiW - 106);
    const maxL = Math.max(mL.length, pL.length, vL.length);
    const rH = Math.max(15.2, maxL * 3.25 + 4.5);

    setFill(doc, idx % 2 === 1 ? C.softSurface : C.white);
    doc.rect(kpiX, ky, kpiW, rH, 'F');
    setDraw(doc, C.hairline);
    doc.line(kpiX, ky + rH, kpiX + kpiW, ky + rH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    setText(doc, C.ink);
    doc.text(mL, kpiX + 3.5, ky + 5.6, { lineHeightFactor: 1.2 });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    setText(doc, C.crimson);
    doc.text(pL, kpiX + 58, ky + 5.6, { lineHeightFactor: 1.2 });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    setText(doc, C.mutedDark);
    doc.text(vL, kpiX + 102, ky + 5.6, { lineHeightFactor: 1.2 });

    ky += rH;
  });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 19: MARKETING & COMMUNICATION STRATEGY
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 15 · Marketing & PR Strategy',
    'National & International Campaign Architecture',
    'Target: 5M+ Campaign Impressions',
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  const supMsgLines = doc.splitTextToSize(
    `SUPPORTING MESSAGES:  ${data.marketingStrategy.supportingMessages.join('   ·   ').toUpperCase()}`,
    CONTENT_W - 12,
  );
  const mktBannerH = 24 + supMsgLines.length * 4;
  setFill(doc, C.charcoalDark);
  doc.roundedRect(MARGIN, 29, CONTENT_W, mktBannerH, 2.5, 2.5, 'F');
  setFill(doc, C.amber);
  doc.rect(MARGIN, 29, CONTENT_W, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.amber);
  doc.text('HERO CAMPAIGN SLOGAN', MARGIN + 6, 37);
  doc.setFontSize(13.5);
  setText(doc, C.white);
  doc.text(data.marketingStrategy.primarySlogan, MARGIN + 6, 44.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  setText(doc, C.goldSoft);
  doc.text(supMsgLines, MARGIN + 6, 51.5, { lineHeightFactor: 1.25 });

  const chW = (CONTENT_W - 8) / 3;
  const cy = 29 + mktBannerH + 5;
  const chCardH = 188 - cy;
  data.marketingStrategy.channels.forEach((ch, idx) => {
    const cx = MARGIN + idx * (chW + 4);
    setFill(doc, C.white);
    doc.roundedRect(cx, cy, chW, chCardH, 2.5, 2.5, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(cx, cy, chW, chCardH, 2.5, 2.5);
    setFill(doc, idx === 1 ? C.crimson : C.amber);
    doc.rect(cx, cy, chW, 1.8, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    setText(doc, C.amberDeep);
    doc.text(`PILLAR 0${idx + 1}`, cx + 5, cy + 9);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    setText(doc, C.ink);
    const pilTitleL = doc.splitTextToSize(ch.pillar.toUpperCase(), chW - 10);
    doc.text(pilTitleL, cx + 5, cy + 16, { lineHeightFactor: 1.2 });

    let ity = cy + 16 + pilTitleL.length * 4.5 + 3.5;
    ch.items.forEach((it) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      setText(doc, C.mutedDark);
      const l = doc.splitTextToSize(`•  ${it}`, chW - 10);
      doc.text(l, cx + 5, ity, { lineHeightFactor: 1.34 });
      ity += l.length * 3.8 + 5.5;
    });
  });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 20: PERMISSIONS, SAFETY & OPERATIONS PLAN
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 16 · Permissions, Safety & Operations',
    '13-Point Statutory Compliance, Crowd Safety & Command Framework',
    'Zero-Compromise Public Safety Protocol',
    true,
  );

  const opW = (CONTENT_W - 6) / 2;
  data.safetyOperations.forEach((op, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ox = MARGIN + col * (opW + 6);
    const oy = 29 + row * 22.8;

    setFill(doc, C.charcoalSurface);
    doc.roundedRect(ox, oy, opW, 20.6, 1.8, 1.8, 'F');
    setDraw(doc, C.darkRule);
    doc.roundedRect(ox, oy, opW, 20.6, 1.8, 1.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    setText(doc, idx % 3 === 0 ? C.crimsonSoft : C.amber);
    doc.text(`${String(idx + 1).padStart(2, '0')}.  ${op.domain.toUpperCase()}`, ox + 4, oy + 6.4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.1);
    setText(doc, C.mutedLight);
    const dL = doc.splitTextToSize(op.detail, opW - 8).slice(0, 3);
    doc.text(dL, ox + 4, oy + 11.4, { lineHeightFactor: 1.2 });
  });

  drawFooter(doc, page, true);

  // =========================================================================
  // PAGE 21: ORGANISATIONAL STRUCTURE & 60-DAY IMPLEMENTATION TIMELINE
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 17 · Governance & 60-Day Mobilization',
    'Command Structure & Pre-Festival Implementation Roadmap',
    '9 Departments + 5-Phase Execution Plan',
  );

  const orgW = 104;
  setFill(doc, C.charcoalDark);
  doc.roundedRect(MARGIN, 29, orgW, 120, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  setText(doc, C.amber);
  doc.text('9 EXECUTIVE & PRODUCTION DEPARTMENTS', MARGIN + 5, 36.5);

  let oy2 = 43.5;
  data.organisationalStructure.forEach((dept) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setText(doc, C.white);
    doc.text(dept.department, MARGIN + 5, oy2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    setText(doc, C.mutedLight);
    const rL = doc.splitTextToSize(dept.responsibility, orgW - 10).slice(0, 2);
    doc.text(rL, MARGIN + 5, oy2 + 3.4, { lineHeightFactor: 1.18 });
    oy2 += 3.4 + rL.length * 2.6 + 2.9;
  });

  setFill(doc, C.softSurface);
  doc.roundedRect(MARGIN, 153, orgW, 38, 2, 2, 'F');
  setDraw(doc, C.crimson);
  doc.roundedRect(MARGIN, 153, orgW, 38, 2, 2);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  setText(doc, C.crimson);
  doc.text('JOINT COORDINATION COMMITTEE', MARGIN + 5, 159.5);
  let cy2 = 165;
  data.coordinationCouncil.forEach((c) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    setText(doc, C.ink);
    const cL = doc.splitTextToSize(`•  ${c}`, orgW - 10).slice(0, 1);
    doc.text(cL, MARGIN + 5, cy2);
    cy2 += 4.8;
  });

  const tmX = MARGIN + orgW + 7;
  const tmW = CONTENT_W - orgW - 7;
  let ty = 29;
  data.timeline.forEach((phase, idx) => {
    const pH = 30.8;
    setFill(doc, C.white);
    doc.roundedRect(tmX, ty, tmW, pH, 2, 2, 'F');
    setDraw(doc, C.hairline);
    doc.roundedRect(tmX, ty, tmW, pH, 2, 2);
    setFill(doc, idx === 4 ? C.crimson : C.amber);
    doc.rect(tmX, ty, 3, pH, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    setText(doc, C.crimson);
    const winTxt = phase.window.toUpperCase();
    doc.text(winTxt, tmX + 6, ty + 6.5);
    const winW = doc.getTextWidth(winTxt);
    setText(doc, C.ink);
    doc.text(phase.title.toUpperCase(), tmX + 6 + winW + 5, ty + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    setText(doc, C.mutedDark);
    const row1 = doc.splitTextToSize(phase.tasks.slice(0, 2).join('  ·  '), tmW - 12).slice(0, 1);
    const row2 = doc.splitTextToSize(phase.tasks.slice(2, 4).join('  ·  '), tmW - 12).slice(0, 1);
    doc.text(row1, tmX + 6, ty + 12.2);
    doc.text(row2, tmX + 6, ty + 17.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    setText(doc, C.amberDeep);
    const mktL = doc.splitTextToSize(`Marketing Milestone: ${phase.marketingFocus}`, tmW - 12).slice(0, 2);
    doc.text(mktL, tmX + 6, ty + 23, { lineHeightFactor: 1.2 });

    ty += pH + 2;
  });

  drawFooter(doc, page);

  // =========================================================================
  // PAGE 22: LONG-TERM VISION (YEARS 1–5) & FINAL GOVERNMENT REQUEST
  // =========================================================================
  doc.addPage();
  page += 1;
  drawHeader(
    doc,
    'Section 18 · Five-Year Vision & Formal Request',
    'Building Kathmandu’s Annual Global Cultural & Tourism Flagship',
    data.referenceId,
    true,
  );

  const yrW = (CONTENT_W - 12) / 5;
  data.longTermVision.forEach((v, idx) => {
    const vx = MARGIN + idx * (yrW + 3);
    setFill(doc, C.charcoalSurface);
    doc.roundedRect(vx, 30, yrW, 48, 2, 2, 'F');
    setDraw(doc, idx === 4 ? C.amber : C.darkRule);
    doc.roundedRect(vx, 30, yrW, 48, 2, 2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    setText(doc, C.amber);
    doc.text(v.year.toUpperCase(), vx + 4.5, 39);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    setText(doc, C.white);
    const mL = doc.splitTextToSize(v.milestone, yrW - 9);
    doc.text(mL, vx + 4.5, 47, { lineHeightFactor: 1.34 });
  });

  setFill(doc, C.charcoalSurface);
  doc.roundedRect(MARGIN, 84, CONTENT_W, 105, 3, 3, 'F');
  setDraw(doc, C.amber);
  doc.roundedRect(MARGIN, 84, CONTENT_W, 105, 3, 3);
  setFill(doc, C.amber);
  doc.rect(MARGIN, 84, CONTENT_W, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  setText(doc, C.white);
  doc.text(data.finalClosing.headline, MARGIN + 8, 96);

  let closeY = 103.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  setText(doc, C.amber);
  const subHeadL = doc.splitTextToSize(data.finalClosing.subheadline, CONTENT_W - 16);
  doc.text(subHeadL, MARGIN + 8, closeY, { lineHeightFactor: 1.25 });
  closeY += subHeadL.length * 4.5 + 3.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, C.mutedLight);
  const reqLines = doc.splitTextToSize(data.finalClosing.requestNote, CONTENT_W - 16);
  doc.text(reqLines, MARGIN + 8, closeY, { lineHeightFactor: 1.38 });
  closeY += reqLines.length * 3.9 + 4.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  setText(doc, C.goldSoft);
  const tagLines = doc.splitTextToSize(data.finalClosing.tagline, CONTENT_W - 16);
  doc.text(tagLines, MARGIN + 8, closeY, { lineHeightFactor: 1.25 });
  closeY += tagLines.length * 4 + 3.5;

  setDraw(doc, C.darkRule);
  doc.line(MARGIN + 8, closeY, PAGE_W - MARGIN - 8, closeY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setText(doc, C.mutedLight);
  const offLines = doc.splitTextToSize(
    `Kathmandu Office: Uttardhoka, Lazimpat   ·   Pokhara Office: Damside   ·   Phone/WhatsApp: ${SITE_CONFIG.whatsappDisplay}   ·   Email: ${SITE_CONFIG.email}`,
    CONTENT_W - 16,
  );
  doc.text(offLines, MARGIN + 8, closeY + 6.5, { lineHeightFactor: 1.25 });

  const sigY = Math.min(Math.max(closeY + 21, 174), 178);
  setDraw(doc, [120, 113, 108]);
  doc.line(MARGIN + 8, sigY, MARGIN + 115, sigY);
  doc.line(MARGIN + 135, sigY, PAGE_W - MARGIN - 8, sigY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  setText(doc, C.amber);
  doc.text('FOR FUNMEDIA NEPAL (EVENT MANAGEMENT & PRODUCTION PARTNER)', MARGIN + 8, sigY + 5.5);
  doc.text('FOR GOVERNMENT / INSTITUTIONAL APPROVING AUTHORITY', MARGIN + 135, sigY + 5.5);

  drawFooter(doc, page, true);

  doc.save('THAMEL-CARNIVAL-Government-Proposal-22p.pdf');
}
