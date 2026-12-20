import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Download,
  Mail,
  MapPin,
  MessageCircle,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SEOHead } from '../components/SEOHead';
import {
  EconomicValueInfographic,
  FundingReleaseInfographic,
  StageIllustrationSvg,
  ThamelMasterplanSvg,
} from '../components/ThamelCarnivalVisuals';
import { SITE_CONFIG } from '../data/site';
import {
  THAMEL_CARNIVAL_IMAGES,
  THAMEL_CARNIVAL_PROPOSAL,
  type StageKey,
} from '../data/thamelCarnivalProposal';
import { trackEvent } from '../utils/analytics';
import { buildBreadcrumbSchema, getCanonicalUrl } from '../utils/seo';
import {
  downloadThamelCarnivalProposalPdf,
  THAMEL_CARNIVAL_PROPOSAL_TOTAL_PAGES,
} from '../utils/thamelCarnivalProposalPdf';
import { getWhatsAppUrl } from '../utils/whatsapp';

const PAGE_INDEX = [
  { num: '01', label: 'Cover' },
  { num: '02', label: 'Executive Summary' },
  { num: '03', label: 'Event Overview' },
  { num: '04', label: '5-Stage Matrix' },
  { num: '05', label: 'Stage 1 · Himalayan' },
  { num: '06', label: 'Stage 2 · Heritage' },
  { num: '07', label: 'Stage 3 · Electronic' },
  { num: '08', label: 'Stage 4 · Acoustic' },
  { num: '09', label: 'Stage 5 · Street' },
  { num: '10', label: 'Experiences' },
  { num: '11', label: 'Masterplan' },
  { num: '12', label: 'Audiences' },
  { num: '13', label: 'Gov Model' },
  { num: '14', label: 'Gov Budget (1.10Cr)' },
  { num: '15', label: '80/20 Schedule' },
  { num: '16', label: 'Commercial & Sponsors' },
  { num: '17', label: 'P&L (2.40Cr)' },
  { num: '18', label: 'Impact & KPIs' },
  { num: '19', label: 'Marketing' },
  { num: '20', label: 'Safety & Ops' },
  { num: '21', label: 'Org & 60-Day Plan' },
  { num: '22', label: '5-Yr Vision & Ask' },
] as const;

