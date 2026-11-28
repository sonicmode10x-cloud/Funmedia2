import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Download,
  FileText,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { Reveal } from '../components/Reveal';
import { setAdminUnlocked } from '../components/AdminGuard';
import { ARCFOX_PROPOSAL } from '../data/arcfoxProposal';
import { HILIFE_PROPOSAL } from '../data/hilifeProposal';
import { GALLERY_IMAGES } from '../data/gallery';
import {
  ARCFOX_PROPOSAL_TOTAL_PAGES,
  downloadArcfoxProposalPdf,
} from '../utils/arcfoxProposalPdf';
import {
  HILIFE_PROPOSAL_TOTAL_PAGES,
  downloadHilifeProposalPdf,
} from '../utils/hilifeProposalPdf';

interface ProposalEntry {
  id: 'arcfox' | 'hilife';
  referenceId: string;
  clientName: string;
  legalOrSubtitle: string;
  industry: string;
  headlineMetric: string;
  scopeSummary: string;
  totalPages: number;
  viewPath: string;
}

const CLIENT_PROPOSALS: ProposalEntry[] = [
  {
    id: 'arcfox',
    referenceId: ARCFOX_PROPOSAL.referenceId,
    clientName: ARCFOX_PROPOSAL.clientName,
    legalOrSubtitle: 'Digital Marketing & Brand Growth Proposal',
    industry: 'Automotive & EV Mobility',
    headlineMetric: ARCFOX_PROPOSAL.investment.retainerHeadline,
    scopeSummary:
      '8 custom posts + 8 Reels/month, owned-media exposure (Himalayan Moto Enduro & Creator Summit Nepal), Pokhara T1 LV2/LV3 partner arrangement, and complimentary website.',
    totalPages: ARCFOX_PROPOSAL_TOTAL_PAGES,
    viewPath: '/admin/proposals/arcfox',
  },
  {
    id: 'hilife',
    referenceId: HILIFE_PROPOSAL.referenceId,
    clientName: HILIFE_PROPOSAL.clientName,
    legalOrSubtitle: HILIFE_PROPOSAL.brandLegalName,
    industry: HILIFE_PROPOSAL.industry,
    headlineMetric: HILIFE_PROPOSAL.investment.totalHeadline,
    scopeSummary:
      '26 monthly feed posts (6 short-form Reels/TikTok/Shorts + 20 static & carousel designs), 5 content pillars, and full FB, IG, TikTok & YouTube management.',
    totalPages: HILIFE_PROPOSAL_TOTAL_PAGES,
    viewPath: '/admin/proposals/hilife',
  },
];

