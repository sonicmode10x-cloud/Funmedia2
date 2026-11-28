import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Download,
  Mail,
  MapPin,
  MessageCircle,
  Printer,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Reveal } from '../components/Reveal';
import { SEOHead } from '../components/SEOHead';
import { GALLERY_IMAGES } from '../data/gallery';
import { HILIFE_PROPOSAL } from '../data/hilifeProposal';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { PROCESS_STEPS, SITE_CONFIG, WHY_FUNMEDIA_STRENGTHS } from '../data/site';
import { trackEvent } from '../utils/analytics';
import {
  downloadHilifeProposalPdf,
  HILIFE_PROPOSAL_TOTAL_PAGES,
} from '../utils/hilifeProposalPdf';
import { buildBreadcrumbSchema, getCanonicalUrl } from '../utils/seo';
import { getWhatsAppUrl } from '../utils/whatsapp';

export function HilifeProposalPage() {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);

  async function handleDownloadPdf() {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    setProgress({ loaded: 0, total: GALLERY_IMAGES.length });

    try {
      await downloadHilifeProposalPdf((loaded, total) => {
        setProgress({ loaded, total });
      });
      trackEvent('hilife_proposal_pdf_download', {
        client: HILIFE_PROPOSAL.brandLegalName,
        pages: HILIFE_PROPOSAL_TOTAL_PAGES,
        photos: GALLERY_IMAGES.length,
      });
      setDownloadState('downloaded');
      setProgress(null);
      window.setTimeout(() => {
        setDownloadState('idle');
      }, 4000);
    } catch {
      setDownloadState('idle');
      setProgress(null);
    }
  }

  function handlePrint() {
    trackEvent('hilife_proposal_print', { client: HILIFE_PROPOSAL.brandLegalName });
    window.print();
  }

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Admin Proposals', path: '/admin' },
    { label: 'Hilife Foods', path: '/admin/proposals/hilife' },
  ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Digital Marketing Proposal — Hilife Foods × Funmedia',
    description:
      'Digital marketing strategy, video and static content production, and social media management proposal prepared by Funmedia for Hilife Agro and Foods Industries Ltd.',
    url: getCanonicalUrl('/admin/proposals/hilife'),
  };

  const whatsappShareUrl = getWhatsAppUrl(
    `Hello Funmedia, I reviewed the Digital Marketing Proposal (${HILIFE_PROPOSAL.referenceId}) for Hilife Foods and would like to discuss next steps.`,
  );

  return (
    <>
      <SEOHead
        title="Digital Marketing Proposal | Hilife Foods × Funmedia"
        description="Comprehensive digital marketing, short-form video, static content, and social media management proposal prepared by Funmedia for Hilife Agro and Foods Industries Ltd., paired with the Funmedia agency brochure."
        keywords="Hilife Foods Digital Marketing Proposal, FMCG Marketing Agency Nepal, Food Content Production Nepal, Funmedia Brochure"
        canonicalPath="/admin/proposals/hilife"
        noindex
        schema={[pageSchema, buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* COVER / HERO SECTION */}
      <section className="bg-[#090909] pt-10 pb-16 text-white sm:pt-12 lg:pt-14 lg:pb-20 print:bg-[#090909] print:pt-10 print:pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="print:hidden">
            <Breadcrumbs items={breadcrumbs} variant="dark" />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-6 border-b border-white/12 pb-8">
            <img
              src={SITE_CONFIG.logoUrl}
              alt="Funmedia Marketing Agency"
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-14 w-auto select-none object-contain sm:h-16"
            />
            <div className="text-left text-xs text-white/65 sm:text-right">
              <div className="font-mono font-semibold text-white tabular-nums">
                REF: {HILIFE_PROPOSAL.referenceId}
              </div>
              <div className="mt-1">
                Prepared by {HILIFE_PROPOSAL.preparedBy} · Proposal + Agency Brochure
              </div>
            </div>
          </div>

          <div className="mt-10">
            <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
              {HILIFE_PROPOSAL.partnershipTitle}
            </p>
            <h1 className="font-display mt-3 max-w-4xl text-4xl leading-[0.98] font-extrabold tracking-tight text-white uppercase [text-wrap:balance] sm:text-5xl lg:text-6xl">
              {HILIFE_PROPOSAL.title}
            </h1>

            {/* Metadata Strip */}
            <div className="mt-6 grid gap-4 border-y border-white/12 py-5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-white/50 uppercase">
                  Brand
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {HILIFE_PROPOSAL.brandLegalName}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-white/50 uppercase">
                  Industry
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {HILIFE_PROPOSAL.industry}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-white/50 uppercase">
                  Platforms
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {HILIFE_PROPOSAL.platforms}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold tracking-[0.14em] text-white/50 uppercase">
                  Monthly Investment
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                  {HILIFE_PROPOSAL.investment.totalHeadline}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <p className="max-w-3xl text-base leading-relaxed text-white/80">
                {HILIFE_PROPOSAL.subtitle}
              </p>
            </div>

            {/* Action Controls */}
            <div className="mt-8 flex flex-wrap items-center gap-4 print:hidden">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadState === 'downloading'}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#FF4F17] px-7 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e54310] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F17] disabled:opacity-75"
              >
                {downloadState === 'downloaded' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Proposal &amp; Brochure Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      {downloadState === 'downloading' && progress
                        ? `Preparing PDF (${progress.loaded}/${progress.total})...`
                        : 'Download Full Proposal + Brochure (PDF)'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#FF4F17] hover:text-[#FF4F17]"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Print View</span>
              </button>

              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'hilife_proposal_hero' })}
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/80 whitespace-nowrap shrink-0 transition-colors hover:text-[#FF4F17]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                <span>Discuss on WhatsApp ({SITE_CONFIG.whatsappDisplay})</span>
              </a>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/55 print:hidden">
              <span className="tabular-nums">{HILIFE_PROPOSAL_TOTAL_PAGES} Pages (A4 PDF)</span>
              <span aria-hidden="true">·</span>
              <span>Full Hilife Foods Proposal (Sections 01–13)</span>
              <span aria-hidden="true">·</span>
              <span>Embedded Funmedia Company Brochure</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">All {GALLERY_IMAGES.length} Work Photos</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PART I: HILIFE FOODS DIGITAL MARKETING PROPOSAL (SECTIONS 01–13)      */}
      {/* ===================================================================== */}
      <section className="bg-white py-16 text-[#090909] sm:py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-[#090909]/12 pb-6">
            <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
              Part I · Digital Marketing Proposal
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-4xl">
              {HILIFE_PROPOSAL.partnershipTitle}
            </h2>
          </div>

          <div className="mt-12 space-y-14">
            {/* 01. INTRODUCTION */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    01.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Introduction
                  </h3>
                </div>
                <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-[#3F3F46]">
                  {HILIFE_PROPOSAL.introduction.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 02. MARKETING OBJECTIVES */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    02.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Marketing Objectives
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#52525B]">{HILIFE_PROPOSAL.objectivesIntro}</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {HILIFE_PROPOSAL.objectives.map((obj, idx) => (
                    <div
                      key={obj.title}
                      className="rounded-xl border border-[#090909]/10 bg-[#FAFAFA] p-5"
                    >
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                          0{idx + 1}
                        </span>
                        <h4 className="font-display text-base font-bold text-[#090909]">
                          {obj.title}
                        </h4>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                        {obj.description}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 03. TARGET AUDIENCE */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    03.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Target Audience
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#52525B]">
                  {HILIFE_PROPOSAL.targetAudienceIntro}
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {HILIFE_PROPOSAL.targetAudience.map((segment, idx) => (
                    <div
                      key={segment.title}
                      className="border-t-2 border-[#FF4F17] bg-white pt-4 pr-2"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                          0{idx + 1}
                        </span>
                        <h4 className="font-display text-base font-bold text-[#090909]">
                          {segment.title}
                        </h4>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
                        {segment.description}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 04. CONTENT STRATEGY */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    04.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Content Strategy
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#52525B]">
                  {HILIFE_PROPOSAL.contentStrategyIntro}
                </p>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {HILIFE_PROPOSAL.contentCategories.map((cat, idx) => (
                    <div
                      key={cat.code}
                      className={`rounded-2xl border border-[#090909]/10 bg-[#FAFAFA] p-6 ${
                        idx === HILIFE_PROPOSAL.contentCategories.length - 1 ? 'md:col-span-2' : ''
                      }`}
                    >
                      <div className="flex items-baseline gap-2.5 border-b border-[#090909]/10 pb-3">
                        <span className="font-mono text-sm font-bold text-[#FF4F17]">
                          {cat.code}.
                        </span>
                        <h4 className="font-display text-lg font-extrabold text-[#090909]">
                          {cat.title}
                        </h4>
                      </div>
                      <ul
                        className={`mt-4 grid gap-2.5 text-sm text-[#3F3F46] ${
                          idx === HILIFE_PROPOSAL.contentCategories.length - 1
                            ? 'sm:grid-cols-2'
                            : ''
                        }`}
                      >
                        {cat.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2.5">
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF4F17]"
                              aria-hidden="true"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* 05. VIDEO CONTENT STRATEGY */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    05.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Video Content Strategy
                  </h3>
                </div>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3F46]">
                  {HILIFE_PROPOSAL.videoStrategy.intro}
                </p>

                <div className="mt-6">
                  <h4 className="text-xs font-bold tracking-[0.16em] text-[#FF4F17] uppercase">
                    {HILIFE_PROPOSAL.videoStrategy.categoriesLabel}
                  </h4>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {HILIFE_PROPOSAL.videoStrategy.categories.map((cat, idx) => (
                      <div
                        key={cat.title}
                        className={`rounded-xl border border-[#090909]/10 bg-[#FAFAFA] p-4 ${
                          idx === HILIFE_PROPOSAL.videoStrategy.categories.length - 1
                            ? 'sm:col-span-2 lg:col-span-3'
                            : ''
                        }`}
                      >
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span className="font-display text-sm font-bold text-[#090909]">
                            {cat.title}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-[#52525B]">{cat.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-[#090909] p-6 text-white sm:p-7">
                  <div className="text-xs font-bold tracking-[0.16em] text-[#FF4F17] uppercase">
                    {HILIFE_PROPOSAL.videoStrategy.creativeDirectionTitle}
                  </div>
                  <div className="mt-3 space-y-3 text-sm leading-relaxed text-white/85">
                    {HILIFE_PROPOSAL.videoStrategy.creativeDirection.map((para) => (
                      <p key={para}>{para}</p>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 06. STATIC & CAROUSEL CONTENT STRATEGY */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    06.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Static &amp; Carousel Content Strategy
                  </h3>
                </div>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#3F3F46]">
                  {HILIFE_PROPOSAL.staticStrategy.intro}
                </p>

                <div className="mt-6">
                  <h4 className="text-xs font-bold tracking-[0.16em] text-[#FF4F17] uppercase">
                    {HILIFE_PROPOSAL.staticStrategy.typesLabel}
                  </h4>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {HILIFE_PROPOSAL.staticStrategy.contentTypes.map((item, idx) => (
                      <div
                        key={item}
                        className="flex items-start gap-3 rounded-xl border border-[#090909]/10 bg-white p-4"
                      >
                        <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="text-sm text-[#18181B]">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="mt-6 border-l-2 border-[#FF4F17] pl-4 text-sm leading-relaxed text-[#52525B]">
                  {HILIFE_PROPOSAL.staticStrategy.closingNote}
                </p>
              </article>
            </Reveal>

            {/* 07. MONTHLY CONTENT DELIVERABLES */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    07.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Monthly Content Deliverables
                  </h3>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#090909]/12">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#090909] text-xs font-bold tracking-wider text-white uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Deliverable</th>
                        <th className="px-5 py-3.5 text-right">Monthly Quantity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#090909]/10 bg-white">
                      {HILIFE_PROPOSAL.deliverables.rows.map((row) => (
                        <tr key={row.deliverable}>
                          <td className="px-5 py-3.5 font-medium text-[#090909]">
                            {row.deliverable}
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono font-bold text-[#FF4F17] tabular-nums">
                            {row.quantity}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[#090909] text-white">
                        <td className="px-5 py-4 font-display text-base font-extrabold uppercase">
                          {HILIFE_PROPOSAL.deliverables.totalHeadline}
                        </td>
                        <td className="px-5 py-4 text-right font-mono text-xs font-bold tracking-wider text-[#FF4F17] uppercase">
                          6 Videos + 20 Static &amp; Carousel
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <div className="rounded-2xl border border-[#090909]/10 bg-[#FAFAFA] p-6">
                    <h4 className="font-display text-base font-extrabold text-[#090909] uppercase">
                      {HILIFE_PROPOSAL.deliverables.videoProductionTitle}
                    </h4>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#3F3F46]">
                      {HILIFE_PROPOSAL.deliverables.videoProduction.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF4F17]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#090909]/10 bg-[#FAFAFA] p-6">
                    <h4 className="font-display text-base font-extrabold text-[#090909] uppercase">
                      {HILIFE_PROPOSAL.deliverables.staticProductionTitle}
                    </h4>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#3F3F46]">
                      {HILIFE_PROPOSAL.deliverables.staticProduction.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF4F17]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-5 border-l-2 border-[#FF4F17] pl-4 text-sm leading-relaxed text-[#52525B]">
                  {HILIFE_PROPOSAL.deliverables.closingNote}
                </p>
              </article>
            </Reveal>

            {/* 08. SOCIAL MEDIA MANAGEMENT */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    08.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Social Media Management
                  </h3>
                </div>
                <p className="mt-4 text-sm text-[#52525B]">
                  {HILIFE_PROPOSAL.socialMediaManagement.intro}
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {HILIFE_PROPOSAL.socialMediaManagement.items.map((item, idx) => (
                    <div
                      key={item}
                      className={`flex items-start gap-3 rounded-xl border border-[#090909]/10 bg-[#FAFAFA] p-4 ${
                        idx === HILIFE_PROPOSAL.socialMediaManagement.items.length - 1
                          ? 'sm:col-span-2'
                          : ''
                      }`}
                    >
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-medium text-[#090909]">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-xl bg-[#090909] px-5 py-4 text-sm text-white/90">
                  {HILIFE_PROPOSAL.socialMediaManagement.objectiveNote}
                </div>
              </article>
            </Reveal>

            {/* 09. REPORTING & PERFORMANCE MEASUREMENT */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    09.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Reporting &amp; Performance Measurement
                  </h3>
                </div>
                <p className="mt-4 text-base leading-relaxed text-[#3F3F46]">
                  {HILIFE_PROPOSAL.reporting.intro}
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {HILIFE_PROPOSAL.reporting.kpis.map((kpi, idx) => (
                    <div
                      key={kpi}
                      className={`rounded-xl border border-[#090909]/10 bg-[#FAFAFA] p-4 ${
                        idx === HILIFE_PROPOSAL.reporting.kpis.length - 1
                          ? 'sm:col-span-2 lg:col-span-3'
                          : ''
                      }`}
                    >
                      <div className="font-mono text-[11px] font-bold text-[#FF4F17] uppercase tabular-nums">
                        KPI 0{idx + 1}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#090909]">{kpi}</div>
                    </div>
                  ))}
                </div>
                <p className="mt-5 border-l-2 border-[#FF4F17] pl-4 text-sm leading-relaxed text-[#52525B]">
                  {HILIFE_PROPOSAL.reporting.closingNote}
                </p>
              </article>
            </Reveal>

            {/* 10. EXPECTED OUTCOMES */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    10.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Expected Outcomes
                  </h3>
                </div>
                <ol className="mt-6 grid gap-3 sm:grid-cols-2">
                  {HILIFE_PROPOSAL.expectedOutcomes.map((outcome, idx) => (
                    <li
                      key={outcome}
                      className={`flex items-start gap-3 rounded-xl border border-[#090909]/10 bg-white p-4 ${
                        idx === HILIFE_PROPOSAL.expectedOutcomes.length - 1 ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-[#18181B]">{outcome}</span>
                    </li>
                  ))}
                </ol>
              </article>
            </Reveal>

            {/* 11. WHY FUNMEDIA? */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    11.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Why Funmedia?
                  </h3>
                </div>
                <div className="mt-4 max-w-3xl space-y-3 text-base leading-relaxed text-[#3F3F46]">
                  {HILIFE_PROPOSAL.whyFunmedia.intro.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
                <div className="mt-6">
                  <h4 className="text-xs font-bold tracking-[0.16em] text-[#FF4F17] uppercase">
                    {HILIFE_PROPOSAL.whyFunmedia.bringsLabel}
                  </h4>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {HILIFE_PROPOSAL.whyFunmedia.brings.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2.5 rounded-xl border border-[#090909]/10 bg-[#FAFAFA] p-4 text-sm font-medium text-[#090909]"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF4F17]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="mt-6 rounded-xl bg-[#090909] px-5 py-4 text-sm leading-relaxed text-white/90">
                  {HILIFE_PROPOSAL.whyFunmedia.closing}
                </p>
              </article>
            </Reveal>

            {/* 12. INVESTMENT & PRICING */}
            <Reveal>
              <article className="border-b border-[#090909]/10 pb-12">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    12.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Investment &amp; Pricing
                  </h3>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#090909]/12">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#090909] text-xs font-bold tracking-wider text-white uppercase">
                      <tr>
                        <th className="px-5 py-3.5">Description</th>
                        <th className="px-5 py-3.5 text-right">Investment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#090909]/10 bg-white">
                      {HILIFE_PROPOSAL.investment.tableRows.map((row) => (
                        <tr
                          key={row.description}
                          className={row.isTotal ? 'bg-[#090909] text-white' : ''}
                        >
                          <td
                            className={`px-5 py-4 ${
                              row.isTotal
                                ? 'font-display text-base font-extrabold uppercase'
                                : 'font-medium text-[#090909]'
                            }`}
                          >
                            {row.description}
                          </td>
                          <td
                            className={`px-5 py-4 text-right font-mono font-bold tabular-nums ${
                              row.isTotal ? 'text-lg text-[#FF4F17]' : 'text-[#090909]'
                            }`}
                          >
                            {row.amount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <div className="rounded-2xl border border-[#090909]/10 bg-[#FAFAFA] p-6">
                    <h4 className="font-display text-base font-extrabold text-[#090909] uppercase">
                      {HILIFE_PROPOSAL.investment.packageIncludesTitle}
                    </h4>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#3F3F46]">
                      {HILIFE_PROPOSAL.investment.packageIncludes.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF4F17]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#090909]/10 bg-white p-6">
                    <h4 className="font-display text-base font-extrabold text-[#090909] uppercase">
                      {HILIFE_PROPOSAL.investment.additionalServicesTitle}
                    </h4>
                    <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#52525B]">
                      {HILIFE_PROPOSAL.investment.additionalServices.map((para) => (
                        <p key={para}>{para}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* 13. NEXT STEPS & SIGNATURE */}
            <Reveal>
              <article>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                    13.
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#090909] uppercase">
                    Next Steps
                  </h3>
                </div>

                <ol className="mt-6 space-y-3">
                  {HILIFE_PROPOSAL.nextSteps.map((step, idx) => (
                    <li
                      key={step}
                      className="flex items-start gap-4 rounded-xl border border-[#090909]/10 bg-[#FAFAFA] p-4"
                    >
                      <span className="font-mono text-sm font-bold text-[#FF4F17] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-[#090909]">{step}</span>
                    </li>
                  ))}
                </ol>

                {/* Executive Closing Signature Card */}
                <div className="mt-10 overflow-hidden rounded-2xl bg-[#090909] text-white">
                  <div className="h-1.5 w-full bg-[#FF4F17]" aria-hidden="true" />
                  <div className="p-7 sm:p-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/12 pb-5">
                      <div className="font-display text-2xl font-extrabold tracking-tight text-[#FF4F17]">
                        {HILIFE_PROPOSAL.signature.agency}
                      </div>
                      <div className="font-display text-sm font-bold text-white sm:text-base">
                        {HILIFE_PROPOSAL.signature.motto}
                      </div>
                    </div>
                    <p className="mt-5 max-w-3xl text-sm leading-relaxed text-white/80">
                      {HILIFE_PROPOSAL.signature.closingNote}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/75">
                      <a
                        href={HILIFE_PROPOSAL.signature.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-white hover:text-[#FF4F17]"
                      >
                        Website: {HILIFE_PROPOSAL.signature.website}
                      </a>
                      <span aria-hidden="true">·</span>
                      <span>WhatsApp: {SITE_CONFIG.whatsappDisplay}</span>
                      <span aria-hidden="true">·</span>
                      <span>Email: {SITE_CONFIG.email}</span>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* PART II: COMBINED FUNMEDIA COMPANY BROCHURE                           */}
      {/* ===================================================================== */}
      <section className="border-t border-white/10 bg-[#090909] py-16 text-white sm:py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="border-b border-white/12 pb-8">
              <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                Part II · Combined Funmedia Company Brochure
              </p>
              <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white uppercase sm:text-4xl">
                Agency Credentials, Process &amp; Visual Portfolio
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-base">
                Operating from Lazimpat (Kathmandu) and Damside (Pokhara), Funmedia brings strategy,
                cinema-grade food and commercial production, social media management, performance
                advertising, and web development under one roof.
              </p>
            </div>
          </Reveal>

          {/* Agency Strengths */}
          <Reveal delay={0.04}>
            <div className="mt-12">
              <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                01. Why Brands Partner With Funmedia
              </h3>
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {WHY_FUNMEDIA_STRENGTHS.map((item) => (
                  <div key={item.number} className="border-t border-white/12 pt-5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        {item.number}
                      </span>
                      <h4 className="font-display text-lg font-bold text-white">{item.title}</h4>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* 5-Step Methodology */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                02. Five-Step Delivery Process
              </h3>
              <div className="mt-6 space-y-3">
                {PROCESS_STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
                  >
                    <div className="flex items-center gap-3 sm:col-span-4">
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        {step.number}
                      </span>
                      <span className="font-display text-base font-bold text-white">
                        {step.title}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-white/70 sm:col-span-8">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* All 12 Core Capabilities */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                    03. Full-Service Capabilities
                  </h3>
                  <p className="font-display mt-1 text-2xl font-extrabold text-white uppercase">
                    12 Core Services Under One Roof
                  </p>
                </div>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white/75 hover:text-[#FF4F17] print:hidden"
                >
                  <span>Explore service pages</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                {SERVICES.slice(0, 12).map((service) => (
                  <div key={service.slug} className="border-t border-white/12 pt-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#FF4F17] tabular-nums">
                        {service.number}
                      </span>
                      <h4 className="font-display text-base font-bold text-white">
                        {service.title}
                      </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/65">
                      {service.shortDescription}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Visual Portfolio — All 36 Photos of Our Works */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                    04. Visual Portfolio
                  </h3>
                  <p className="font-display mt-1 text-2xl font-extrabold text-white uppercase">
                    Our Works Gallery
                  </p>
                </div>
                <span className="text-xs text-white/60 tabular-nums">
                  All {GALLERY_IMAGES.length} Photos Included in Proposal PDF
                </span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-6 sm:gap-3">
                {GALLERY_IMAGES.map((photo) => (
                  <div
                    key={photo.src}
                    className="aspect-square overflow-hidden rounded-lg bg-white/5"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="pointer-events-none block h-full w-full select-none object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Featured Clients & Offices */}
          <Reveal delay={0.05}>
            <div className="mt-14 border-t border-white/12 pt-12">
              <h3 className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
                05. Selected Collaborations &amp; Offices
              </h3>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {PROJECTS.slice(0, 6).map((project) => (
                  <div
                    key={project.slug}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="text-[11px] font-semibold text-[#FF4F17]">
                      {project.category} · {project.industry}
                    </div>
                    <h4 className="font-display mt-1 text-base font-bold text-white">
                      {project.clientName}
                    </h4>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/65">
                      {project.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Offices & Bottom Download Action */}
              <div className="mt-10 grid gap-6 rounded-2xl border border-white/12 bg-[#121214] p-6 sm:grid-cols-2 sm:p-8">
                <div className="space-y-3">
                  <div className="text-xs font-bold tracking-[0.16em] text-[#FF4F17] uppercase">
                    Direct Contact &amp; Offices
                  </div>
                  <div className="space-y-2 text-sm text-white/85">
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 font-semibold text-white hover:text-[#FF4F17]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                      <span>WhatsApp: {SITE_CONFIG.whatsappDisplay}</span>
                    </a>
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="flex items-center gap-2 text-white/80 hover:text-[#FF4F17]"
                    >
                      <Mail className="h-4 w-4 text-[#FF4F17]" aria-hidden="true" />
                      <span>{SITE_CONFIG.email}</span>
                    </a>
                    <div className="flex items-start gap-2 pt-1 text-xs text-white/70">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4F17]" aria-hidden="true" />
                      <div className="space-y-0.5">
                        {SITE_CONFIG.offices.map((office) => (
                          <div key={office.city}>
                            <strong className="text-white">{office.city}:</strong> {office.address}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 sm:items-end sm:text-right print:hidden">
                  <div>
                    <div className="font-display text-lg font-extrabold text-white">
                      Ready to Download or Present?
                    </div>
                    <p className="mt-1 text-xs text-white/65">
                      Exports all 13 Hilife Foods proposal sections, the complete Funmedia brochure,
                      and all {GALLERY_IMAGES.length} work photos in one {HILIFE_PROPOSAL_TOTAL_PAGES}-page PDF.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={downloadState === 'downloading'}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#FF4F17] px-7 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap transition-colors hover:bg-[#e54310] disabled:opacity-75"
                  >
                    {downloadState === 'downloaded' ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>PDF Downloaded</span>
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span className="tabular-nums">
                          {downloadState === 'downloading' && progress
                            ? `Preparing PDF (${progress.loaded}/${progress.total})...`
                            : 'Download Full PDF'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
