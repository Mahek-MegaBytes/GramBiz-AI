import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import axios from "axios";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CalendarClock,
  CheckCircle2,
  FileText,
  IndianRupee,
  Info,
  Landmark,
  Loader2,
  PiggyBank,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import MagicBento, { type MagicBentoItem } from "../../components/MagicBento";
import EvidenceBadge from "../../components/common/EvidenceBadge";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../i18n";
import { useAdvisory } from "../../context/AdvisoryContext";
import { calculateProjectFinanceApi } from "../../services/advisoryApi";
import type { FinancialAnalysis } from "../../types/advisory";

const PRESETS = [
  { label: "₹10,000", capital: 10000, opex: 5000, months: 2 },
  { label: "₹14,000", capital: 14000, opex: 6000, months: 2 },
  { label: "₹1,00,000", capital: 100000, opex: 25000, months: 3 },
  { label: "₹5,00,000", capital: 500000, opex: 100000, months: 3 },
];

export default function FinancialCalculator() {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const { t, locale, formatINR } = useLanguage();
  const { financialAnalysis, businessProfile, setFinancialResult } = useAdvisory();

  const [capitalInput, setCapitalInput] = useState<string>(
    String(businessProfile?.available_capital ?? financialAnalysis?.financial_summary.available_margin_capital ?? 100000),
  );
  const [opexInput, setOpexInput] = useState<string>(
    String(businessProfile?.monthly_operating_cost ?? financialAnalysis?.business_costs.monthly_operating_cost ?? 25000),
  );
  const [wcMonthsInput, setWcMonthsInput] = useState<string>(
    String(businessProfile?.working_capital_months ?? financialAnalysis?.business_costs.working_capital_months ?? 3),
  );

  const [result, setResult] = useState<FinancialAnalysis | null>(financialAnalysis);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runCalculation = async (cap: number, opex: number, months: number) => {
    setError(null);
    if (!Number.isFinite(cap) || cap <= 0) {
      setError(t.errors.positiveNumber);
      return;
    }
    if (cap > 500000) {
      setError(t.errors.maxProjectCostExceeded);
      return;
    }
    if (!Number.isFinite(opex) || opex < 0) {
      setError(t.errors.positiveNumber);
      return;
    }
    if (months > 0 && opex === 0) {
      setError(t.errors.workingCapitalNeedsCost);
      return;
    }

    setLoading(true);
    try {
      const response = await calculateProjectFinanceApi({
        available_capital: cap,
        monthly_operating_cost: opex,
        working_capital_months: months,
        state: businessProfile?.state || "Gujarat",
        district: businessProfile?.district || undefined,
        location: businessProfile?.village || businessProfile?.location || undefined,
        business_category: businessProfile?.business_category || undefined,
        experience: businessProfile?.experience || undefined,
      });
      setResult(response.financial_analysis);
      setFinancialResult(response.financial_analysis, {
        available_capital: cap,
        monthly_operating_cost: opex,
        working_capital_months: months,
      });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;
        setError(typeof detail === "string" ? detail : err.message || t.errors.networkError);
      } else {
        setError(t.errors.serverError);
      }
    } finally {
      setLoading(false);
    }
  };

  // Run initial calculation once if no result is cached yet
  useEffect(() => {
    if (!result) {
      void runCalculation(100000, 25000, 3);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runCalculation(
      Number(capitalInput),
      Number(opexInput || 0),
      Math.max(0, Math.floor(Number(wcMonthsInput || 0))),
    );
  };

  const labels = {
    en: {
      heading: "Loan & Finance Calculator",
      subheading: "Connected live to the verified backend financial engine (10% margin + 90% funding).",
      presets: "Quick examples:",
      capLabel: "Available Margin Capital (₹)",
      opexLabel: "Monthly Operating Expenses (₹)",
      wcLabel: "Working Capital Buffer (months)",
      calcNote: "Margin ÷ 10% determines total project cost automatically. Working capital is calculated separately.",
      schemeBreakdown: "Auto-Selected Scheme & Terms",
      loanBreakdown: "Principal vs Total Interest",
      balanceChart: "Remaining Balance by Quarter",
      createReport: "Open Feasibility Report",
      startFullAnalysis: "Run Full Business Analysis",
      moratoriumHeading: "Moratorium Treatment",
      accruedInterest: "Moratorium Interest Accrued",
      capitalizedBalance: "Outstanding After Moratorium",
      principalLabel: "Loan Principal",
      interestLabel: "Total Interest",
      noSchedule: "Enter your margin capital to calculate your repayment schedule.",
    },
    hi: {
      heading: "ऋण और वित्त कैलकुलेटर",
      subheading: "सत्यापित बैकएंड वित्तीय इंजन से लाइव जुड़ा हुआ (10% मार्जिन + 90% वित्तपोषण)।",
      presets: "त्वरित उदाहरण:",
      capLabel: "उपलब्ध मार्जिन पूँजी (₹)",
      opexLabel: "मासिक परिचालन खर्च (₹)",
      wcLabel: "कार्यशील पूँजी अवधि (महीने)",
      calcNote: "मार्जिन ÷ 10% से कुल परियोजना लागत स्वतः निकलती है। कार्यशील पूँजी अलग से गिनी जाती है।",
      schemeBreakdown: "स्वतः चयनित योजना और शर्तें",
      loanBreakdown: "मूलधन बनाम कुल ब्याज",
      balanceChart: "तिमाही के अनुसार शेष राशि",
      createReport: "व्यवहार्यता रिपोर्ट खोलें",
      startFullAnalysis: "पूरा व्यवसाय विश्लेषण करें",
      moratoriumHeading: "मोरेटोरियम विवरण",
      accruedInterest: "मोरेटोरियम अवधि का ब्याज",
      capitalizedBalance: "मोरेटोरियम के बाद बकाया राशि",
      principalLabel: "मूल ऋण राशि",
      interestLabel: "कुल ब्याज",
      noSchedule: "पुनर्भुगतान अनुसूची देखने के लिए अपनी मार्जिन पूँजी दर्ज करें।",
    },
    gu: {
      heading: "લોન અને નાણાં કેલ્ક્યુલેટર",
      subheading: "ચકાસાયેલ બેકએન્ડ નાણાકીય એન્જિન સાથે લાઇવ જોડાયેલ (10% માર્જિન + 90% ધિરાણ).",
      presets: "ઝડપી ઉદાહરણો:",
      capLabel: "ઉપલબ્ધ માર્જિન મૂડી (₹)",
      opexLabel: "માસિક સંચાલન ખર્ચ (₹)",
      wcLabel: "કાર્યશીલ મૂડી અવધિ (મહિના)",
      calcNote: "માર્જિન ÷ 10% દ્વારા કુલ પ્રોજેક્ટ ખર્ચ આપોઆપ નક્કી થાય છે. કાર્યશીલ મૂડી અલગ ગણવામાં આવે છે.",
      schemeBreakdown: "આપોઆપ પસંદ થયેલ યોજના અને શરતો",
      loanBreakdown: "મુદ્દલ વિરુદ્ધ કુલ વ્યાજ",
      balanceChart: "ત્રિમાસિક મુજબ બાકી રકમ",
      createReport: "શક્યતા રિપોર્ટ ખોલો",
      startFullAnalysis: "સંપૂર્ણ વ્યવસાય વિશ્લેષણ કરો",
      moratoriumHeading: "મોરેટોરિયમ વિગત",
      accruedInterest: "મોરેટોરિયમ દરમિયાન વ્યાજ",
      capitalizedBalance: "મોરેટોરિયમ પછી બાકી રકમ",
      principalLabel: "લોન મુદ્દલ",
      interestLabel: "કુલ વ્યાજ",
      noSchedule: "પરત ચુકવણી પત્રક જોવા માટે તમારી માર્જિન મૂડી દાખલ કરો.",
    },
  }[locale];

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
        "--mb-well": "rgba(233, 227, 213, 0.4)",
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

  const summaryItems: MagicBentoItem[] = result
    ? [
        {
          id: "project-cost",
          label: t.finance.projectCost,
          content: (
            <div className="flex h-full flex-col justify-between gap-4 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold app-text-secondary">
                  {t.finance.projectCost}
                </span>
                <div className="rounded-xl bg-[#E6EEE7] p-2.5 text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
                  <PiggyBank size={19} />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight app-text-primary sm:text-3xl">
                {formatINR(result.financial_summary.project_cost)}
              </p>
              <EvidenceBadge status="verified" />
            </div>
          ),
        },
        {
          id: "eligible-loan",
          label: t.finance.eligibleLoan,
          content: (
            <div className="flex h-full flex-col justify-between gap-4 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold app-text-secondary">
                  {t.finance.eligibleLoan}
                </span>
                <div className="rounded-xl bg-[#E6EEE7] p-2.5 text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
                  <Landmark size={19} />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight app-text-primary sm:text-3xl">
                {formatINR(result.financial_summary.eligible_loan)}
              </p>
              <span className="text-xs app-text-muted">
                {t.finance.requestedLoan}: {formatINR(result.financial_summary.requested_loan)}
              </span>
            </div>
          ),
        },
        {
          id: "own-contribution",
          label: t.finance.requiredContribution,
          content: (
            <div className="flex h-full flex-col justify-between gap-4 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold app-text-secondary">
                  {t.finance.requiredContribution}
                </span>
                <div className="rounded-xl bg-[#F7ECE5] p-2.5 text-[#C87952] dark:bg-[#382820] dark:text-[#E4A786]">
                  <Wallet size={19} />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight app-text-primary sm:text-3xl">
                {formatINR(result.financial_summary.required_own_contribution)}
              </p>
              <span className="text-xs app-text-muted">
                {t.finance.availableMargin}: {formatINR(result.financial_summary.available_margin_capital)}
              </span>
            </div>
          ),
        },
        {
          id: "quarterly-installment",
          label: t.finance.quarterlyInstallment,
          content: (
            <div className="flex h-full flex-col justify-between gap-4 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold app-text-secondary">
                  {t.finance.quarterlyInstallment}
                </span>
                <div className="rounded-xl bg-[#EAF1EA] p-2.5 text-[#285943] dark:bg-[#213428] dark:text-[#8FAF91]">
                  <CalendarClock size={19} />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight text-[#285943] dark:text-[#8FAF91] sm:text-3xl">
                {formatINR(result.repayment.quarterly_installment)}
              </p>
              <span className="text-xs app-text-muted">
                {result.repayment.number_of_installments} × {t.finance.quarter}
              </span>
            </div>
          ),
        },
      ]
    : [];

  const pieData = result
    ? [
        {
          name: labels.principalLabel,
          value: Math.round(result.financial_summary.eligible_loan),
          color: "#285943",
        },
        {
          name: labels.interestLabel,
          value: Math.round(result.repayment.total_interest),
          color: "#C87952",
        },
      ]
    : [];

  const balanceData = result
    ? result.repayment.schedule.map((row) => ({
        name: `Q${row.quarter}`,
        balance: row.closing_balance,
      }))
    : [];

  return (
    <div className="space-y-9 pb-10">
      {/* Page Heading */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E6EEE7] text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
            <Calculator size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight app-text-primary sm:text-3xl">
              {labels.heading}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 app-text-secondary">
              {labels.subheading}
            </p>
          </div>
        </div>
        <EvidenceBadge status="verified" />
      </motion.div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="app-surface p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <label className="block text-sm font-semibold app-text-primary">
            {labels.capLabel}
            <div className="relative mt-2">
              <IndianRupee size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 app-text-muted" />
              <input
                type="number"
                min={1}
                max={500000}
                step="any"
                required
                value={capitalInput}
                onChange={(e) => setCapitalInput(e.target.value)}
                className="app-input w-full rounded-xl py-3.5 pl-10 pr-4 text-sm font-medium"
              />
            </div>
          </label>

          <label className="block text-sm font-semibold app-text-primary">
            {labels.opexLabel}
            <div className="relative mt-2">
              <IndianRupee size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 app-text-muted" />
              <input
                type="number"
                min={0}
                step="any"
                value={opexInput}
                onChange={(e) => setOpexInput(e.target.value)}
                className="app-input w-full rounded-xl py-3.5 pl-10 pr-4 text-sm font-medium"
              />
            </div>
          </label>

          <label className="block text-sm font-semibold app-text-primary">
            {labels.wcLabel}
            <input
              type="number"
              min={0}
              max={24}
              step={1}
              value={wcMonthsInput}
              onChange={(e) => setWcMonthsInput(e.target.value)}
              className="app-input mt-2 w-full rounded-xl px-4 py-3.5 text-sm font-medium"
            />
          </label>
        </div>

        {/* Presets & Submit */}
        <div className="mt-6 flex flex-col justify-between gap-4 border-t app-border pt-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold app-text-muted">{labels.presets}</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setCapitalInput(String(p.capital));
                  setOpexInput(String(p.opex));
                  setWcMonthsInput(String(p.months));
                  void runCalculation(p.capital, p.opex, p.months);
                }}
                className="rounded-full border app-border bg-[var(--surface-secondary)] px-3.5 py-1.5 text-xs font-semibold app-text-primary transition hover:border-[#285943] hover:text-[#285943]"
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="app-button-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold shadow-sm disabled:opacity-60"
          >
            {loading ? <Loader2 size={17} className="animate-spin" /> : <Calculator size={17} />}
            <span>{t.finance.calculateBtn}</span>
          </button>
        </div>

        <p className="mt-4 flex items-start gap-2 text-xs leading-5 app-text-muted">
          <Info size={15} className="mt-0.5 shrink-0 text-[#8FAF91]" />
          <span>
            {labels.calcNote} {t.finance.boundaryTip}
          </span>
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-2xl border border-[#C87952]/50 bg-[#F7ECE5] p-4 text-sm font-medium text-[#7D4123] dark:bg-[#382820] dark:text-[#E8B397]"
          >
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {!result ? (
        <div className="app-surface p-10 text-center text-sm app-text-secondary">
          {labels.noSchedule}
        </div>
      ) : (
        <>
          {/* Additional contribution alert */}
          {result.financial_summary.additional_contribution_required > 0 && (
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#C87952]/50 bg-[#F7ECE5] p-5 text-sm text-[#6E3A20] dark:bg-[#382820] dark:text-[#E8B397]">
              <AlertTriangle size={20} className="mt-0.5 shrink-0 text-[#C87952]" />
              <div>
                <p className="font-bold">
                  {t.finance.additionalContribution}:{" "}
                  {formatINR(result.financial_summary.additional_contribution_required)}
                </p>
                <p className="mt-1 text-xs leading-6 opacity-90">
                  {t.finance.additionalContributionWarning}
                </p>
              </div>
            </div>
          )}

          {/* KPI Summary (Preserved MagicBento) */}
          <MagicBento
            items={summaryItems}
            columns={4}
            rowHeight={170}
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

          {/* Scheme Details + Moratorium + Working Capital */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="app-surface p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold app-text-primary">{labels.schemeBreakdown}</h2>
                <CheckCircle2 size={18} className="text-[#285943] dark:text-[#8FAF91]" />
              </div>
              <p className="mt-3 text-xl font-bold text-[#285943] dark:text-[#8FAF91]">
                {result.scheme_details.scheme_name}
              </p>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3 border-b app-border pb-2.5">
                  <dt className="app-text-secondary">{t.finance.interestRate}</dt>
                  <dd className="font-bold app-text-primary">{result.scheme_details.annual_interest_rate}%</dd>
                </div>
                <div className="flex justify-between gap-3 border-b app-border pb-2.5">
                  <dt className="app-text-secondary">{t.finance.tenureMonths}</dt>
                  <dd className="font-bold app-text-primary">{result.scheme_details.total_tenure_months}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b app-border pb-2.5">
                  <dt className="app-text-secondary">{t.finance.moratoriumMonths}</dt>
                  <dd className="font-bold app-text-primary">{result.scheme_details.moratorium_months}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="app-text-secondary">{t.finance.repaymentMonths}</dt>
                  <dd className="font-bold app-text-primary">{result.scheme_details.repayment_months}</dd>
                </div>
              </dl>
            </div>

            <div className="app-surface p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold app-text-primary">{labels.moratoriumHeading}</h2>
                <EvidenceBadge status="estimate" />
              </div>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3 border-b app-border pb-2.5">
                  <dt className="app-text-secondary">{labels.accruedInterest}</dt>
                  <dd className="font-bold text-[#C87952]">{formatINR(result.moratorium.interest_accrued)}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b app-border pb-2.5">
                  <dt className="app-text-secondary">{labels.capitalizedBalance}</dt>
                  <dd className="font-bold app-text-primary">{formatINR(result.moratorium.outstanding_after_moratorium)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="app-text-secondary">{t.finance.totalInterest}</dt>
                  <dd className="font-bold app-text-primary">{formatINR(result.repayment.total_interest)}</dd>
                </div>
              </dl>
              <p className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3 text-xs leading-5 app-text-secondary">
                {t.finance.moratoriumAssumption}
              </p>
            </div>

            <div className="app-surface p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold app-text-primary">{t.finance.workingCapitalRequired}</h2>
                <Wallet size={18} className="text-[#8FAF91]" />
              </div>
              <p className="mt-3 text-2xl font-bold app-text-primary">
                {formatINR(result.business_costs.working_capital_required)}
              </p>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3 border-b app-border pb-2.5">
                  <dt className="app-text-secondary">{labels.opexLabel}</dt>
                  <dd className="font-bold app-text-primary">{formatINR(result.business_costs.monthly_operating_cost)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="app-text-secondary">{labels.wcLabel}</dt>
                  <dd className="font-bold app-text-primary">{result.business_costs.working_capital_months}</dd>
                </div>
              </dl>
              <p className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3 text-xs leading-5 app-text-secondary">
                {t.finance.workingCapitalSeparateNote}
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="app-surface p-6 sm:p-7">
              <h2 className="text-base font-bold app-text-primary">{labels.loanBreakdown}</h2>
              <div className="mt-4 h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => formatINR(Number(val))}
                      contentStyle={{
                        backgroundColor: "var(--surface)",
                        border: "1px solid var(--border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-5 text-xs font-medium app-text-secondary">
                {pieData.map((d) => (
                  <span key={d.name} className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name}: <strong className="app-text-primary">{formatINR(d.value)}</strong>
                  </span>
                ))}
              </div>
            </div>

            <div className="app-surface p-6 sm:p-7 xl:col-span-2">
              <h2 className="text-base font-bold app-text-primary">{labels.balanceChart}</h2>
              <p className="mt-1 text-xs app-text-muted">
                {t.finance.totalRepayment}: <strong className="app-text-primary">{formatINR(result.repayment.total_repayment)}</strong>
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={balanceData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="balFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#285943" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#285943" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                      tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) => formatINR(Number(val))}
                      contentStyle={{
                        backgroundColor: "var(--surface)",
                        border: "1px solid var(--border)",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      name={t.finance.closingBalance}
                      stroke="#285943"
                      strokeWidth={2.5}
                      fill="url(#balFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Full Quarterly Repayment Schedule */}
          <div className="app-surface overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b app-border p-6">
              <div>
                <h2 className="text-lg font-bold app-text-primary">{t.finance.repaymentSchedule}</h2>
                <p className="mt-1 text-xs app-text-muted">
                  {t.finance.installmentCount}: {result.repayment.number_of_installments} · {t.finance.interestRate}: {result.scheme_details.annual_interest_rate}%
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to="/business-analysis"
                  className="app-button-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                >
                  {labels.startFullAnalysis}
                  <ArrowRight size={14} />
                </Link>
                <Link
                  to="/reports"
                  className="app-button-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
                >
                  <FileText size={14} />
                  {labels.createReport}
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="app-surface-secondary text-xs uppercase tracking-wider app-text-muted">
                  <tr>
                    <th className="px-5 py-3.5">{t.finance.quarter}</th>
                    <th className="px-5 py-3.5 text-right">{t.finance.openingBalance}</th>
                    <th className="px-5 py-3.5 text-right">{t.finance.interest}</th>
                    <th className="px-5 py-3.5 text-right">{t.finance.principal}</th>
                    <th className="px-5 py-3.5 text-right">{t.finance.installment}</th>
                    <th className="px-5 py-3.5 text-right">{t.finance.closingBalance}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.repayment.schedule.map((row) => (
                    <tr key={row.quarter} className="border-t app-border transition hover:bg-[var(--surface-secondary)]/50">
                      <td className="px-5 py-3.5 font-semibold app-text-primary">Q{row.quarter}</td>
                      <td className="px-5 py-3.5 text-right app-text-secondary">{formatINR(row.opening_balance)}</td>
                      <td className="px-5 py-3.5 text-right text-[#C87952]">{formatINR(row.interest)}</td>
                      <td className="px-5 py-3.5 text-right app-text-primary">{formatINR(row.principal)}</td>
                      <td className="px-5 py-3.5 text-right font-semibold text-[#285943] dark:text-[#8FAF91]">{formatINR(row.installment)}</td>
                      <td className="px-5 py-3.5 text-right font-medium app-text-primary">{formatINR(row.closing_balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Persistent Disclaimer */}
          <div className="flex items-start gap-3 rounded-2xl border app-border bg-[var(--surface-secondary)] p-5 text-xs leading-6 app-text-secondary">
            <Info size={17} className="mt-0.5 shrink-0 text-[#C87952]" />
            <span>{result.disclaimer}</span>
          </div>
        </>
      )}
    </div>
  );
}
