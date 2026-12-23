import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Calculator,
  FileText,
  Landmark,
  Lightbulb,
  PiggyBank,
  Sparkles,
  Wallet,
} from "lucide-react";

import MagicBento, { type MagicBentoItem } from "../../components/MagicBento";
import EvidenceBadge from "../../components/common/EvidenceBadge";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../i18n";
import { useAdvisory } from "../../context/AdvisoryContext";
import { listMyReportsApi } from "../../services/advisoryApi";
import type { SavedReportSummary } from "../../types/advisory";

export default function Dashboard() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const { t, formatINR } = useLanguage();
  const advisory = useAdvisory();

  const [savedReports, setSavedReports] = useState<SavedReportSummary[]>([]);
  const isAuthenticated = Boolean(sessionStorage.getItem("grambiz_access_token"));

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    listMyReportsApi()
      .then((list) => {
        if (active) setSavedReports(list);
      })
      .catch(() => {
        // Ignore if session expired
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const magicBentoStyle: CSSProperties = isLight
    ? ({
        "--mb-surface": "#FFFFFF",
        "--mb-edge": "rgba(40, 89, 67, 0.14)",
        "--mb-highlight": "rgba(143, 175, 145, 0.12)",
        "--mb-shadow": "0 6px 22px -14px rgba(37, 49, 43, 0.08)",
        "--mb-tile": "#FFFFFF",
        "--mb-tile-edge": "rgba(223, 216, 200, 0.9)",
        "--mb-tile-highlight": "rgba(143, 175, 145, 0.12)",
        "--mb-tile-shadow": "0 4px 14px -8px rgba(37, 49, 43, 0.06)",
        "--mb-well": "rgba(233, 227, 213, 0.45)",
        "--mb-well-edge": "rgba(223, 216, 200, 0.8)",
        "--mb-ink": "#25312B",
        "--mb-muted": "rgba(37, 49, 43, 0.72)",
        "--mb-faint": "rgba(37, 49, 43, 0.52)",
        "--mb-line": "rgba(223, 216, 200, 0.7)",
        "--mb-secondary": "#285943",
        "--mb-secondary-ink": "#FFFFFF",
        "--mb-cursor-stroke": "rgba(40, 89, 67, 0.8)",
        "--mb-ring": "rgba(143, 175, 145, 0.8)",
        "--mb-focus": "rgba(40, 89, 67, 0.75)",
        "--mb-glow-alpha": 0.5,
        "--mb-spot-alpha": 0.09,
      } as CSSProperties)
    : ({
        "--mb-surface": "#1B2621",
        "--mb-edge": "rgba(143, 175, 145, 0.22)",
        "--mb-tile": "#1B2621",
        "--mb-tile-edge": "rgba(49, 66, 57, 0.95)",
        "--mb-ink": "#F4F1EA",
        "--mb-muted": "rgba(207, 215, 207, 0.78)",
        "--mb-secondary": "#8FAF91",
        "--mb-secondary-ink": "#141C18",
        "--mb-glow-alpha": 0.5,
        "--mb-spot-alpha": 0.1,
      } as CSSProperties);

  const fin = advisory.financialAnalysis;

  // Real data cards (zero fake numbers!)
  const overviewItems: MagicBentoItem[] = [
    {
      id: "project-cost",
      title: t.finance.projectCost,
      content: (
        <div className="flex h-full min-h-[150px] flex-col justify-between gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EEE7] text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
            <PiggyBank size={21} />
          </div>
          <div>
            <p className="text-2xl font-bold tracking-tight app-text-primary">
              {fin ? formatINR(fin.financial_summary.project_cost) : "—"}
            </p>
            <h3 className="mt-1 text-xs font-semibold app-text-secondary">
              {t.finance.projectCost}
            </h3>
          </div>
        </div>
      ),
    },
    {
      id: "eligible-loan",
      title: t.finance.eligibleLoan,
      content: (
        <div className="flex h-full min-h-[150px] flex-col justify-between gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EEE7] text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
            <Wallet size={21} />
          </div>
          <div>
            <p className="text-2xl font-bold tracking-tight app-text-primary">
              {fin ? formatINR(fin.financial_summary.eligible_loan) : "—"}
            </p>
            <h3 className="mt-1 text-xs font-semibold app-text-secondary">
              {t.finance.eligibleLoan}
            </h3>
          </div>
        </div>
      ),
    },
    {
      id: "active-scheme",
      title: t.finance.schemeName,
      content: (
        <div className="flex h-full min-h-[150px] flex-col justify-between gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7ECE5] text-[#C87952] dark:bg-[#382820] dark:text-[#E4A786]">
            <Landmark size={21} />
          </div>
          <div>
            <p className="text-lg font-bold leading-snug app-text-primary">
              {fin ? fin.scheme_details.scheme_name : "—"}
            </p>
            <h3 className="mt-1 text-xs font-semibold app-text-secondary">
              {t.finance.schemeName}
            </h3>
          </div>
        </div>
      ),
    },
    {
      id: "saved-reports",
      title: t.reports.savedReports,
      content: (
        <div className="flex h-full min-h-[150px] flex-col justify-between gap-4 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF1EA] text-[#285943] dark:bg-[#213428] dark:text-[#8FAF91]">
            <FileText size={21} />
          </div>
          <div>
            <p className="text-2xl font-bold tracking-tight app-text-primary">
              {isAuthenticated ? savedReports.length : advisory.analysesCount}
            </p>
            <h3 className="mt-1 text-xs font-semibold app-text-secondary">
              {isAuthenticated ? t.reports.savedReports : "Session Analyses"}
            </h3>
          </div>
        </div>
      ),
    },
  ];

  const quickActions = [
    {
      title: t.nav.businessAnalysis,
      description: t.pageTitles.businessAnalysis.description,
      icon: Lightbulb,
      link: "/business-analysis",
    },
    {
      title: t.nav.financialCalculator,
      description: t.pageTitles.financialCalculator.description,
      icon: Calculator,
      link: "/financial-calculator",
    },
    {
      title: t.nav.schemes,
      description: t.pageTitles.schemes.description,
      icon: Landmark,
      link: "/schemes",
    },
    {
      title: t.nav.assistant,
      description: t.pageTitles.assistant.description,
      icon: Bot,
      link: "/assistant",
    },
  ];

  const quickActionItems: MagicBentoItem[] = quickActions.map((action) => {
    const Icon = action.icon;
    return {
      id: action.title,
      title: action.title,
      href: action.link,
      content: (
        <div className="flex h-full min-h-[165px] flex-col justify-between gap-4 p-5">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E6EEE7] text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
              <Icon size={22} />
            </div>
            <ArrowUpRight size={19} className="app-text-muted" />
          </div>
          <div>
            <h3 className="text-sm font-bold app-text-primary">{action.title}</h3>
            <p className="mt-1.5 text-xs leading-5 app-text-secondary">{action.description}</p>
          </div>
        </div>
      ),
    };
  });

  return (
    <div className="min-h-full space-y-10 pb-8">
      {/* Spacious Welcome Hero */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className={
          isLight
            ? "relative overflow-hidden rounded-[26px] border border-[#DFD8C8] bg-gradient-to-br from-white via-[#FBF9F4] to-[#EFEAE0] p-7 text-[#25312B] shadow-[0_4px_20px_rgba(37,49,43,0.05)] sm:p-10 lg:p-12"
            : "relative overflow-hidden rounded-[26px] border border-[#314239] bg-gradient-to-br from-[#1B2621] via-[#22342B] to-[#141C18] p-7 text-[#F4F1EA] shadow-xl sm:p-10 lg:p-12"
        }
      >
        <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div
              className={`mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${
                isLight
                  ? "border-[#DFD8C8] bg-white/85 text-[#285943]"
                  : "border-[#314239] bg-white/10 text-[#CFD7CF]"
              }`}
            >
              <Sparkles size={14} className="text-[#C87952]" />
              {t.home.badge}
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              {t.pageTitles.dashboard.title}{" "}
              <span className={isLight ? "text-[#285943]" : "text-[#8FAF91]"}>
                · GramBiz AI
              </span>
            </h1>

            <p className={`mt-3 max-w-xl text-sm leading-7 sm:text-base ${isLight ? "text-[#4C5A52]" : "text-[#CFD7CF]"}`}>
              {t.pageTitles.dashboard.description}
            </p>

            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link
                to="/business-analysis"
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 ${
                  isLight
                    ? "bg-[#285943] text-white hover:bg-[#1F4735]"
                    : "bg-[#8FAF91] text-[#141C18] hover:bg-[#A6C1A8]"
                }`}
              >
                {t.home.ctaPrimary}
                <ArrowRight size={17} />
              </Link>
              <Link
                to="/reports"
                className={`inline-flex items-center gap-2 rounded-xl border px-6 py-3.5 text-sm font-semibold transition ${
                  isLight
                    ? "border-[#DFD8C8] bg-white text-[#25312B] hover:bg-[#E9E3D5]"
                    : "border-[#314239] bg-white/10 text-[#F4F1EA] hover:bg-white/15"
                }`}
              >
                <FileText size={17} />
                {t.nav.reports}
              </Link>
            </div>
          </div>

          <img
            src="/images/hero-village.jpg"
            alt="Rural Indian village landscape"
            className="hidden h-44 w-64 shrink-0 rounded-2xl object-cover shadow-md lg:block"
          />
        </div>
      </motion.section>

      {/* Live Overview Cards (Zero Fake Metrics!) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold app-text-primary">
            {fin ? "Your Active Financial Summary" : "Your Workspace Snapshot"}
          </h2>
          <EvidenceBadge status={fin ? "verified" : "requires_verification"} />
        </div>

        <MagicBento
          items={overviewItems}
          columns={4}
          rowHeight={165}
          gap={18}
          radius={22}
          theme={theme}
          style={magicBentoStyle}
          glowColor="#8FAF91"
          textAutoHide={false}
          enableBorderGlow={true}
          enableSpotlight={true}
          spotlightRadius={260}
          enableStars={false}
          enableTilt={false}
          enableMagnetism={false}
          clickEffect={false}
          intro={true}
          className="w-full"
        />

        {!fin && (
          <p className="text-xs app-text-muted">
            No live calculation yet — run Business Analysis or the Financial Calculator to populate your real numbers.
          </p>
        )}
      </section>

      {/* Quick Actions */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold app-text-primary">Quick Actions</h2>
        <MagicBento
          items={quickActionItems}
          columns={4}
          rowHeight={185}
          gap={18}
          radius={22}
          theme={theme}
          style={magicBentoStyle}
          glowColor="#8FAF91"
          textAutoHide={false}
          enableBorderGlow={true}
          enableSpotlight={true}
          spotlightRadius={260}
          enableStars={false}
          enableTilt={false}
          enableMagnetism={false}
          clickEffect={true}
          intro={true}
          className="w-full"
        />
      </section>

      {/* Recent Saved Reports (Authenticated Users) */}
      <section className="app-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold app-text-primary">{t.reports.savedReports}</h2>
            <p className="mt-1 text-xs app-text-secondary">
              {isAuthenticated
                ? "Your saved business feasibility reports stored securely in SQLite."
                : t.reports.signInToSave}
            </p>
          </div>
          <Link to={isAuthenticated ? "/reports" : "/login"} className="text-xs font-bold text-[#285943] hover:underline dark:text-[#8FAF91]">
            {isAuthenticated ? t.common.viewAll : t.nav.login} →
          </Link>
        </div>

        {isAuthenticated && savedReports.length > 0 ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead className="app-surface-secondary uppercase tracking-wider app-text-muted">
                <tr>
                  <th className="px-4 py-2.5">Report</th>
                  <th className="px-4 py-2.5">Scheme</th>
                  <th className="px-4 py-2.5 text-right">{t.finance.projectCost}</th>
                  <th className="px-4 py-2.5 text-right">{t.finance.eligibleLoan}</th>
                </tr>
              </thead>
              <tbody>
                {savedReports.slice(0, 5).map((r) => (
                  <tr key={r.id} className="border-t app-border">
                    <td className="px-4 py-3 font-semibold app-text-primary">{r.title}</td>
                    <td className="px-4 py-3 app-text-secondary">{r.scheme_name || "—"}</td>
                    <td className="px-4 py-3 text-right">{formatINR(r.project_cost)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#285943] dark:text-[#8FAF91]">
                      {formatINR(r.eligible_loan)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-xs app-text-muted">{t.reports.emptyState}</p>
        )}
      </section>
    </div>
  );
}
