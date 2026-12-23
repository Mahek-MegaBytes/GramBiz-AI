import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  FolderOpen,
  Loader2,
  Printer,
  Save,
  Trash2,
} from "lucide-react";

import EvidenceBadge from "../../components/common/EvidenceBadge";
import { useLanguage } from "../../i18n";
import { useAdvisory } from "../../context/AdvisoryContext";
import {
  deleteReportApi,
  getReportDetailApi,
  listMyReportsApi,
  saveReportApi,
} from "../../services/advisoryApi";
import type { SavedReportSummary } from "../../types/advisory";

export default function Reports() {
  const { t, locale, formatINR } = useLanguage();
  const advisory = useAdvisory();

  const [savedList, setSavedList] = useState<SavedReportSummary[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const isAuthenticated = Boolean(sessionStorage.getItem("grambiz_access_token"));

  const refreshSaved = async () => {
    if (!isAuthenticated) return;
    setLoadingList(true);
    try {
      const items = await listMyReportsApi();
      setSavedList(items);
    } catch {
      // Silently ignore if token expired
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void refreshSaved();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleSaveCurrent = async () => {
    if (!isAuthenticated) {
      setStatusMsg(t.reports.signInToSave);
      return;
    }
    if (
      !advisory.businessProfile ||
      !advisory.categoryResearch ||
      !advisory.researchData ||
      !advisory.financialAnalysis
    ) {
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    try {
      const saved = await saveReportApi({
        business_profile: advisory.businessProfile,
        category_research: advisory.categoryResearch,
        research_data: advisory.researchData,
        financial_analysis: advisory.financialAnalysis,
        advisory_text: advisory.advisoryText,
        language: locale,
      });
      advisory.setSavedReportId(saved.id);
      setStatusMsg(`Report #${saved.id} saved.`);
      await refreshSaved();
    } catch {
      setStatusMsg(t.errors.serverError);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenSaved = async (reportId: number) => {
    setStatusMsg(null);
    try {
      const detail = await getReportDetailApi(reportId);
      advisory.setAnalysisBundle({
        businessProfile: detail.business_profile,
        categoryResearch: detail.category_research,
        researchData: detail.research_data,
        financialAnalysis: detail.financial_analysis,
        advisoryText: detail.advisory_text ?? null,
        generatedAt: detail.created_at,
        savedReportId: detail.id,
      });
    } catch {
      setStatusMsg(t.errors.notFound);
    }
  };

  const handleDeleteSaved = async (reportId: number) => {
    try {
      await deleteReportApi(reportId);
      if (advisory.savedReportId === reportId) {
        advisory.setSavedReportId(null);
      }
      await refreshSaved();
    } catch {
      setStatusMsg(t.errors.serverError);
    }
  };

  const hasActive = Boolean(advisory.financialAnalysis && advisory.businessProfile);
  const fin = advisory.financialAnalysis;
  const profile = advisory.businessProfile;
  const research = advisory.researchData;
  const cat = advisory.categoryResearch;

  return (
    <div className="space-y-8 pb-12">
      {/* Header Actions (hidden during print) */}
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight app-text-primary sm:text-3xl">
            {t.reports.title}
          </h1>
          <p className="mt-1.5 text-sm app-text-secondary">
            {t.pageTitles.reports.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {hasActive && (
            <>
              <button
                type="button"
                onClick={() => void handleSaveCurrent()}
                disabled={saving}
                className="app-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {t.common.save}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="app-button-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <Printer size={14} />
                {t.reports.printPdf}
              </button>
            </>
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="no-print rounded-xl border border-[#8FAF91]/50 bg-[#EAF1EA] px-4 py-3 text-sm font-medium text-[#285943] dark:bg-[#213428] dark:text-[#A9C7AB]">
          {statusMsg}
        </div>
      )}

      {/* Saved Reports List (authenticated users only — hidden on print) */}
      {isAuthenticated && (
        <section className="no-print app-surface p-6">
          <div className="flex items-center gap-2.5">
            <FolderOpen size={19} className="text-[#285943] dark:text-[#8FAF91]" />
            <h2 className="text-base font-bold app-text-primary">{t.reports.savedReports}</h2>
          </div>

          {loadingList ? (
            <div className="mt-4 flex items-center gap-2 text-xs app-text-muted">
              <Loader2 size={14} className="animate-spin" /> {t.common.loading}
            </div>
          ) : savedList.length === 0 ? (
            <p className="mt-3 text-xs app-text-muted">{t.reports.emptyState}</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="app-surface-secondary uppercase tracking-wider app-text-muted">
                  <tr>
                    <th className="px-4 py-2.5">Title</th>
                    <th className="px-4 py-2.5">Scheme</th>
                    <th className="px-4 py-2.5 text-right">{t.finance.projectCost}</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {savedList.map((r) => (
                    <tr key={r.id} className="border-t app-border">
                      <td className="px-4 py-3 font-semibold app-text-primary">{r.title}</td>
                      <td className="px-4 py-3 app-text-secondary">{r.scheme_name || "—"}</td>
                      <td className="px-4 py-3 text-right font-medium app-text-primary">
                        {formatINR(r.project_cost)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => void handleOpenSaved(r.id)}
                            className="rounded-lg border app-border px-3 py-1 font-semibold text-[#285943] hover:bg-[#EAF1EA] dark:text-[#8FAF91]"
                          >
                            {t.common.viewDetails}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteSaved(r.id)}
                            aria-label={t.common.delete}
                            className="rounded-lg border app-border p-1.5 text-[#B44D42] hover:bg-[#F7ECE5]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Active 14-Section Printable Report */}
      {!hasActive ? (
        <div className="app-surface flex flex-col items-center justify-center p-12 text-center">
          <FileText size={38} className="text-[#8FAF91]" />
          <p className="mt-4 max-w-md text-sm leading-6 app-text-secondary">
            {t.reports.emptyState}
          </p>
          <Link
            to="/business-analysis"
            className="app-button-primary mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
          >
            {t.home.ctaPrimary}
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <article className="print-report app-surface space-y-7 p-6 sm:p-10">
          {/* Report Banner */}
          <div className="border-b app-border pb-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C87952]">
              GramBiz AI · Feasibility Report
            </p>
            <h2 className="mt-2 text-2xl font-bold app-text-primary sm:text-3xl">
              {cat?.category_name || profile?.business_category} — {profile?.village || profile?.district}, {profile?.state}
            </h2>
            {advisory.generatedAt && (
              <p className="mt-1 text-xs app-text-muted">
                Generated: {new Date(advisory.generatedAt).toLocaleString("en-IN")}
              </p>
            )}
          </div>

          {/* 1. Profile */}
          <section className="print-section space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold app-text-primary">{t.reports.sections.profile}</h3>
              <EvidenceBadge status="user_provided" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div><span className="text-xs app-text-muted">{t.onboarding.entrepreneurName}:</span><p className="font-semibold">{profile?.entrepreneur_name || "—"}</p></div>
              <div><span className="text-xs app-text-muted">{t.onboarding.experience}:</span><p className="font-semibold">{profile?.experience}</p></div>
              <div><span className="text-xs app-text-muted">{t.onboarding.proposedIdea}:</span><p className="font-semibold">{profile?.proposed_business_idea || "Open to AI recommendations"}</p></div>
            </div>
          </section>

          {/* 2. Location */}
          <section className="print-section space-y-2 border-t app-border pt-5">
            <h3 className="text-base font-bold app-text-primary">{t.reports.sections.location}</h3>
            <p className="text-sm app-text-secondary">
              {profile?.village || "—"}, {profile?.taluka ? `${profile.taluka}, ` : ""}{profile?.district}, {profile?.state}
              {profile?.locality ? ` (${profile.locality})` : ""} · Radius: <strong>{profile?.market_radius_km} km</strong>
            </p>
          </section>

          {/* 3. Category */}
          <section className="print-section space-y-2 border-t app-border pt-5">
            <h3 className="text-base font-bold app-text-primary">{t.reports.sections.category}</h3>
            <p className="text-sm font-semibold app-text-primary">
              {cat ? (t.categories[cat.category_id] || cat.category_name) : profile?.business_category}
            </p>
            {profile?.category_details && Object.keys(profile.category_details).length > 0 && (
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
                {Object.entries(profile.category_details).map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-[var(--surface-secondary)] p-2.5">
                    <span className="app-text-muted">{t.conditionalFields[k] || k}:</span>{" "}
                    <strong className="app-text-primary">{t.conditionalOptions[String(v)] || String(v)}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 4. Market Research Findings */}
          <section className="print-section space-y-2 border-t app-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold app-text-primary">{t.reports.sections.marketResearch}</h3>
              <EvidenceBadge status="requires_verification" />
            </div>
            <p className="text-xs leading-6 app-text-secondary">
              {research?.notice || t.evidence.liveDataNotConnected}
            </p>
          </section>

          {/* 5. Competitors & Suppliers */}
          <section className="print-section space-y-3 border-t app-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold app-text-primary">{t.reports.sections.competitorsSuppliers}</h3>
              <EvidenceBadge
                status={
                  research?.competitors.some((c) => c.evidence_status === "third_party")
                    ? "third_party"
                    : research?.competitors.length || research?.suppliers.length
                      ? "user_provided"
                      : "requires_verification"
                }
              />
            </div>
            <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                <p className="font-bold app-text-primary">Competitors ({research?.competitors.length || 0})</p>
                {research?.competitors.length ? (
                  <ul className="mt-2 space-y-2">
                    {research.competitors.map((c, i) => (
                      <li key={i} className="flex flex-col gap-0.5 border-b app-border pb-2 last:border-b-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-semibold app-text-primary">{c.business_name}</span>
                          <EvidenceBadge status={c.evidence_status} />
                        </div>
                        <span className="app-text-secondary">
                          {c.business_type}
                          {typeof c.distance_km === "number" ? ` · ${c.distance_km.toFixed(2)} km` : ""}
                          {typeof c.rating === "number"
                            ? ` · ★ ${c.rating.toFixed(1)}${typeof c.rating_count === "number" ? ` (${c.rating_count})` : ""}`
                            : ""}
                        </span>
                        <span className="app-text-muted">{c.location}</span>
                        {c.google_maps_uri && (
                          <a
                            href={c.google_maps_uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#285943] hover:underline dark:text-[#8FAF91]"
                          >
                            Google Maps
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 app-text-muted">{t.evidence.checkLocallyNote}</p>
                )}
              </div>
              <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                <p className="font-bold app-text-primary">Suppliers ({research?.suppliers.length || 0})</p>
                {research?.suppliers.length ? (
                  <ul className="mt-2 space-y-1">{research.suppliers.map((s, i) => <li key={i}>• {s.supplier_name} ({s.location})</li>)}</ul>
                ) : (
                  <p className="mt-1 app-text-muted">{t.evidence.checkLocallyNote}</p>
                )}
              </div>
            </div>
          </section>

          {/* 6, 7, 8, 12, 13 — Structured AI Advisory (Gemini) */}
          <section className="print-section space-y-3 border-t app-border pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold app-text-primary">
                {t.reports.sections.customers} · {t.reports.sections.businessModels} · {t.reports.sections.swot} · {t.reports.sections.risks} · {t.reports.sections.recommendations}
              </h3>
              <EvidenceBadge status={advisory.advisoryText ? "ai_hypothesis" : "requires_verification"} />
            </div>
            {advisory.advisoryText ? (
              <div className="prose prose-sm max-w-none leading-7 app-text-primary dark:prose-invert">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table: ({ children }) => (
                      <div className="my-4 w-full overflow-x-auto rounded-xl border app-border">
                        <table className="m-0 w-full min-w-[520px] border-collapse text-left text-xs">
                          {children}
                        </table>
                      </div>
                    ),
                    th: ({ children }) => (
                      <th className="border-b app-border bg-[var(--surface-secondary)] px-3 py-2 font-semibold app-text-primary">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border-b app-border px-3 py-2 align-top app-text-secondary">
                        {children}
                      </td>
                    ),
                  }}
                >
                  {advisory.advisoryText}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#C87952]/40 bg-[#F7ECE5] p-4 text-xs text-[#6E3A20]">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                <span>{advisory.advisoryError || t.errors.aiNotConfigured}</span>
              </div>
            )}
          </section>

          {/* 9, 10, 11 — Investment, P11 Financial Calculation & Scheme */}
          {fin && (
            <section className="print-section space-y-4 border-t app-border pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold app-text-primary">
                  {t.reports.sections.investment} · {t.reports.sections.financialCalculation} · {t.reports.sections.schemes}
                </h3>
                <EvidenceBadge status="verified" />
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3.5"><dt className="app-text-muted">{t.finance.projectCost}</dt><dd className="mt-1 font-bold">{formatINR(fin.financial_summary.project_cost)}</dd></div>
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3.5"><dt className="app-text-muted">{t.finance.requiredContribution}</dt><dd className="mt-1 font-bold">{formatINR(fin.financial_summary.required_own_contribution)}</dd></div>
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3.5"><dt className="app-text-muted">{t.finance.eligibleLoan}</dt><dd className="mt-1 font-bold">{formatINR(fin.financial_summary.eligible_loan)}</dd></div>
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3.5"><dt className="app-text-muted">{t.finance.schemeName}</dt><dd className="mt-1 font-bold">{fin.scheme_details.scheme_name}</dd></div>
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3.5"><dt className="app-text-muted">{t.finance.interestRate}</dt><dd className="mt-1 font-bold">{fin.scheme_details.annual_interest_rate}%</dd></div>
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3.5"><dt className="app-text-muted">{t.finance.moratoriumMonths}</dt><dd className="mt-1 font-bold">{fin.scheme_details.moratorium_months} mo</dd></div>
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3.5"><dt className="app-text-muted">{t.finance.quarterlyInstallment}</dt><dd className="mt-1 font-bold">{formatINR(fin.repayment.quarterly_installment)}</dd></div>
                <div className="rounded-xl bg-[var(--surface-secondary)] p-3.5"><dt className="app-text-muted">{t.finance.workingCapitalRequired}</dt><dd className="mt-1 font-bold">{formatINR(fin.business_costs.working_capital_required)}</dd></div>
              </dl>

              <p className="text-xs italic app-text-muted">{fin.disclaimer}</p>
            </section>
          )}

          {/* 14. Data Sources & Verification Status */}
          <section className="print-section space-y-3 border-t app-border pt-5">
            <h3 className="text-base font-bold app-text-primary">{t.reports.sections.sourcesVerification}</h3>
            <ul className="space-y-1.5 text-xs app-text-secondary">
              <li>• <strong>Financial Calculation:</strong> Deterministic P11 financial engine (Verified math; moratorium capitalization is an explicit modelling assumption).</li>
              <li>
                • <strong>Competitor Discovery:</strong>{" "}
                {research?.data_sources.length
                  ? research.data_sources
                      .map((src) => `${src.source_name}${src.collected_date ? ` (retrieved ${new Date(src.collected_date).toLocaleString("en-IN")})` : ""} — ${src.geographic_coverage || "Third-party source"}`)
                      .join("; ")
                  : "Not available for this report — verify competitors locally."}
              </li>
              <li>• <strong>Demand, Prices & Revenue:</strong> Not verified by third-party map listings — requires local field verification before investing.</li>
              <li>• <strong>AI Advisory:</strong> Generated by Gemini (tagged as AI Hypothesis — clearly separate from verified P11 math and third-party listings).</li>
            </ul>
          </section>
        </article>
      )}
    </div>
  );
}
