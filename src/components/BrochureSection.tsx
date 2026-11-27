import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Download, FileText } from 'lucide-react';
import { GALLERY_IMAGES } from '../data/gallery';
import { SITE_CONFIG } from '../data/site';
import { trackEvent } from '../utils/analytics';
import { BROCHURE_TOTAL_PAGES, downloadFunmediaBrochure } from '../utils/brochurePdf';
import { getWhatsAppUrl } from '../utils/whatsapp';
import { Reveal } from './Reveal';

const PHOTO_COUNT = GALLERY_IMAGES.length;

const BROCHURE_HIGHLIGHTS = [
  {
    metric: '12',
    label: 'Core Services',
    detail: 'Digital marketing, social media, video, ads, events & web',
  },
  {
    metric: String(PHOTO_COUNT),
    label: 'Portfolio Works',
    detail: 'Full visual showcase of our campaigns, venues & shoots',
  },
  {
    metric: '02',
    label: 'Nepal Offices',
    detail: 'Lazimpat, Kathmandu & Damside, Pokhara',
  },
];

const COVER_CONTENTS = [
  { num: '01', label: 'Agency Overview & Methodology' },
  { num: '02', label: '12 Full-Service Capabilities' },
  { num: '03', label: `Visual Portfolio (${PHOTO_COUNT} Works)` },
  { num: '04', label: 'Client Roster & Office Contacts' },
];

export function BrochureSection() {
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'downloaded'>('idle');
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);

  async function handleDownload() {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    setProgress({ loaded: 0, total: PHOTO_COUNT });

    try {
      await downloadFunmediaBrochure((loaded, total) => {
        setProgress({ loaded, total });
      });
      trackEvent('brochure_download', {
        format: 'pdf',
        source: 'brochure_section',
        photoCount: PHOTO_COUNT,
      });
      setDownloadState('downloaded');
      setProgress(null);
      window.setTimeout(() => {
        setDownloadState('idle');
      }, 3200);
    } catch {
      setDownloadState('idle');
      setProgress(null);
    }
  }

  return (
    <section
      id="brochure"
      aria-labelledby="brochure-heading"
      className="border-t border-white/10 bg-[#090909] py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Editorial Details & Primary Download Action */}
          <Reveal className="lg:col-span-7">
            <p className="text-xs font-bold tracking-[0.18em] text-[#FF4F17] uppercase">
              Agency Proposal &amp; Brochure
            </p>
            <h2
              id="brochure-heading"
              className="font-display mt-3 max-w-xl text-3xl leading-[1.06] font-extrabold tracking-tight text-white [text-wrap:balance] sm:text-4xl lg:text-5xl"
            >
              Download the Funmedia Agency Brochure
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              Get our complete agency proposal in one shareable PDF—featuring all 12 creative and digital marketing services, our five-step delivery workflow, all {PHOTO_COUNT} portfolio photographs of our works, and direct contacts in Kathmandu and Pokhara.
            </p>

            {/* Clean Hairline-Separated Highlights */}
            <div className="mt-8 grid gap-6 border-y border-white/12 py-6 sm:grid-cols-3">
              {BROCHURE_HIGHLIGHTS.map((item) => (
                <div key={item.label}>
                  <div className="font-display text-2xl font-extrabold tracking-tight text-white tabular-nums">
                    {item.metric}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">{item.label}</div>
                  <p className="mt-1 text-xs leading-relaxed text-white/65">{item.detail}</p>
                </div>
              ))}
            </div>

            {/* Action Row */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloadState === 'downloading'}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#FF4F17] px-7 py-3 text-xs font-bold tracking-wider text-white uppercase whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#e54310] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F17] disabled:opacity-75"
              >
                {downloadState === 'downloaded' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Brochure Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      {downloadState === 'downloading' && progress
                        ? `Preparing PDF (${progress.loaded}/${progress.total})...`
                        : 'Download Brochure (PDF)'}
                    </span>
                  </>
                )}
              </button>

              <Link
                to="/brochure"
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/75 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#FF4F17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F17]"
              >
                <span>Custom Proposal Builder</span>
                <ArrowUpRight className="h-4 w-4 text-[#FF4F17]" aria-hidden="true" />
              </Link>

              <Link
                to="/proposal/arcfox"
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/75 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#FF4F17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F17]"
              >
                <span>ARCFOX Nepal Proposal</span>
                <ArrowUpRight className="h-4 w-4 text-[#FF4F17]" aria-hidden="true" />
              </Link>

              <Link
                to="/proposal/hilife"
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/75 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#FF4F17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F17]"
              >
                <span>Hilife Foods Proposal</span>
                <ArrowUpRight className="h-4 w-4 text-[#FF4F17]" aria-hidden="true" />
              </Link>

              <a
                href={getWhatsAppUrl(
                  'Hello Funmedia, please share your latest agency brochure and tailored proposal.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'brochure_section' })}
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold text-white/65 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#FF4F17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F17]"
              >
                <span>WhatsApp ({SITE_CONFIG.whatsappDisplay})</span>
              </a>
            </div>

            {/* Quiet Unboxed File Metadata */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/55">
              <span>Funmedia-Agency-Brochure.pdf</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{BROCHURE_TOTAL_PAGES} Pages (A4)</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Includes all {PHOTO_COUNT} Work Photos</span>
              <span aria-hidden="true">·</span>
              <span>2026 Edition</span>
            </div>
          </Reveal>

          {/* Right Column: Editorial Print Dossier Preview */}
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:ml-auto">
              {/* Subtle stacked sheet offset behind cover */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl border border-white/10 bg-[#141416]"
              />

              {/* Primary Brochure Cover Sheet */}
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#111113] p-7 sm:p-8">
                <div className="h-1 w-full bg-[#FF4F17]" aria-hidden="true" />

                <div className="mt-5 flex items-center justify-between gap-4">
                  <img
                    src={SITE_CONFIG.logoUrl}
                    alt="Funmedia Marketing Agency"
                    loading="lazy"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="h-11 w-auto select-none object-contain"
                  />
                  <span className="text-[11px] font-medium text-white/55 tabular-nums">
                    2026 Proposal
                  </span>
                </div>

                <div className="mt-7">
                  <p className="text-[11px] font-semibold tracking-wider text-[#FF4F17] uppercase">
                    {SITE_CONFIG.tagline}
                  </p>
                  <p className="font-display mt-2 text-2xl leading-[1.04] font-extrabold tracking-tight text-white uppercase sm:text-3xl">
                    YOUR BRAND.
                    <br />
                    OUR PLAYGROUND.
                  </p>
                </div>

                {/* Live 4-photo strip matching the PDF cover */}
                <div className="mt-6 grid grid-cols-4 gap-2">
                  {GALLERY_IMAGES.slice(0, 4).map((photo) => (
                    <div
                      key={photo.src}
                      className="aspect-square overflow-hidden rounded-md bg-white/5"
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

                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                  {COVER_CONTENTS.map((entry) => (
                    <div
                      key={entry.num}
                      className="flex items-center justify-between gap-4 text-xs"
                    >
                      <span className="text-white/80">{entry.label}</span>
                      <span className="font-mono text-[11px] text-[#FF4F17] tabular-nums">
                        {entry.num}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-white/60">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-[#FF4F17]" aria-hidden="true" />
                    <span className="tabular-nums">{BROCHURE_TOTAL_PAGES}-Page PDF</span>
                  </span>
                  <span>{SITE_CONFIG.whatsappDisplay}</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
