import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Info,
  Landmark,
  Loader2,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import EvidenceBadge from "../../components/common/EvidenceBadge";
import { useLanguage } from "../../i18n";
import { fetchP11Schemes } from "../../services/advisoryApi";
import type { P11EngineScheme } from "../../types/advisory";

export default function GovernmentSchemes() {
  const { t, locale, formatINR } = useLanguage();
  const [engineSchemes, setEngineSchemes] = useState<P11EngineScheme[]>([]);
  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedRefId, setSelectedRefId] = useState<string | null>(null);

  const referenceSchemes = t.schemes.referenceItems;
  const selectedRef = useMemo(
    () => referenceSchemes.find((s) => s.id === selectedRefId) ?? null,
    [referenceSchemes, selectedRefId],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchP11Schemes()
      .then((res) => {
        if (!active) return;
        setEngineSchemes(res.schemes);
        setAssumptions(res.modelling_assumptions);
        setNote(res.note);
        setLoadError(null);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(t.errors.networkError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [t.errors.networkError]);

  const filteredRefs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return referenceSchemes;
    return referenceSchemes.filter((s) =>
      `${s.shortName} ${s.name} ${s.category} ${s.description}`.toLowerCase().includes(q),
    );
  }, [search, referenceSchemes]);

  const copy = {
    en: {
      calcCta: "Open Loan Calculator",
      maxCost: "Max Project Cost",
      maxLoan: "Max Eligible Loan",
      rate: "Annual Rate",
      tenure: "Total Tenure",
      moratorium: "Moratorium",
      repayment: "Repayment Period",
      months: "months",
      assumptionsHeading: "Engine Modelling Assumptions",
      searchPlaceholder: "Search reference schemes...",
      eligibility: "Typical Eligibility",
      documents: "Commonly Needed Documents",
    },
    hi: {
      calcCta: "ऋण कैलकुलेटर खोलें",
      maxCost: "अधिकतम परियोजना लागत",
      maxLoan: "अधिकतम पात्र ऋण",
      rate: "वार्षिक ब्याज दर",
      tenure: "कुल अवधि",
      moratorium: "मोरेटोरियम",
      repayment: "पुनर्भुगतान अवधि",
      months: "माह",
      assumptionsHeading: "इंजन मॉडलिंग मान्यताएँ",
      searchPlaceholder: "संदर्भ योजनाएँ खोजें...",
      eligibility: "सामान्य पात्रता",
      documents: "सामान्य आवश्यक दस्तावेज़",
    },
    gu: {
      calcCta: "લોન કેલ્ક્યુલેટર ખોલો",
      maxCost: "મહત્તમ પ્રોજેક્ટ ખર્ચ",
      maxLoan: "મહત્તમ પાત્ર લોન",
      rate: "વાર્ષિક વ્યાજ દર",
      tenure: "કુલ મુદત",
      moratorium: "મોરેટોરિયમ",
      repayment: "પરત ચુકવણી અવધિ",
      months: "મહિના",
      assumptionsHeading: "એન્જિન મોડેલિંગ ધારણાઓ",
      searchPlaceholder: "સંદર્ભ યોજનાઓ શોધો...",
      eligibility: "સામાન્ય પાત્રતા",
      documents: "સામાન્ય જરૂરી દસ્તાવેજો",
    },
  }[locale];

  return (
    <div className="space-y-10 pb-10">
      {/* SECTION 1 — Live Engine-Supported Loan Schemes */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#C87952]">
              <Landmark size={15} />
              {t.schemes.calculatedByEngine}
            </div>
            <h1 className="text-2xl font-bold tracking-tight app-text-primary sm:text-3xl">
              {t.schemes.p11SectionTitle}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 app-text-secondary">
              {t.schemes.p11SectionNote}
            </p>
          </div>
          <Link
            to="/financial-calculator"
            className="app-button-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
          >
            <Calculator size={16} />
            {copy.calcCta}
          </Link>
        </div>

        {loading ? (
          <div className="app-surface flex items-center justify-center gap-3 p-12 text-sm app-text-secondary">
            <Loader2 size={20} className="animate-spin text-[#285943]" />
            <span>{t.common.loading}</span>
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-[#C87952]/50 bg-[#F7ECE5] p-5 text-sm text-[#7D4123]">
            {loadError}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {engineSchemes.map((scheme) => (
                <motion.div
                  key={scheme.scheme_id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="app-surface flex flex-col p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EEE7] text-[#285943] dark:bg-[#22382D] dark:text-[#8FAF91]">
                        <Landmark size={21} />
                      </div>
                      <h2 className="text-xl font-bold app-text-primary">{scheme.name}</h2>
                    </div>
                    <EvidenceBadge status="verified" />
                  </div>

                  <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                    <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-4">
                      <dt className="text-xs app-text-muted">{copy.maxCost}</dt>
                      <dd className="mt-1 font-bold app-text-primary">{formatINR(scheme.max_project_cost)}</dd>
                    </div>
                    <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-4">
                      <dt className="text-xs app-text-muted">{copy.maxLoan}</dt>
                      <dd className="mt-1 font-bold app-text-primary">{formatINR(scheme.max_loan)}</dd>
                    </div>
                    <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-4">
                      <dt className="text-xs app-text-muted">{copy.rate}</dt>
                      <dd className="mt-1 font-bold text-[#285943] dark:text-[#8FAF91]">{scheme.annual_interest_rate}%</dd>
                    </div>
                    <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-4">
                      <dt className="text-xs app-text-muted">{copy.tenure}</dt>
                      <dd className="mt-1 font-bold app-text-primary">{scheme.tenure_months} {copy.months}</dd>
                    </div>
                    <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-4">
                      <dt className="text-xs app-text-muted">{copy.moratorium}</dt>
                      <dd className="mt-1 font-bold app-text-primary">{scheme.moratorium_months} {copy.months}</dd>
                    </div>
                    <div className="rounded-2xl border app-border bg-[var(--surface-secondary)] p-4">
                      <dt className="text-xs app-text-muted">{copy.repayment}</dt>
                      <dd className="mt-1 font-bold app-text-primary">{scheme.repayment_months} {copy.months}</dd>
                    </div>
                  </dl>
                </motion.div>
              ))}
            </div>

            {assumptions.length > 0 && (
              <div className="app-surface p-6">
                <h3 className="flex items-center gap-2 text-sm font-bold app-text-primary">
                  <Info size={17} className="text-[#C87952]" />
                  {copy.assumptionsHeading}
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-6 app-text-secondary">
                  {assumptions.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 size={14} className="mt-1 shrink-0 text-[#8FAF91]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                {note && (
                  <p className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3 text-xs leading-5 app-text-muted">
                    {note}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* SECTION 2 — Clearly Separated Reference-Only Government Schemes */}
      <section className="space-y-6 border-t app-border pt-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] app-text-muted">
              <Building2 size={15} />
              {t.schemes.referenceOnly}
            </div>
            <h2 className="text-2xl font-bold tracking-tight app-text-primary">
              {t.schemes.referenceSectionTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 app-text-secondary">
              {t.schemes.referenceSectionNote}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 app-text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="app-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredRefs.map((scheme) => (
            <div key={scheme.id} className="app-surface flex flex-col p-6">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#285943] dark:text-[#8FAF91]">
                  {scheme.shortName}
                </span>
                <span className="rounded-full border app-border bg-[var(--surface-secondary)] px-2.5 py-0.5 text-[10px] font-semibold app-text-muted">
                  {t.schemes.referenceOnly}
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold leading-snug app-text-primary">
                {scheme.name}
              </h3>
              <p className="mt-2 text-xs leading-6 app-text-secondary">{scheme.description}</p>
              <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-3 text-xs font-semibold app-text-primary">
                {scheme.benefit}
              </div>
              <button
                type="button"
                onClick={() => setSelectedRefId(scheme.id)}
                className="mt-5 inline-flex items-center justify-between rounded-xl border app-border px-4 py-2.5 text-xs font-semibold app-text-primary transition hover:border-[#285943] hover:text-[#285943]"
              >
                <span>{t.common.viewDetails}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-2xl border app-border bg-[var(--surface-secondary)] p-5 text-xs leading-6 app-text-secondary">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#8FAF91]" />
          <span>{t.schemes.officialCheckReminder}</span>
        </div>
      </section>

      {/* Reference Scheme Detail Modal */}
      <AnimatePresence>
        {selectedRef && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedRefId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="app-surface max-h-[88vh] w-full max-w-lg overflow-y-auto p-6 sm:p-7"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C87952]">
                    {selectedRef.shortName} · {t.schemes.referenceOnly}
                  </span>
                  <h3 className="mt-1 text-xl font-bold app-text-primary">{selectedRef.name}</h3>
                  <p className="mt-1 text-xs app-text-muted">{selectedRef.department}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRefId(null)}
                  aria-label={t.common.close}
                  className="rounded-lg p-1.5 app-text-muted hover:bg-[var(--surface-secondary)]"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="mt-4 text-sm leading-6 app-text-secondary">{selectedRef.description}</p>
              <div className="mt-4 rounded-xl bg-[var(--surface-secondary)] p-4 text-sm font-semibold app-text-primary">
                {selectedRef.benefit}
              </div>
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider app-text-muted">{copy.eligibility}</h4>
                <ul className="mt-2 space-y-1.5 text-sm app-text-secondary">
                  {selectedRef.eligibility.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider app-text-muted">{copy.documents}</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedRef.documents.map((doc) => (
                    <span key={doc} className="rounded-lg border app-border bg-[var(--surface-secondary)] px-3 py-1 text-xs app-text-primary">
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-5 text-xs leading-5 app-text-muted">{t.schemes.officialCheckReminder}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