function ProposalImg({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex aspect-video w-full items-center justify-center border border-white/15 bg-[#161311] px-6 text-center text-xs font-medium text-stone-400 ${className}`}
      >
        {alt}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

function PageBandHeader({
  pageNum,
  kicker,
  title,
  dark = false,
  rightNote,
}: {
  pageNum: string;
  kicker: string;
  title: string;
  dark?: boolean;
  rightNote?: string;
}) {
  return (
    <div
      className={`mb-8 flex flex-wrap items-end justify-between gap-4 border-b pb-5 ${
        dark ? 'border-white/12' : 'border-stone-300'
      }`}
    >
      <div>
        <div
          className={`font-mono text-[11px] font-bold tracking-[0.18em] uppercase ${
            dark ? 'text-[#F59E0B]' : 'text-[#B45309]'
          }`}
        >
          Page {pageNum} / {THAMEL_CARNIVAL_PROPOSAL_TOTAL_PAGES} · {kicker}
        </div>
        <h2
          className={`font-display mt-2 text-2xl font-extrabold tracking-tight uppercase sm:text-3xl lg:text-4xl ${
            dark ? 'text-white' : 'text-[#181412]'
          }`}
          style={{ textWrap: 'balance' }}
        >
          {title}
        </h2>
      </div>
      {rightNote && (
        <div
          className={`font-mono text-xs font-semibold tracking-wider uppercase ${
            dark ? 'text-[#FDE68A]' : 'text-[#DC2626]'
          }`}
        >
          {rightNote}
        </div>
      )}
    </div>
  );
}

function SlideSection({
  id,
  dark = false,
  children,
}: {
  id: string;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 border-b py-14 sm:py-18 print:break-before-page print:py-8 ${
        dark
          ? 'border-white/10 bg-[#0B0A09] text-white'
          : 'border-stone-200 bg-[#FAF8F4] text-[#181412]'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

export function ThamelCarnivalProposalPage() {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);

  const data = THAMEL_CARNIVAL_PROPOSAL;

  async function handleDownloadPdf() {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    setProgress({ loaded: 0, total: 6 });

    try {
      await downloadThamelCarnivalProposalPdf((loaded, total) => {
        setProgress({ loaded, total });
      });
      trackEvent('thamel_carnival_proposal_pdf_download', {
        referenceId: data.referenceId,
        pages: THAMEL_CARNIVAL_PROPOSAL_TOTAL_PAGES,
      });
      setDownloadState('downloaded');
      setProgress(null);
      window.setTimeout(() => setDownloadState('idle'), 4000);
    } catch {
      setDownloadState('idle');
      setProgress(null);
    }
  }

  function handlePrint() {
    trackEvent('thamel_carnival_proposal_print', {
      referenceId: data.referenceId,
    });
    window.print();
  }

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Admin Proposals', path: '/admin' },
    { label: 'Thamel Carnival (Gov Proposal)', path: '/admin/proposals/thamel-carnival' },
  ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'THAMEL CARNIVAL — Government-Supported Tourism & Cultural Festival Proposal',
    description:
      '22-page international festival proposal for THAMEL CARNIVAL (In Solidarity for Zenz Protest) featuring 5 curated stages, conceptual Thamel masterplan, NPR 1.10 Crore government budget, and NPR 2.40 Crore projected economic value.',
    url: getCanonicalUrl('/admin/proposals/thamel-carnival'),
  };

  const whatsappUrl = getWhatsAppUrl(
    `Hello Funmedia, I would like to discuss the THAMEL CARNIVAL Government Proposal (${data.referenceId}).`,
  );

  const pageNumForStage: Record<StageKey, string> = {
    himalayan: '05',
    heritage: '06',
    electronic: '07',
    acoustic: '08',
    street: '09',
  };

  return (
    <>
      <SEOHead
        title="THAMEL CARNIVAL — Government Tourism & Cultural Proposal | Funmedia Nepal"
        description="22-page Government Proposal for THAMEL CARNIVAL: One Thamel. Five Stages. Countless Cultures. NPR 1.10 Crore proposed funding."
        keywords="Thamel Carnival Proposal, Kathmandu Festival Proposal, Nepal Tourism Board Event, Funmedia Nepal"
        canonicalPath="/admin/proposals/thamel-carnival"
        noindex
        schema={[pageSchema, buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* =====================================================================
          PAGE 01: CINEMATIC FULL-WIDTH FESTIVAL COVER
      ====================================================================== */}
      <section
        id="page-01"
        className="relative overflow-hidden border-b border-white/15 bg-[#0B0A09] pt-10 pb-16 text-white sm:pt-12 lg:pt-14 lg:pb-20"
      >
        <div className="pointer-events-none absolute inset-0 opacity-45">
          <ProposalImg
            src={THAMEL_CARNIVAL_IMAGES.cover}
            alt="Thamel Kathmandu transformed into an international multi-stage street carnival at twilight"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0A09] via-[#0B0A09]/85 to-[#0B0A09]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0A09] via-transparent to-[#0B0A09]/70" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="print:hidden">
            <Breadcrumbs items={breadcrumbs} variant="dark" />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-6 border-b border-white/15 pb-7">
            <img
              src={SITE_CONFIG.logoUrl}
              alt="Funmedia Nepal"
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-12 w-auto select-none object-contain sm:h-14"
            />
            <div className="text-left sm:text-right">
              <div className="font-mono text-xs font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
                Page 01 / {THAMEL_CARNIVAL_PROPOSAL_TOTAL_PAGES} · REF: {data.referenceId}
              </div>
              <div className="mt-1 text-xs text-stone-300">
                Government-Supported Tourism &amp; Cultural Festival Proposal · {data.location}
              </div>
            </div>
          </div>

          {/* Primary Cover Display Typography */}
          <div className="mt-10 max-w-4xl">
            <div className="font-mono text-xs font-bold tracking-[0.22em] text-[#FCA5A5] uppercase sm:text-sm">
              {data.solidarityTheme} · {data.mainObjective}
            </div>

            <h1
              className="font-display mt-4 text-5xl leading-[0.94] font-extrabold tracking-tight text-white uppercase sm:text-6xl lg:text-7xl"
              style={{ textWrap: 'balance' }}
            >
              {data.eventName}
            </h1>

            <p className="font-display mt-5 text-lg font-extrabold tracking-[0.12em] text-[#F59E0B] uppercase sm:text-2xl">
              {data.tagline}
            </p>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-200 sm:text-base">
              A two-day, free-access, five-stage cultural and tourism festival activating Thamel,
              Kathmandu—uniting Nepali heritage ensembles, contemporary headline artists, independent
              musicians, culinary entrepreneurs, and creative youth in peaceful solidarity.
            </p>
          </div>

          {/* Key Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3 print:hidden">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloadState === 'downloading'}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 bg-[#F59E0B] px-6 py-3 text-xs font-extrabold tracking-[0.14em] whitespace-nowrap text-[#0B0A09] uppercase transition-colors hover:bg-[#FBBF24] disabled:opacity-70"
            >
              {downloadState === 'downloaded' ? (
                <>
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>22-Page PDF Saved</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    {downloadState === 'downloading' && progress
                      ? `Preparing PDF (${progress.loaded}/${progress.total})...`
                      : `Download 22-Page PDF Deck`}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 border border-white/25 bg-white/10 px-5 py-3 text-xs font-bold tracking-[0.14em] whitespace-nowrap text-white uppercase transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
            >
              <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Print Proposal</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 border border-[#DC2626]/60 bg-[#DC2626]/20 px-5 py-3 text-xs font-bold tracking-[0.14em] whitespace-nowrap text-white uppercase transition-colors hover:bg-[#DC2626]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Consult Producer</span>
            </a>
          </div>

          {/* 4 Cover Highlight Blocks */}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#F59E0B]/40 bg-[#14110F]/90 p-5">
              <div className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                Proposed Gov Funding
              </div>
              <div className="font-mono mt-1.5 text-2xl font-extrabold text-white tabular-nums">
                {data.fundingHeadline}
              </div>
              <div className="mt-1 text-xs text-stone-300">
                100% Production &amp; Ops Budget ({data.fundingAmountLabel})
              </div>
            </div>

            <div className="border border-white/15 bg-[#14110F]/90 p-5">
              <div className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                Festival Architecture
              </div>
              <div className="font-mono mt-1.5 text-2xl font-extrabold text-white tabular-nums">
                5 Stages · 2 Days
              </div>
              <div className="mt-1 text-xs text-stone-300">Free public entry across Thamel</div>
            </div>

            <div className="border border-white/15 bg-[#14110F]/90 p-5">
              <div className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                Attendance Target
              </div>
              <div className="font-mono mt-1.5 text-2xl font-extrabold text-white tabular-nums">
                20,000–30,000
              </div>
              <div className="mt-1 text-xs text-stone-300">
                Unique visitors (subject to site capacity)
              </div>
            </div>

            <div className="border border-[#DC2626]/40 bg-[#14110F]/90 p-5">
              <div className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#FCA5A5] uppercase">
                Projected Economic Value
              </div>
              <div className="font-mono mt-1.5 text-2xl font-extrabold text-[#FBBF24] tabular-nums">
                NPR 2.40 Crore
              </div>
              <div className="mt-1 text-xs text-stone-300">
                1.10 Cr Gov Grant + 1.30 Cr Commercial Target
              </div>
            </div>
          </div>

          {/* Prepared For Institutions */}
          <div className="mt-6 border border-white/12 bg-[#12100E]/90 p-5">
            <div className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
              Submitted For Consideration To
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-stone-200 sm:text-sm">
              {data.stakeholders.map((s) => (
                <span key={s} className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 bg-[#DC2626]" aria-hidden="true" />
                  <span>{s}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* QUICK 22-PAGE SLIDE INDEX BAR */}
      <nav
        aria-label="Proposal page index"
        className="border-b border-white/12 bg-[#12100E] py-3.5 text-white print:hidden"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 pr-2 font-mono text-[11px] font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
              22 Pages:
            </span>
            {PAGE_INDEX.map((item) => (
              <a
                key={item.num}
                href={`#page-${item.num}`}
                className="shrink-0 border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-stone-300 transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
              >
                {item.num} {item.label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* =====================================================================
          PAGE 02: EXECUTIVE SUMMARY
      ====================================================================== */}
      <SlideSection id="page-02">
        <PageBandHeader
          pageNum="02"
          kicker="Executive Summary"
          title="Promoting Tourism, Culture & Peaceful Solidarity in Kathmandu"
          rightNote="Long-Term Vision: Annual International Festival"
        />

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <p className="font-display text-xl leading-snug font-bold text-[#181412] sm:text-2xl">
              {data.executiveSummary.lead}
            </p>
            {data.executiveSummary.paragraphs.map((para) => (
              <p key={para} className="text-sm leading-relaxed text-stone-700 sm:text-base">
                {para}
              </p>
            ))}

            <div className="border border-[#181412]/15 bg-[#181412] p-5 text-white">
              <div className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
                Long-Term Strategic Mandate
              </div>
              <p className="mt-2 text-sm leading-relaxed text-stone-200">
                Establish <strong className="text-white">THAMEL CARNIVAL</strong> as a permanent
                annual international cultural and tourism festival anchored on Kathmandu’s
                hospitality calendar.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            {data.executiveSummary.strategicPillars.map((pillar, idx) => (
              <div
                key={pillar.title}
                className="flex flex-col justify-between border border-stone-300 bg-white p-6"
              >
                <div>
                  <div className="font-mono text-xs font-bold tracking-[0.14em] text-[#DC2626] uppercase">
                    Pillar 0{idx + 1}
                  </div>
                  <h3 className="font-display mt-2 text-lg font-extrabold text-[#181412] uppercase">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-stone-600">{pillar.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 03: EVENT OVERVIEW FACT SHEET
      ====================================================================== */}
      <SlideSection id="page-03" dark>
        <PageBandHeader
          pageNum="03"
          kicker="Event Overview"
          title="Official Festival Parameters & Fact Sheet"
          rightNote="Free Public Access"
          dark
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="overflow-hidden border border-white/15 bg-[#14110F] lg:col-span-8">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/15 bg-[#1C1815]">
                  <th className="px-5 py-3.5 font-mono text-xs font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                    Particulars
                  </th>
                  <th className="px-5 py-3.5 font-mono text-xs font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.eventOverview.map((row, idx) => (
                  <tr
                    key={row.particulars}
                    className={`border-b border-white/10 ${
                      idx % 2 === 1 ? 'bg-white/[0.02]' : ''
                    }`}
                  >
                    <td className="w-56 px-5 py-3.5 font-semibold text-white">
                      {row.particulars}
                    </td>
                    <td className="px-5 py-3.5 text-stone-300">{row.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-5 lg:col-span-4">
            <div className="border border-[#F59E0B]/40 bg-[#171310] p-6">
              <div className="font-mono text-xs font-bold tracking-[0.15em] text-[#F59E0B] uppercase">
                Capacity &amp; Approval Caveat
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-200">
                The projected figure of{' '}
                <strong className="text-white">20,000–30,000 unique visitors</strong> across two
                days is a planning target—strictly subject to engineered site capacity, crowd-flow
                density controls, and statutory municipal clearances.
              </p>
            </div>

            <div className="border border-[#DC2626]/40 bg-[#1B1111] p-6">
              <div className="font-mono text-xs font-bold tracking-[0.15em] text-[#FCA5A5] uppercase">
                Peaceful Solidarity Platform
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-200">
                Organized <strong className="text-white">In Solidarity for Zenz Protest</strong>,
                all programming upholds peaceful civic unity, dignified artistic expression, and
                public safety across every precinct.
              </p>
            </div>
          </div>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 04: FIVE-STAGE FESTIVAL CONCEPT MATRIX
      ====================================================================== */}
      <SlideSection id="page-04">
        <PageBandHeader
          pageNum="04"
          kicker="Five-Stage Festival Concept"
          title="One Thamel · Five Distinct Performance Destinations"
          rightNote="Stages 01 – 05"
        />

        <p className="mb-8 max-w-3xl text-sm leading-relaxed text-stone-700 sm:text-base">
          Five acoustically separated, stylistically distinct stages disperse crowds intelligently
          across Thamel while giving equal stature to Nepal’s traditional ethnic heritage, mainstream
          live music, electronic nightlife, independent acoustic musicians, and urban youth culture.
        </p>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {data.stages.map((st, idx) => (
            <a
              key={st.id}
              href={`#page-${pageNumForStage[st.id]}`}
              className="group flex flex-col justify-between border border-stone-300 bg-white p-5 transition-colors hover:border-[#F59E0B]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-xs font-bold tracking-[0.14em] uppercase"
                    style={{ color: st.accentHex }}
                  >
                    {st.number}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-stone-400">
                    P.{pageNumForStage[st.id]}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-lg font-extrabold text-[#181412] uppercase group-hover:text-[#B45309]">
                  {st.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-stone-600">{st.subtitle}</p>

                <div className="mt-4">
                  <StageIllustrationSvg stage={st.id} />
                </div>

                <ul className="mt-4 space-y-1.5 text-xs text-stone-700">
                  {st.programming.slice(0, 3).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0"
                        style={{ backgroundColor: idx % 2 === 0 ? '#F59E0B' : '#DC2626' }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border-t border-stone-200 pt-3 font-mono text-[11px] text-stone-600">
                <div className="font-bold text-[#181412]">{st.capacityEstimate}</div>
                <div className="mt-0.5 text-stone-500">{st.operatingWindow}</div>
              </div>
            </a>
          ))}
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGES 05–09: INDIVIDUAL DEEP DIVE ON ALL 5 STAGES
      ====================================================================== */}
      {data.stages.map((st, idx) => {
        const pageNum = pageNumForStage[st.id];
        const isDark = idx % 2 === 0;
        const stageImage: string | undefined = 'image' in st ? st.image : undefined;
        const stageImageAlt: string = 'imageAlt' in st && st.imageAlt ? st.imageAlt : st.name;

        return (
          <SlideSection key={st.id} id={`page-${pageNum}`} dark={isDark}>
            <PageBandHeader
              pageNum={pageNum}
              kicker={`${st.number} Specification`}
              title={st.name}
              rightNote={st.operatingWindow}
              dark={isDark}
            />

            <div className="grid gap-8 lg:grid-cols-12">
              {/* Visual Reference + Vector Schematic */}
              <div className="space-y-5 lg:col-span-6">
                {stageImage ? (
                  <div className="overflow-hidden border border-white/15 bg-[#12100E]">
                    <div className="aspect-video w-full overflow-hidden">
                      <ProposalImg src={stageImage} alt={stageImageAlt} />
                    </div>
                    <div
                      className={`border-t px-4 py-2.5 font-mono text-[11px] font-semibold uppercase ${
                        isDark
                          ? 'border-white/10 bg-[#14110F] text-stone-300'
                          : 'border-stone-200 bg-[#181412] text-stone-200'
                      }`}
                    >
                      Stage Concept Render · {st.subtitle}
                    </div>
                  </div>
                ) : (
                  <div className="border border-[#DC2626]/40 bg-[#161113] p-6 text-white">
                    <div className="font-mono text-xs font-bold tracking-[0.16em] text-[#FCA5A5] uppercase">
                      Urban Youth &amp; Zenz Solidarity Hub
                    </div>
                    <h3 className="font-display mt-2 text-2xl font-extrabold uppercase">
                      Youth Culture, Hip-Hop, Street Dance &amp; Live Mural Cypher
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-stone-300">
                      Co-located beside the Art &amp; Solidarity Zone, Stage 5 bridges Nepali hip-hop,
                      b-boy battles, beatboxing, and spoken-word solidarity with live large-format
                      mural art created across both festival days.
                    </p>
                  </div>
                )}

                <div>
                  <div
                    className={`mb-2 font-mono text-[11px] font-bold tracking-[0.14em] uppercase ${
                      isDark ? 'text-[#F59E0B]' : 'text-[#B45309]'
                    }`}
                  >
                    Architectural Stage Elevation &amp; Rigging Schematic
                  </div>
                  <StageIllustrationSvg stage={st.id} />
                </div>
              </div>

              {/* Specification Details */}
              <div className="space-y-5 lg:col-span-6">
                <div
                  className={`border p-5 ${
                    isDark ? 'border-white/12 bg-[#14110F]' : 'border-stone-300 bg-white'
                  }`}
                >
                  <div className="font-mono text-xs font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                    Stage Identity &amp; Scenic Design
                  </div>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isDark ? 'text-stone-200' : 'text-stone-700'
                    }`}
                  >
                    {st.identity}
                  </p>
                  <p
                    className={`mt-3 border-t pt-3 text-xs leading-relaxed ${
                      isDark
                        ? 'border-white/10 text-stone-300'
                        : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    <strong className={isDark ? 'text-white' : 'text-[#181412]'}>
                      Scenic Reference:{' '}
                    </strong>
                    {st.visualReference}
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div
                    className={`border p-5 ${
                      isDark ? 'border-white/12 bg-[#14110F]' : 'border-stone-300 bg-white'
                    }`}
                  >
                    <div className="font-mono text-xs font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                      Programming Lineup Focus
                    </div>
                    <ul
                      className={`mt-3 space-y-2 text-xs leading-relaxed ${
                        isDark ? 'text-stone-300' : 'text-stone-700'
                      }`}
                    >
                      {st.programming.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#F59E0B]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`border p-5 ${
                      isDark ? 'border-white/12 bg-[#14110F]' : 'border-stone-300 bg-white'
                    }`}
                  >
                    <div className="font-mono text-xs font-bold tracking-[0.14em] text-[#FCA5A5] uppercase">
                      Audience &amp; Zone Capacity
                    </div>
                    <p
                      className={`mt-3 text-xs leading-relaxed ${
                        isDark ? 'text-stone-300' : 'text-stone-700'
                      }`}
                    >
                      {st.audienceProfile}
                    </p>
                    <div
                      className={`mt-4 border-t pt-3 font-mono text-xs font-bold ${
                        isDark
                          ? 'border-white/10 text-[#FBBF24]'
                          : 'border-stone-200 text-[#B45309]'
                      }`}
                    >
                      {st.capacityEstimate}
                    </div>
                  </div>
                </div>

                <div
                  className={`border p-5 ${
                    isDark ? 'border-white/12 bg-[#14110F]' : 'border-stone-300 bg-white'
                  }`}
                >
                  <div className="font-mono text-xs font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                    Production &amp; Technical Rider Requirements
                  </div>
                  <ul
                    className={`mt-3 grid gap-2 text-xs sm:grid-cols-2 ${
                      isDark ? 'text-stone-300' : 'text-stone-700'
                    }`}
                  >
                    {st.productionRequirements.map((req) => (
                      <li key={req} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#DC2626]" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </SlideSection>
        );
      })}

      {/* =====================================================================
          PAGE 10: ADDITIONAL CARNIVAL EXPERIENCES
      ====================================================================== */}
      <SlideSection id="page-10">
        <PageBandHeader
          pageNum="10"
          kicker="Additional Carnival Experiences"
          title="Culinary, Artisan, Tourism, Art & Brand Activation Zones"
          rightNote="Multiplying Dwell Time & Local Spend"
        />

        <div className="mb-8 overflow-hidden border border-stone-300 bg-[#12100E]">
          <div className="aspect-[21/8] w-full overflow-hidden">
            <ProposalImg
              src={THAMEL_CARNIVAL_IMAGES.foodMarket}
              alt="Thamel Carnival street food festival, Nepali Newari cuisine stalls, and artisan craft market at dusk"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#14110F] px-5 py-3 text-xs text-stone-200">
            <span className="font-mono font-bold text-[#F59E0B] uppercase">
              Thamel Precinct Experience Zones
            </span>
            <span>
              Connecting five performance stages with local hospitality, artisans, and tourism desks
            </span>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.experiences.map((exp, idx) => (
            <div
              key={exp.number}
              className={`flex flex-col justify-between border border-stone-300 bg-white p-6 ${
                idx === 4 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div>
                <div className="font-mono text-xs font-bold tracking-[0.14em] text-[#B45309] uppercase">
                  Zone {exp.number} · {exp.subtitle}
                </div>
                <h3 className="font-display mt-2 text-xl font-extrabold text-[#181412] uppercase">
                  {exp.title}
                </h3>
                <ul className="mt-4 space-y-2 text-sm text-stone-700">
                  {exp.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#DC2626]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 border-t border-stone-200 pt-3 text-xs leading-relaxed text-stone-600">
                <strong className="text-[#181412]">Economic Participation: </strong>
                {exp.economicBenefit}
              </div>
            </div>
          ))}
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 11: CONCEPTUAL MASTERPLAN & SAFETY CIRCULATION
      ====================================================================== */}
      <SlideSection id="page-11" dark>
        <PageBandHeader
          pageNum="11"
          kicker="Location & Conceptual Masterplan"
          title="Thamel Precinct Spatial Map, Corridors & Emergency Safety"
          rightNote="Conceptual Proposal — Approvals Pending"
          dark
        />

        <ThamelMasterplanSvg />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {data.masterplanZones.map((zone) => (
            <div key={zone.code} className="border border-white/12 bg-[#14110F] p-4">
              <div className="font-mono text-xs font-bold text-[#F59E0B]">{zone.code}</div>
              <div className="mt-1 text-sm font-bold text-white">{zone.name}</div>
              <div className="mt-1 text-xs font-medium text-stone-300">{zone.zone}</div>
              <div className="mt-2 border-t border-white/10 pt-2 text-[11px] text-stone-400">
                {zone.note}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-start gap-3 border border-[#DC2626]/50 bg-[#1F1212] p-5 text-xs leading-relaxed text-stone-200 sm:text-sm">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FCA5A5]" aria-hidden="true" />
          <div>
            <strong className="font-mono text-xs tracking-wider text-[#FCA5A5] uppercase">
              Important Site &amp; Street-Closure Disclaimer:{' '}
            </strong>
            <span>{data.masterplanDisclaimer}</span>
          </div>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 12: TARGET AUDIENCE & TOURISM ECONOMY
      ====================================================================== */}
      <SlideSection id="page-12">
        <PageBandHeader
          pageNum="12"
          kicker="Target Audience"
          title="Visitor Segments & Thamel Hospitality Economy Multiplier"
          rightNote="Target: 20,000–30,000 Visitors"
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.audiences.map((aud) => (
            <div key={aud.segment} className="border border-stone-300 bg-white p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="font-display text-lg font-extrabold text-[#181412] uppercase">
                  {aud.segment}
                </h3>
                <span className="shrink-0 font-mono text-xs font-bold text-[#DC2626] tabular-nums">
                  {aud.share}
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">{aud.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 border border-[#181412]/15 bg-[#181412] p-6 text-white sm:p-8">
          <div className="font-mono text-xs font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
            Direct Benefits to the Thamel Tourism Economy
          </div>
          <p className="mt-3 text-sm leading-relaxed text-stone-200 sm:text-base">
            Concentrating a planned target of <strong className="text-white">20,000–30,000 unique visitors</strong>{' '}
            (subject to approved site capacity and crowd-control arrangements) across two consecutive
            festival days generates immediate room-night demand for Thamel hotels and hostels, increases
            restaurant and café covers, accelerates handicraft purchases, and connects travelers
            directly with licensed trekking and adventure operators.
          </p>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 13: GOVERNMENT SUPPORT & LEDGER SEPARATION MODEL
      ====================================================================== */}
      <SlideSection id="page-13" dark>
        <PageBandHeader
          pageNum="13"
          kicker="Government Support & Funding Model"
          title="100% Government Production Grant & Dual-Track Governance"
          rightNote="Transparent Audit Controls"
          dark
        />

        <div className="mb-8 border border-[#F59E0B]/40 bg-[#171310] p-6">
          <p className="text-sm leading-relaxed text-stone-100 sm:text-base">
            {data.governmentFundingModel.principle}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="border border-white/15 bg-[#14110F] p-6 sm:p-7">
            <div className="font-mono text-xs font-bold tracking-[0.15em] text-[#F59E0B] uppercase">
              Private Event Management Company Mandate
            </div>
            <h3 className="font-display mt-2 text-xl font-extrabold text-white uppercase">
              End-to-End Turnkey Delivery Scope
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-stone-300">
              {data.governmentFundingModel.privatePartnerRole.map((item, idx) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-[#F59E0B]">0{idx + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#DC2626]/40 bg-[#191111] p-6 sm:p-7">
            <div className="font-mono text-xs font-bold tracking-[0.15em] text-[#FCA5A5] uppercase">
              Mandatory Financial Governance
            </div>
            <h3 className="font-display mt-2 text-xl font-extrabold text-white uppercase">
              Grant Protection &amp; Commercial Separation Rules
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-stone-200">
              {data.governmentFundingModel.transparencyRules.map((rule, idx) => (
                <li key={rule} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-[#FCA5A5]">R{idx + 1}</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 14: GOVERNMENT FUNDING REQUIREMENT (NPR 1,10,00,000)
      ====================================================================== */}
      <SlideSection id="page-14">
        <PageBandHeader
          pageNum="14"
          kicker="Government Funding Requirement"
          title="Proposed Government Production Budget: NPR 1,10,00,000"
          rightNote="NPR 1.10 Crore Total"
        />

        <div className="overflow-x-auto border border-stone-300 bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#14110F] text-white">
                <th className="px-4 py-3.5 font-mono text-xs font-bold tracking-wider text-[#F59E0B] uppercase">
                  Code
                </th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold tracking-wider text-[#F59E0B] uppercase">
                  Expense Category
                </th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold tracking-wider text-[#F59E0B] uppercase">
                  Share
                </th>
                <th className="px-4 py-3.5 font-mono text-xs font-bold tracking-wider text-[#F59E0B] uppercase">
                  Operational Allocation Notes
                </th>
                <th className="px-4 py-3.5 text-right font-mono text-xs font-bold tracking-wider text-[#F59E0B] uppercase">
                  Budget (NPR)
                </th>
              </tr>
            </thead>
            <tbody>
              {data.govBudget.map((row, idx) => (
                <tr
                  key={row.code}
                  className={`border-b border-stone-200 ${
                    idx % 2 === 1 ? 'bg-[#FAF8F4]' : 'bg-white'
                  }`}
                >
                  <td className="px-4 py-3 font-mono text-xs font-bold text-[#B45309]">
                    {row.code}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#181412]">{row.category}</td>
                  <td className="w-36 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-16 bg-stone-200">
                        <div
                          className="h-full bg-[#F59E0B]"
                          style={{ width: `${Math.min((row.sharePct / 32) * 100, 100)}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-stone-600 tabular-nums">
                        {row.sharePct.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600">{row.notes}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-[#181412] tabular-nums">
                    {row.amountLabel}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#14110F] text-white">
                <td colSpan={4} className="px-4 py-4 font-display text-base font-extrabold uppercase">
                  Total Proposed Government Funding (100% Approved Operational Budget)
                </td>
                <td className="px-4 py-4 text-right font-mono text-lg font-extrabold text-[#FBBF24] tabular-nums">
                  {data.fundingAmountLabel}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 15: TWO-INSTALLMENT PAYMENT SCHEDULE (80% / 20%)
      ====================================================================== */}
      <SlideSection id="page-15" dark>
        <PageBandHeader
          pageNum="15"
          kicker="Government Payment Release Schedule"
          title="80% Pre-Event & 20% Post-Event Disbursement Framework"
          rightNote="Audit-Gated Final Tranche"
          dark
        />

        <FundingReleaseInfographic />

        <div className="mt-7 grid gap-6 lg:grid-cols-2">
          {data.paymentSchedule.map((tranche, idx) => (
            <div
              key={tranche.stage}
              className={`border p-6 sm:p-7 ${
                idx === 0
                  ? 'border-[#F59E0B]/45 bg-[#171310]'
                  : 'border-[#DC2626]/45 bg-[#1A1111]'
              }`}
            >
              <div
                className={`font-mono text-xs font-bold tracking-[0.14em] uppercase ${
                  idx === 0 ? 'text-[#F59E0B]' : 'text-[#FCA5A5]'
                }`}
              >
                {tranche.shortLabel}
              </div>
              <div className="font-mono mt-2 text-3xl font-extrabold text-white tabular-nums">
                {tranche.amountLabel}
              </div>
              <p className="mt-2 text-xs font-semibold text-[#FDE68A]">{tranche.timing}</p>

              <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-sm text-stone-200">
                {tranche.purpose.map((p) => (
                  <li key={p} className="flex items-start gap-2.5">
                    <span
                      className={`mt-2 h-1.5 w-1.5 shrink-0 ${
                        idx === 0 ? 'bg-[#F59E0B]' : 'bg-[#DC2626]'
                      }`}
                    />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 16: COMMERCIAL REVENUE MODEL & SPONSORSHIP PACKAGES
      ====================================================================== */}
      <SlideSection id="page-16">
        <PageBandHeader
          pageNum="16"
          kicker="Commercial Revenue & Sponsorship Opportunities"
          title="Separate Commercial Track: NPR 1,30,00,000 Target Revenue"
          rightNote="Targets Only · Non-Guaranteed"
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-x-auto border border-stone-300 bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#14110F] text-white">
                    <th className="px-4 py-3 font-mono text-xs font-bold text-[#F59E0B] uppercase">
                      Commercial Revenue Source
                    </th>
                    <th className="px-4 py-3 font-mono text-xs font-bold text-[#F59E0B] uppercase">
                      Share
                    </th>
                    <th className="px-4 py-3 text-right font-mono text-xs font-bold text-[#F59E0B] uppercase">
                      Target (NPR)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.commercialRevenue.map((row, idx) => (
                    <tr
                      key={row.source}
                      className={`border-b border-stone-200 ${
                        idx % 2 === 1 ? 'bg-[#FAF8F4]' : 'bg-white'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#181412]">{row.source}</div>
                        <div className="text-xs text-stone-500">{row.basis}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-stone-600 tabular-nums">
                        {row.sharePct.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-[#181412] tabular-nums">
                        {row.targetLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#14110F] text-white">
                    <td colSpan={2} className="px-4 py-3.5 font-display text-sm font-extrabold uppercase">
                      Total Target Commercial Revenue
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-base font-extrabold text-[#FBBF24] tabular-nums">
                      {data.commercialTargetLabel}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#DC2626]">
              <strong>Disclaimer:</strong> All sponsorship, F&amp;B, vendor, activation, and
              merchandise income projections are non-guaranteed commercial planning targets subject
              to brand demand and executed agreements.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            {data.sponsorshipTiers.map((tier, idx) => (
              <div
                key={tier.name}
                className={`flex flex-col justify-between border p-5 ${
                  idx === 0
                    ? 'border-[#F59E0B] bg-[#14110F] text-white'
                    : 'border-stone-300 bg-white text-[#181412]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span
                      className={`font-mono text-xs font-bold uppercase ${
                        idx === 0 ? 'text-[#F59E0B]' : 'text-[#B45309]'
                      }`}
                    >
                      {tier.slots}
                    </span>
                    <span
                      className={`shrink-0 font-mono text-sm font-extrabold tabular-nums ${
                        idx === 0 ? 'text-[#FBBF24]' : 'text-[#DC2626]'
                      }`}
                    >
                      {tier.investment}
                    </span>
                  </div>
                  <h3 className="font-display mt-1.5 text-lg font-extrabold uppercase">
                    {tier.name}
                  </h3>
                  <ul
                    className={`mt-3 space-y-1.5 text-xs ${
                      idx === 0 ? 'text-stone-300' : 'text-stone-600'
                    }`}
                  >
                    {tier.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#F59E0B]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className={`mt-4 border-t pt-2.5 font-mono text-[11px] ${
                    idx === 0
                      ? 'border-white/10 text-[#FDE68A]'
                      : 'border-stone-200 text-stone-500'
                  }`}
                >
                  {tier.culturalSafeguard}
                </div>
              </div>
            ))}
          </div>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 17: PROJECTED FINANCIAL STATEMENT (P&L) & ECONOMIC VALUE
      ====================================================================== */}
      <SlideSection id="page-17" dark>
        <PageBandHeader
          pageNum="17"
          kicker="Projected Financial Statement (P&L)"
          title="Dual-Track Festival Accounting & NPR 2.40 Crore Economic Value"
          rightNote="No Double-Counting"
          dark
        />

        <EconomicValueInfographic />

        <div className="mt-8 overflow-x-auto border border-white/15 bg-[#14110F]">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/15 bg-[#1C1815]">
                <th className="px-5 py-3.5 font-mono text-xs font-bold text-[#F59E0B] uppercase">
                  Financial Statement Line
                </th>
                <th className="px-5 py-3.5 font-mono text-xs font-bold text-[#F59E0B] uppercase">
                  Classification &amp; Governance Note
                </th>
                <th className="px-5 py-3.5 text-right font-mono text-xs font-bold text-[#F59E0B] uppercase">
                  Amount (NPR)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-white/10">
                <td className="px-5 py-3.5 font-semibold text-white">
                  Government-Funded Event Expenditure
                </td>
                <td className="px-5 py-3.5 text-xs text-stone-300">
                  100% ring-fenced public production &amp; operations grant (never treated as profit)
                </td>
                <td className="px-5 py-3.5 text-right font-mono font-bold text-white tabular-nums">
                  {data.pnlSummary.govFundedExpenditureLabel}
                </td>
              </tr>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <td className="px-5 py-3.5 font-semibold text-white">
                  Additional Commercial Revenue (Target)
                </td>
                <td className="px-5 py-3.5 text-xs text-stone-300">
                  Sponsorships, F&amp;B partners, vendor fees, activations &amp; merchandise (non-guaranteed)
                </td>
                <td className="px-5 py-3.5 text-right font-mono font-bold text-[#FBBF24] tabular-nums">
                  {data.pnlSummary.additionalCommercialRevenueLabel}
                </td>
              </tr>
              <tr className="border-b border-white/10">
                <td className="px-5 py-3.5 font-semibold text-white">
                  Additional Commercial Expenses
                </td>
                <td className="px-5 py-3.5 text-xs text-stone-300">
                  Preliminary modeling assumption (sales, collection, fulfillment, tax &amp; ops costs may arise)
                </td>
                <td className="px-5 py-3.5 text-right font-mono font-bold text-stone-300 tabular-nums">
                  NPR 0*
                </td>
              </tr>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <td className="px-5 py-3.5 font-semibold text-white">
                  Potential Commercial Surplus (Pre-Tax)
                </td>
                <td className="px-5 py-3.5 text-xs text-stone-300">
                  Subject to tax and explicit retention terms in the signed funding agreement
                </td>
                <td className="px-5 py-3.5 text-right font-mono font-bold text-[#FCA5A5] tabular-nums">
                  {data.pnlSummary.potentialCommercialSurplusLabel}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="bg-[#23190F]">
                <td colSpan={2} className="px-5 py-4 font-display text-base font-extrabold text-[#FBBF24] uppercase">
                  Total Projected Festival Economic Value
                </td>
                <td className="px-5 py-4 text-right font-mono text-lg font-extrabold text-[#F59E0B] tabular-nums">
                  {data.pnlSummary.totalEventEconomicValueLabel}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-6 border border-[#DC2626]/40 bg-[#1B1111] p-5">
          <div className="font-mono text-xs font-bold tracking-[0.14em] text-[#FCA5A5] uppercase">
            Strict Financial &amp; Audit Notes
          </div>
          <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-stone-300">
            {data.pnlSummary.rules.map((rule) => (
              <li key={rule}>• {rule}</li>
            ))}
          </ul>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 18: ECONOMIC IMPACT & KPI MEASUREMENT FRAMEWORK
      ====================================================================== */}
      <SlideSection id="page-18">
        <PageBandHeader
          pageNum="18"
          kicker="Tourism & Economic Impact · KPI Framework"
          title="Measurable Public Value & Post-Event Verification"
          rightNote="9 Tracked KPIs"
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="border border-[#181412]/15 bg-[#14110F] p-6 text-white lg:col-span-4">
            <div className="font-mono text-xs font-bold tracking-[0.15em] text-[#F59E0B] uppercase">
              Thamel Economy Benefits
            </div>
            <ul className="mt-4 space-y-3 text-sm text-stone-200">
              {data.economicImpact.benefits.map((b, idx) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#F59E0B]">0{idx + 1}</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-x-auto border border-stone-300 bg-white lg:col-span-8">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#14110F] text-white">
                  <th className="px-4 py-3 font-mono text-xs font-bold text-[#F59E0B] uppercase">
                    Performance Metric
                  </th>
                  <th className="px-4 py-3 font-mono text-xs font-bold text-[#F59E0B] uppercase">
                    Planning Target
                  </th>
                  <th className="px-4 py-3 font-mono text-xs font-bold text-[#F59E0B] uppercase">
                    Verification Method
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.economicImpact.kpis.map((kpi, idx) => (
                  <tr
                    key={kpi.metric}
                    className={`border-b border-stone-200 ${
                      idx % 2 === 1 ? 'bg-[#FAF8F4]' : 'bg-white'
                    }`}
                  >
                    <td className="px-4 py-3 font-semibold text-[#181412]">{kpi.metric}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#DC2626] tabular-nums">
                      {kpi.projected}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-600">{kpi.verificationMethod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 19: MARKETING, BRANDING & COMMUNICATION STRATEGY
      ====================================================================== */}
      <SlideSection id="page-19" dark>
        <PageBandHeader
          pageNum="19"
          kicker="Marketing & PR Strategy"
          title="Domestic, Regional & International Tourism Promotion Engine"
          rightNote="5M+ Digital Impressions"
          dark
        />

        <div className="mb-8 border border-[#F59E0B]/40 bg-[#171310] p-6">
          <div className="font-mono text-xs font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
            Core Campaign Positioning
          </div>
          <div className="font-display mt-2 text-2xl font-extrabold text-white uppercase sm:text-3xl">
            {data.marketingStrategy.primarySlogan}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-4 font-mono text-xs font-bold text-[#FDE68A] uppercase">
            {data.marketingStrategy.supportingMessages.map((msg) => (
              <span key={msg}>· {msg}</span>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {data.marketingStrategy.channels.map((ch, idx) => (
            <div key={ch.pillar} className="border border-white/15 bg-[#14110F] p-6">
              <div className="font-mono text-xs font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                Channel Pillar 0{idx + 1}
              </div>
              <h3 className="font-display mt-2 text-xl font-extrabold text-white uppercase">
                {ch.pillar}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-stone-300">
                {ch.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#DC2626]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 20: PERMISSIONS, SAFETY & OPERATIONS PLAN
      ====================================================================== */}
      <SlideSection id="page-20">
        <PageBandHeader
          pageNum="20"
          kicker="Permissions, Safety & Operations"
          title="13-Point Statutory Compliance, Crowd Safety & Emergency Framework"
          rightNote="Joint Command Centre"
        />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.safetyOperations.map((item, idx) => (
            <div key={item.domain} className="border border-stone-300 bg-white p-5">
              <div className="font-mono text-xs font-bold tracking-[0.12em] text-[#DC2626] uppercase">
                {String(idx + 1).padStart(2, '0')} · {item.domain}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">{item.detail}</p>
            </div>
          ))}
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 21: ORGANISATIONAL STRUCTURE & 60-DAY IMPLEMENTATION TIMELINE
      ====================================================================== */}
      <SlideSection id="page-21" dark>
        <PageBandHeader
          pageNum="21"
          kicker="Organisational Structure & 60-Day Timeline"
          title="Multi-Stakeholder Command & Five-Phase Mobilization"
          rightNote="Days 1 – 60 Roadmap"
          dark
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-white/15 bg-[#14110F] p-6">
              <div className="font-mono text-xs font-bold tracking-[0.15em] text-[#F59E0B] uppercase">
                9 Core Festival Departments
              </div>
              <div className="mt-4 divide-y divide-white/10">
                {data.organisationalStructure.map((dept) => (
                  <div key={dept.department} className="py-2.5">
                    <div className="text-sm font-bold text-white">{dept.department}</div>
                    <div className="text-xs text-stone-400">{dept.responsibility}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#DC2626]/40 bg-[#1A1111] p-6">
              <div className="font-mono text-xs font-bold tracking-[0.15em] text-[#FCA5A5] uppercase">
                Joint Coordination Committee
              </div>
              <ul className="mt-3 space-y-2 text-xs text-stone-200">
                {data.coordinationCouncil.map((c) => (
                  <li key={c} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#F59E0B]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {data.timeline.map((phase) => (
              <div key={phase.window} className="border border-white/15 bg-[#14110F] p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#F59E0B] uppercase">
                    {phase.window}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#FDE68A]">
                    Marketing: {phase.marketingFocus}
                  </span>
                </div>
                <h3 className="font-display mt-1 text-lg font-extrabold text-white uppercase">
                  {phase.title}
                </h3>
                <ul className="mt-3 grid gap-1.5 text-xs text-stone-300 sm:grid-cols-2">
                  {phase.tasks.map((task) => (
                    <li key={task} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#DC2626]" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </SlideSection>

      {/* =====================================================================
          PAGE 22: FIVE-YEAR VISION & FINAL GOVERNMENT REQUEST
      ====================================================================== */}
      <section
        id="page-22"
        className="scroll-mt-24 bg-[#0B0A09] py-16 text-white sm:py-20 print:break-before-page"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PageBandHeader
            pageNum="22"
            kicker="Long-Term Vision & Formal Submission"
            title="Five-Year Annual Roadmap & Government Funding Request"
            rightNote={data.referenceId}
            dark
          />

          <div className="grid gap-4 md:grid-cols-5">
            {data.longTermVision.map((item, idx) => (
              <div
                key={item.year}
                className={`border p-5 ${
                  idx === 4
                    ? 'border-[#F59E0B] bg-[#1A140D]'
                    : 'border-white/15 bg-[#14110F]'
                }`}
              >
                <div className="font-mono text-xs font-bold text-[#F59E0B] uppercase">
                  {item.year}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-stone-200">{item.milestone}</p>
              </div>
            ))}
          </div>

          {/* Closing Declaration & Signatory Block */}
          <div className="mt-10 border border-[#F59E0B]/50 bg-[#14110F] p-7 sm:p-10">
            <div className="font-mono text-xs font-bold tracking-[0.18em] text-[#FCA5A5] uppercase">
              Formal Conclusion &amp; Funding Request
            </div>
            <h3
              className="font-display mt-3 text-2xl font-extrabold text-white uppercase sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {data.finalClosing.headline}
            </h3>
            <p className="font-display mt-2 text-lg font-bold text-[#F59E0B] uppercase sm:text-xl">
              {data.finalClosing.subheadline}
            </p>
            <p className="mt-5 max-w-4xl text-sm leading-relaxed text-stone-300 sm:text-base">
              {data.finalClosing.requestNote}
            </p>
            <p className="font-mono mt-5 text-xs font-bold tracking-[0.18em] text-[#FDE68A] uppercase">
              {data.finalClosing.tagline}
            </p>

            <div className="mt-8 grid gap-6 border-t border-white/12 pt-7 md:grid-cols-3">
              <div>
                <div className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                  Submitted By
                </div>
                <div className="mt-1.5 text-sm font-bold text-white">{data.preparedBy}</div>
                <div className="mt-2 flex items-start gap-2 text-xs text-stone-300">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                  <span>Kathmandu: Uttardhoka, Lazimpat · Pokhara: Damside</span>
                </div>
              </div>

              <div>
                <div className="font-mono text-[11px] font-bold tracking-[0.14em] text-[#F59E0B] uppercase">
                  Producer Direct Contact
                </div>
                <div className="mt-1.5 space-y-1.5 text-xs text-stone-300">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>{SITE_CONFIG.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>{SITE_CONFIG.whatsappDisplay}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 md:justify-end print:hidden">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadState === 'downloading'}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 bg-[#F59E0B] px-5 py-2.5 text-xs font-extrabold tracking-wider whitespace-nowrap text-[#0B0A09] uppercase transition-colors hover:bg-[#FBBF24]"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>
                    {downloadState === 'downloading' ? 'Generating...' : 'Download PDF (22p)'}
                  </span>
                </button>

                <Link
                  to="/admin"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold tracking-wider whitespace-nowrap text-white uppercase transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                >
                  <span>Admin Vault</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