export function AdminPage() {
  const navigate = useNavigate();
  const [downloadingId, setDownloadingId] = useState<'arcfox' | 'hilife' | null>(null);
  const [downloadedId, setDownloadedId] = useState<'arcfox' | 'hilife' | null>(null);
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null);

  async function handleDownload(id: 'arcfox' | 'hilife') {
    if (downloadingId) return;
    setDownloadingId(id);
    setProgress({ loaded: 0, total: GALLERY_IMAGES.length });

    try {
      if (id === 'arcfox') {
        await downloadArcfoxProposalPdf((loaded, total) => setProgress({ loaded, total }));
      } else {
        await downloadHilifeProposalPdf((loaded, total) => setProgress({ loaded, total }));
      }
      setDownloadedId(id);
      window.setTimeout(() => setDownloadedId(null), 3500);
    } finally {
      setDownloadingId(null);
      setProgress(null);
    }
  }

  function handleLockAdmin() {
    setAdminUnlocked(false);
    navigate('/', { replace: true });
  }

  return (
    <>
      <SEOHead
        title="Admin — Client Proposals | Funmedia Nepal"
        description="Restricted Funmedia admin portal for managing and downloading confidential client proposals."
        canonicalPath="/admin"
        noindex
      />

      {/* Admin Dark Header */}
      <section className="bg-[#090909] pt-28 pb-14 text-white sm:pt-32 lg:pt-36 lg:pb-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#FF4F17] uppercase">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>FUNMEDIA ADMIN PORTAL</span>
              </span>
              <h1 className="font-display mt-3 text-4xl leading-[1.02] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                Client Proposals Vault
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                Private workspace housing all confidential client digital marketing proposals and ready-to-send multi-page PDF decks.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLockAdmin}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:border-[#FF4F17] hover:text-[#FF4F17]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Lock &amp; Exit Admin</span>
            </button>
          </div>
        </div>
      </section>

      {/* Proposals Grid */}
      <section className="bg-[#F3F4F6] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 lg:grid-cols-2">
            {CLIENT_PROPOSALS.map((item, idx) => {
              const isBusy = downloadingId === item.id;
              const isDone = downloadedId === item.id;

              return (
                <Reveal key={item.id} delay={idx * 0.06}>
                  <article className="flex h-full flex-col justify-between overflow-hidden rounded-[28px] bg-white shadow-sm ring-1 ring-black/8">
                    <div>
                      <div className="h-1.5 w-full bg-[#FF4F17]" />
                      <div className="p-7 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#090909] px-3 py-1 font-mono text-[11px] font-bold text-[#FF4F17]">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>{item.referenceId}</span>
                          </span>
                          <span className="text-xs font-semibold text-[#52525B]">
                            {item.industry}
                          </span>
                        </div>

                        <h2 className="font-display mt-5 text-2xl font-extrabold tracking-tight text-[#090909] uppercase sm:text-3xl">
                          {item.clientName}
                        </h2>
                        <p className="mt-1 text-xs font-semibold text-[#52525B]">
                          {item.legalOrSubtitle}
                        </p>

                        <div className="mt-5 rounded-2xl bg-[#F3F4F6] px-4 py-3.5 ring-1 ring-black/6">
                          <div className="text-[11px] font-bold tracking-wider text-[#52525B] uppercase">
                            Commercial Investment
                          </div>
                          <div className="font-display mt-0.5 text-base font-extrabold text-[#FF4F17] sm:text-lg">
                            {item.headlineMetric}
                          </div>
                        </div>

                        <p className="mt-5 text-sm leading-relaxed text-[#52525B]">
                          {item.scopeSummary}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-black/8 bg-[#FAFAFA] px-7 py-5 sm:px-8">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <Link
                            to={item.viewPath}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#090909] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#FF4F17]"
                          >
                            <span>Open Proposal</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDownload(item.id)}
                            disabled={downloadingId !== null}
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#FF4F17] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#e54310] disabled:opacity-65"
                          >
                            {isDone ? (
                              <>
                                <Check className="h-4 w-4" aria-hidden="true" />
                                <span>PDF Saved</span>
                              </>
                            ) : (
                              <>
                                <Download className="h-4 w-4" aria-hidden="true" />
                                <span className="tabular-nums">
                                  {isBusy && progress
                                    ? `PDF (${progress.loaded}/${progress.total})...`
                                    : `Download PDF (${item.totalPages}p)`}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Quick Reference Card: Public Company Brochure */}
          <Reveal delay={0.14}>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-[24px] bg-[#090909] p-6 text-white sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF4F17] text-white">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-[11px] font-bold tracking-widest text-[#FF4F17] uppercase">
                    PUBLIC CREDENTIALS DECK
                  </div>
                  <h2 className="font-display mt-1 text-lg font-extrabold text-white uppercase sm:text-xl">
                    Funmedia Main Company Brochure (No Pricing)
                  </h2>
                  <p className="mt-1 text-xs text-white/70 sm:text-sm">
                    Need the general agency credentials brochure without client-specific pricing? View or download it anytime.
                  </p>
                </div>
              </div>

              <Link
                to="/brochure"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:border-[#FF4F17] hover:text-[#FF4F17]"
              >
                <span>Open Main Brochure</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
