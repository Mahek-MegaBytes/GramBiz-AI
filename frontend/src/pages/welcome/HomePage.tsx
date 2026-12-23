import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

import TextType from "../../components/TextType";
import MagicBento, { type MagicBentoItem } from "../../components/MagicBento";
import LanguageSwitcher from "../../components/common/LanguageSwitcher";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../i18n";

import {
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  HelpCircle,
  Info,
  Landmark,
  Languages,
  Moon,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  type LucideIcon,
} from "lucide-react";

const CATEGORY_CARDS: Array<{
  id: string;
  image: string;
  alt: string;
}> = [
  {
    id: "dairy",
    image: "/images/cat-dairy.jpg",
    alt: "Indian dairy farmer with buffalo and cattle in a clean rural dairy shed",
  },
  {
    id: "clothing",
    image: "/images/cat-clothing.jpg",
    alt: "Rural Indian tailor working at a sewing machine inside a small textile shop",
  },
  {
    id: "grocery",
    image: "/images/cat-grocery.jpg",
    alt: "Clean Indian village kirana grocery store stocked with daily essentials",
  },
  {
    id: "food",
    image: "/images/cat-food.jpg",
    alt: "Small Indian rural food and snacks stall preparing fresh local food",
  },
  {
    id: "electronics",
    image: "/images/cat-electronics.jpg",
    alt: "Local Indian electronics and mobile repair workshop desk with tools",
  },
  {
    id: "beauty",
    image: "/images/cat-beauty.jpg",
    alt: "Neat small Indian beauty parlour and salon interior",
  },
  {
    id: "agriculture",
    image: "/images/cat-agriculture.jpg",
    alt: "Indian farmer inspecting green crops in a rural Gujarat agricultural field",
  },
  {
    id: "manufacturing",
    image: "/images/cat-manufacturing.jpg",
    alt: "Rural Indian artisan shaping handmade pottery inside a sunlit workshop",
  },
  {
    id: "education",
    image: "/images/cat-education.jpg",
    alt: "Small rural Indian tuition and computer learning classroom",
  },
  {
    id: "transport",
    image: "/images/cat-transport.jpg",
    alt: "Rural Indian goods delivery three-wheeler carrying farm produce along a village road",
  },
];

const BENEFIT_ICONS: LucideIcon[] = [
  ShieldCheck,
  Calculator,
  Languages,
  FileText,
];

const STEP_ICONS: LucideIcon[] = [
  Sprout,
  ClipboardCheck,
  BarChart3,
  FileText,
];

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function HomePage() {
  const { theme, toggleTheme } = useTheme();
  const { locale, t, formatINR } = useLanguage();
  const isLight = theme === "light";

  const surfaceCard = isLight
    ? "border-[#DFD8C8] bg-white text-[#25312B] shadow-[0_2px_14px_rgba(37,49,43,0.04)]"
    : "border-[#314239] bg-[#1B2621] text-[#F4F1EA] shadow-lg shadow-black/20";

  const subtleText = isLight ? "text-[#4C5A52]" : "text-[#CFD7CF]";
  const mutedText = isLight ? "text-[#6F7C74]" : "text-[#98A69C]";

  const sandBand = isLight
    ? "border-[#DFD8C8] bg-[#E9E3D5]/55"
    : "border-[#314239] bg-[#101714]/70";

  // Preserved MagicBento styling in warm earthy rural-fintech tones
  const magicBentoStyle: CSSProperties = isLight
    ? ({
        "--mb-surface": "#FFFFFF",
        "--mb-edge": "rgba(40, 89, 67, 0.16)",
        "--mb-highlight": "rgba(143, 175, 145, 0.14)",
        "--mb-shadow": "0 8px 28px -18px rgba(37, 49, 43, 0.10)",
        "--mb-tile": "#FFFFFF",
        "--mb-tile-edge": "rgba(223, 216, 200, 0.95)",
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
        "--mb-glow-alpha": 0.55,
        "--mb-spot-alpha": 0.09,
      } as CSSProperties)
    : ({
        "--mb-surface": "#1B2621",
        "--mb-edge": "rgba(143, 175, 145, 0.22)",
        "--mb-highlight": "rgba(143, 175, 145, 0.08)",
        "--mb-shadow": "0 12px 30px -18px rgba(0, 0, 0, 0.45)",
        "--mb-tile": "#1B2621",
        "--mb-tile-edge": "rgba(49, 66, 57, 0.95)",
        "--mb-tile-highlight": "rgba(143, 175, 145, 0.1)",
        "--mb-tile-shadow": "0 6px 18px -10px rgba(0, 0, 0, 0.35)",
        "--mb-well": "rgba(20, 28, 24, 0.6)",
        "--mb-well-edge": "rgba(49, 66, 57, 0.9)",
        "--mb-ink": "#F4F1EA",
        "--mb-muted": "rgba(207, 215, 207, 0.78)",
        "--mb-faint": "rgba(152, 166, 156, 0.72)",
        "--mb-line": "rgba(49, 66, 57, 0.8)",
        "--mb-secondary": "#8FAF91",
        "--mb-secondary-ink": "#141C18",
        "--mb-cursor-stroke": "rgba(143, 175, 145, 0.85)",
        "--mb-ring": "rgba(143, 175, 145, 0.75)",
        "--mb-focus": "rgba(143, 175, 145, 0.8)",
        "--mb-glow-alpha": 0.55,
        "--mb-spot-alpha": 0.12,
      } as CSSProperties);

  const benefitItems: MagicBentoItem[] = t.home.benefits.map((benefit, idx) => {
    const Icon = BENEFIT_ICONS[idx] || CheckCircle2;
    const isWarm = idx === 3;
    return {
      label: benefit.title,
      title: benefit.title,
      description: benefit.description,
      icon: <Icon size={22} />,
      content: (
        <div className="flex h-full min-h-[150px] items-start gap-5 p-6">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
              isWarm
                ? isLight
                  ? "bg-[#F7ECE5] text-[#C87952]"
                  : "bg-[#382820] text-[#D48C67]"
                : isLight
                  ? "bg-[#E6EEE7] text-[#285943]"
                  : "bg-[#22382D] text-[#8FAF91]"
            }`}
          >
            <Icon size={22} />
          </div>
          <div className="min-w-0">
            <h3 className={`break-words text-base font-bold leading-snug ${isLight ? "text-[#25312B]" : "text-[#F4F1EA]"}`}>
              {benefit.title}
            </h3>
            <p className={`mt-2 break-words text-sm leading-relaxed ${subtleText}`}>
              {benefit.description}
            </p>
          </div>
        </div>
      ),
    };
  });

  // Display values matching backend/engines/financial_engine.py SCHEMES verbatim
  const loanSchemes = [
    {
      id: "micro_finance",
      title: t.home.schemeMicroTitle,
      description: t.home.schemeMicroDesc,
      maxCost: formatINR(140000),
      maxLoan: formatINR(125000),
      rate: `6.5% ${t.home.schemeRateSuffix}`,
      tenure: `36 ${t.home.schemeMonthsUnit}`,
      moratorium: `3 ${t.home.schemeMonthsUnit}`,
    },
    {
      id: "term_loan",
      title: t.home.schemeTermTitle,
      description: t.home.schemeTermDesc,
      maxCost: formatINR(5000000),
      maxLoan: formatINR(4500000),
      rate: `8.0% ${t.home.schemeRateSuffix}`,
      tenure: `84 ${t.home.schemeMonthsUnit}`,
      moratorium: `6 ${t.home.schemeMonthsUnit}`,
    },
  ];

  const brandParts = t.meta.brandName.split(" ");
  const brandMain = brandParts[0];
  const brandAccent = brandParts.slice(1).join(" ") || "AI";

  return (
    <div
      className={`min-h-screen overflow-x-hidden transition-colors duration-300 ${
        isLight ? "bg-[#F7F6F0] text-[#25312B]" : "bg-[#141C18] text-[#F4F1EA]"
      }`}
    >
      {/* Header Navigation */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
          isLight
            ? "border-[#DFD8C8] bg-[#FCFBF7]/95"
            : "border-[#314239] bg-[#101714]/95"
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${
                isLight ? "bg-[#285943]" : "bg-[#5D9478]"
              }`}
            >
              <Sprout size={21} strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-lg font-bold tracking-tight sm:text-xl">
                {brandMain}{" "}
                <span className={isLight ? "text-[#C87952]" : "text-[#D48C67]"}>
                  {brandAccent}
                </span>
              </span>
              <span className={`hidden text-[11px] font-medium sm:block ${mutedText}`}>
                {t.meta.tagline}
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex flex-wrap items-center gap-2.5"
          >
            <LanguageSwitcher />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isLight ? t.common.switchToDark : t.common.switchToLight}
              title={isLight ? t.common.switchToDark : t.common.switchToLight}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                isLight
                  ? "border-[#DFD8C8] bg-white text-[#25312B] hover:bg-[#E9E3D5]"
                  : "border-[#314239] bg-[#1B2621] text-[#F4F1EA] hover:bg-[#23312A]"
              }`}
            >
              {isLight ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            <Link
              to="/login"
              className={`hidden rounded-xl px-4 py-2 text-sm font-semibold transition sm:inline-flex ${
                isLight
                  ? "text-[#25312B] hover:bg-[#E9E3D5]"
                  : "text-[#F4F1EA] hover:bg-[#23312A]"
              }`}
            >
              {t.nav.login}
            </Link>

            <Link
              to="/business-analysis"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#285943] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1F4735] sm:px-5 sm:text-sm"
            >
              <span>{t.nav.getStarted}</span>
              <ArrowRight size={15} className="shrink-0" />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO SECTION — Spacious, Balanced, Zero Overlap */}
        <section className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-12 lg:gap-16 lg:px-12 lg:py-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="min-w-0 overflow-hidden lg:col-span-6"
          >
            <div
              className={`mb-6 inline-flex max-w-full items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold sm:text-sm ${
                isLight
                  ? "border-[#DFD8C8] bg-[#E9E3D5]/70 text-[#285943]"
                  : "border-[#314239] bg-[#1B2621] text-[#8FAF91]"
              }`}
            >
              <Sparkles size={14} className="shrink-0 text-[#C87952]" />
              <span className="break-words">{t.home.badge}</span>
            </div>

            <h1 className="hero-headline min-h-[5.4rem] max-w-full break-words text-[clamp(2rem,3.3vw,3rem)] font-bold leading-[1.2] tracking-tight sm:min-h-[6.8rem]">
              <TextType
                key={locale}
                as="span"
                text={[t.home.heroTypingPrimary, t.home.heroTypingSecondary]}
                typingSpeed={65}
                deletingSpeed={35}
                pauseDuration={2000}
                initialDelay={200}
                loop={true}
                deleteMode="backspace"
                typeEffect="fade"
                showCursor={true}
                cursorStyle="bar"
                cursorColor="#C87952"
                cursorGlide={true}
                className={isLight ? "text-[#25312B]" : "text-[#F4F1EA]"}
              />
            </h1>

            <p className={`mt-6 max-w-xl break-words text-base leading-8 sm:text-lg ${subtleText}`}>
              {t.home.heroSubtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-10 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap">
              <Link
                to="/business-analysis"
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#285943] px-7 py-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1F4735] sm:text-base"
              >
                <span className="break-words text-center">{t.home.ctaPrimary}</span>
                <ArrowRight size={18} className="shrink-0" />
              </Link>

              <Link
                to="/dashboard"
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-7 py-4 text-sm font-semibold transition sm:text-base ${
                  isLight
                    ? "border-[#DFD8C8] bg-white text-[#25312B] hover:bg-[#E9E3D5]"
                    : "border-[#314239] bg-[#1B2621] text-[#F4F1EA] hover:bg-[#23312A]"
                }`}
              >
                <span>{t.home.ctaGuest}</span>
                <ArrowRight size={17} className="shrink-0" />
              </Link>
            </div>

            <div className={`mt-6 flex items-start gap-2.5 text-xs sm:text-sm ${mutedText}`}>
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#8FAF91]" />
              <span className="break-words">{t.home.guestNote}</span>
            </div>
          </motion.div>

          {/* Right: Authentic Gujarat Village Photograph + Spacious 2×2 Pillars */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="min-w-0 lg:col-span-6"
          >
            <div
              className={`relative overflow-hidden rounded-[26px] border shadow-lg ${
                isLight
                  ? "border-[#DFD8C8] bg-white shadow-[#25312B]/10"
                  : "border-[#314239] bg-[#1B2621] shadow-black/30"
              }`}
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/images/hero-village.jpg"
                  alt="Peaceful rural Indian village landscape inspired by Gujarat with green agricultural fields, village road, and tidy homes in morning sunlight"
                  loading="eager"
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1E2A23]/85 via-[#1E2A23]/35 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-6 text-white">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D7E3D7]">
                    {t.home.previewEyebrow}
                  </p>
                  <p className="mt-1 break-words text-base font-bold sm:text-lg">
                    {t.home.previewTitle}
                  </p>
                </div>
                <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-medium backdrop-blur-md">
                  <Languages size={14} className="text-[#E6BA9F]" />
                  <span>EN · हिं · ગુ</span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {[
                { icon: BarChart3, label: t.home.previewFeatures.insightsTitle },
                { icon: Calculator, label: t.home.previewFeatures.financeTitle },
                { icon: Landmark, label: t.home.previewFeatures.schemesTitle },
                { icon: Languages, label: t.home.previewAssistantTitle },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-xs font-semibold sm:text-sm ${surfaceCard}`}
                >
                  <Icon size={17} className="shrink-0 text-[#285943] dark:text-[#8FAF91]" />
                  <span className="min-w-0 break-words leading-snug">{label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* FOUR KEY QUESTIONS */}
        <section
          aria-labelledby="four-questions-heading"
          className={`border-y py-14 sm:py-16 transition-colors ${sandBand}`}
        >
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <h2
              id="four-questions-heading"
              className={`text-center text-xs font-bold uppercase tracking-[0.16em] ${
                isLight ? "text-[#285943]" : "text-[#8FAF91]"
              }`}
            >
              {t.home.fourQuestionsTitle}
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {t.home.fourQuestions.map((question, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3.5 rounded-2xl border p-6 ${surfaceCard}`}
                >
                  <HelpCircle size={20} className="mt-0.5 shrink-0 text-[#C87952]" />
                  <p className="break-words text-sm font-medium leading-7">
                    {question}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C87952]">
              {t.home.howItWorksEyebrow}
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-4xl"
            >
              {t.home.howItWorksTitle}
            </h2>
            <p className={`mt-4 break-words text-sm leading-7 sm:text-base ${subtleText}`}>
              {t.home.howItWorksSubtitle}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.steps.map((item, idx) => {
              const Icon = STEP_ICONS[idx] || Sprout;
              return (
                <motion.div
                  key={item.step}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeUp}
                  className={`flex flex-col rounded-2xl border p-7 transition hover:-translate-y-1 hover:border-[#8FAF91] ${surfaceCard}`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                        isLight ? "bg-[#E6EEE7] text-[#285943]" : "bg-[#22382D] text-[#8FAF91]"
                      }`}
                    >
                      <Icon size={22} />
                    </div>
                    <span className="text-xs font-extrabold tracking-widest text-[#C87952]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-6 break-words text-base font-bold leading-snug">
                    {item.title}
                  </h3>
                  <p className={`mt-2.5 break-words text-sm leading-7 ${subtleText}`}>
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ALL 10 BUSINESS CATEGORIES — Spacious Photo Grid */}
        <section
          id="categories"
          aria-labelledby="categories-heading"
          className={`border-y py-16 sm:py-20 lg:py-24 transition-colors ${sandBand}`}
        >
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C87952]">
                  {t.home.categoriesEyebrow}
                </p>
                <h2
                  id="categories-heading"
                  className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-4xl"
                >
                  {t.home.categoriesTitle}
                </h2>
                <p className={`mt-3 break-words text-sm leading-7 sm:text-base ${subtleText}`}>
                  {t.home.categoriesSubtitle}
                </p>
              </div>
              <span className={`shrink-0 text-xs font-semibold ${mutedText}`}>
                {CATEGORY_CARDS.length} / 10
              </span>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {CATEGORY_CARDS.map(({ id, image, alt }) => (
                <Link
                  key={id}
                  to={`/business-analysis?category=${id}`}
                  className={`group flex flex-col overflow-hidden rounded-[22px] border transition duration-300 hover:-translate-y-1 hover:border-[#285943]/40 hover:shadow-md ${surfaceCard}`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#E9E3D5]">
                    <img
                      src={image}
                      alt={alt}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <h3 className="break-words text-sm font-bold leading-snug sm:text-[15px]">
                      {t.categories[id]}
                    </h3>
                    <span
                      className={`mt-4 inline-flex items-center gap-1.5 text-xs font-semibold transition ${
                        isLight
                          ? "text-[#285943] group-hover:text-[#1F4735]"
                          : "text-[#8FAF91] group-hover:text-[#F4F1EA]"
                      }`}
                    >
                      {t.home.categoryAction}
                      <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* KEY BENEFITS — Preserves MagicBento Interactive Spotlight */}
        <section
          aria-labelledby="benefits-heading"
          className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C87952]">
              {t.home.benefitsEyebrow}
            </p>
            <h2
              id="benefits-heading"
              className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-4xl"
            >
              {t.home.benefitsTitle}
            </h2>
            <p className={`mt-4 break-words text-sm leading-7 sm:text-base ${subtleText}`}>
              {t.home.benefitsSubtitle}
            </p>
          </div>

          <div className="mt-12">
            <MagicBento
              items={benefitItems}
              columns={2}
              rowHeight={165}
              gap={22}
              radius={22}
              theme={theme}
              style={magicBentoStyle}
              glowColor="#8FAF91"
              textAutoHide={false}
              enableBorderGlow={true}
              enableSpotlight={true}
              spotlightRadius={280}
              enableStars={false}
              enableTilt={false}
              enableMagnetism={false}
              clickEffect={true}
              intro={true}
              disableAnimations={false}
              className="w-full"
            />
          </div>
        </section>

        {/* GOVERNMENT LOAN SCHEMES SUMMARY */}
        <section
          id="loan-schemes"
          aria-labelledby="schemes-heading"
          className={`border-y py-16 sm:py-20 lg:py-24 transition-colors ${sandBand}`}
        >
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C87952]">
                  {t.home.schemesEyebrow}
                </p>
                <h2
                  id="schemes-heading"
                  className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-4xl"
                >
                  {t.home.schemesTitle}
                </h2>
                <p className={`mt-3 break-words text-sm leading-7 sm:text-base ${subtleText}`}>
                  {t.home.schemesSubtitle}
                </p>
              </div>
              <Link
                to="/schemes"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-5 py-3 text-xs font-semibold transition sm:text-sm ${
                  isLight
                    ? "border-[#285943] bg-white text-[#285943] hover:bg-[#285943] hover:text-white"
                    : "border-[#8FAF91] bg-[#1B2621] text-[#F4F1EA] hover:bg-[#285943]"
                }`}
              >
                {t.home.schemesCompareCta}
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-2">
              {loanSchemes.map((scheme) => (
                <div
                  key={scheme.id}
                  className={`flex flex-col rounded-3xl border p-7 sm:p-9 ${surfaceCard}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                          isLight ? "bg-[#E6EEE7] text-[#285943]" : "bg-[#22382D] text-[#8FAF91]"
                        }`}
                      >
                        <Landmark size={22} />
                      </div>
                      <h3 className="break-words text-lg font-bold leading-snug sm:text-xl">
                        {scheme.title}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3.5 py-1 text-[11px] font-semibold ${
                        isLight
                          ? "bg-[#EAF1EA] text-[#285943]"
                          : "bg-[#213428] text-[#8FAF91]"
                      }`}
                    >
                      {t.schemes.calculatedByEngine}
                    </span>
                  </div>

                  <p className={`mt-4 break-words text-sm leading-7 ${subtleText}`}>
                    {scheme.description}
                  </p>

                  <dl className="mt-6 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3 sm:text-sm">
                    <div
                      className={`rounded-2xl border p-4 ${
                        isLight ? "border-[#DFD8C8] bg-[#F7F6F0]" : "border-[#314239] bg-[#141C18]/60"
                      }`}
                    >
                      <dt className={mutedText}>{t.home.schemeLabelMaxCost}</dt>
                      <dd className="mt-1.5 font-bold">{scheme.maxCost}</dd>
                    </div>
                    <div
                      className={`rounded-2xl border p-4 ${
                        isLight ? "border-[#DFD8C8] bg-[#F7F6F0]" : "border-[#314239] bg-[#141C18]/60"
                      }`}
                    >
                      <dt className={mutedText}>{t.home.schemeLabelMaxLoan}</dt>
                      <dd className="mt-1.5 font-bold">{scheme.maxLoan}</dd>
                    </div>
                    <div
                      className={`rounded-2xl border p-4 ${
                        isLight ? "border-[#DFD8C8] bg-[#F7F6F0]" : "border-[#314239] bg-[#141C18]/60"
                      }`}
                    >
                      <dt className={mutedText}>{t.home.schemeLabelRate}</dt>
                      <dd className={`mt-1.5 font-bold ${isLight ? "text-[#285943]" : "text-[#8FAF91]"}`}>
                        {scheme.rate}
                      </dd>
                    </div>
                    <div
                      className={`rounded-2xl border p-4 ${
                        isLight ? "border-[#DFD8C8] bg-[#F7F6F0]" : "border-[#314239] bg-[#141C18]/60"
                      }`}
                    >
                      <dt className={mutedText}>{t.home.schemeLabelTenure}</dt>
                      <dd className="mt-1.5 font-bold">{scheme.tenure}</dd>
                    </div>
                    <div
                      className={`col-span-2 rounded-2xl border p-4 ${
                        isLight ? "border-[#DFD8C8] bg-[#F7F6F0]" : "border-[#314239] bg-[#141C18]/60"
                      }`}
                    >
                      <dt className={mutedText}>{t.home.schemeLabelMoratorium}</dt>
                      <dd className="mt-1.5 font-bold">{scheme.moratorium}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            <div
              className={`mt-8 flex items-start gap-3.5 rounded-2xl border p-5 text-xs leading-relaxed sm:text-sm ${
                isLight
                  ? "border-[#DFD8C8] bg-white text-[#4C5A52]"
                  : "border-[#314239] bg-[#1B2621] text-[#CFD7CF]"
              }`}
            >
              <Info size={19} className="mt-0.5 shrink-0 text-[#C87952]" />
              <div className="space-y-1.5">
                <p className="break-words font-semibold">{t.home.schemesEngineNote}</p>
                <p className={`break-words ${mutedText}`}>{t.home.schemeAssumptionNote}</p>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM CTA BANNER — Spacious Sand/Ivory in Light mode, Deep Forest in Dark mode */}
        <section className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div
            className={`relative overflow-hidden rounded-[28px] border p-8 shadow-sm sm:p-12 lg:p-14 ${
              isLight
                ? "border-[#DFD8C8] bg-gradient-to-br from-white via-[#FBF9F4] to-[#E9E3D5] text-[#25312B]"
                : "border-[#314239] bg-gradient-to-br from-[#1B2621] via-[#22342B] to-[#141C18] text-[#F4F1EA]"
            }`}
          >
            <div
              className={`pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl ${
                isLight ? "bg-[#8FAF91]/20" : "bg-[#5D9478]/20"
              }`}
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="break-words text-2xl font-bold tracking-tight sm:text-3xl">
                  {t.home.ctaBannerTitle}
                </h2>
                <p className={`mt-3 break-words text-sm leading-7 sm:text-base ${subtleText}`}>
                  {t.home.ctaBannerDesc}
                </p>
              </div>
              <Link
                to="/business-analysis"
                className={`inline-flex shrink-0 items-center justify-center gap-2.5 rounded-xl px-8 py-4 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 sm:text-base ${
                  isLight
                    ? "bg-[#285943] text-white hover:bg-[#1F4735]"
                    : "bg-[#8FAF91] text-[#141C18] hover:bg-[#A6C1A8]"
                }`}
              >
                <span>{t.home.ctaPrimary}</span>
                <ArrowRight size={18} className="shrink-0" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer
        className={`border-t transition-colors ${
          isLight
            ? "border-[#DFD8C8] bg-[#FCFBF7] text-[#25312B]"
            : "border-[#314239] bg-[#101714] text-[#F4F1EA]"
        }`}
      >
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-12">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl text-white ${
                  isLight ? "bg-[#285943]" : "bg-[#5D9478]"
                }`}
              >
                <Sprout size={19} />
              </div>
              <span className="text-lg font-bold">
                {brandMain}{" "}
                <span className={isLight ? "text-[#C87952]" : "text-[#D48C67]"}>
                  {brandAccent}
                </span>
              </span>
            </div>
            <p className={`mt-4 max-w-md break-words text-sm leading-7 ${subtleText}`}>
              {t.home.footerAbout}
            </p>
            <p className={`mt-3 text-xs font-medium ${mutedText}`}>
              {t.home.footerContactNote}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C87952]">
              {t.home.footerLinksTitle}
            </h3>
            <ul className={`mt-4 space-y-2.5 text-sm ${subtleText}`}>
              <li><Link to="/business-analysis" className="hover:text-[#285943] dark:hover:text-[#8FAF91]">{t.nav.businessAnalysis}</Link></li>
              <li><Link to="/financial-calculator" className="hover:text-[#285943] dark:hover:text-[#8FAF91]">{t.nav.financialCalculator}</Link></li>
              <li><Link to="/schemes" className="hover:text-[#285943] dark:hover:text-[#8FAF91]">{t.nav.schemes}</Link></li>
              <li><Link to="/assistant" className="hover:text-[#285943] dark:hover:text-[#8FAF91]">{t.nav.assistant}</Link></li>
              <li><Link to="/reports" className="hover:text-[#285943] dark:hover:text-[#8FAF91]">{t.nav.reports}</Link></li>
              <li><Link to="/intro" className="hover:text-[#285943] dark:hover:text-[#8FAF91]">{t.common.optional3DIntro}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#C87952]">
              {t.home.footerSupportTitle}
            </h3>
            <p className={`mt-4 break-words text-xs leading-6 ${subtleText}`}>
              {t.home.footerDisclaimer}
            </p>
            <p className={`mt-3 break-words text-xs leading-6 ${mutedText}`}>
              {t.evidence.liveDataNotConnected}
            </p>
          </div>
        </div>

        <div
          className={`border-t px-5 py-5 text-center text-xs ${
            isLight ? "border-[#DFD8C8] text-[#6F7C74]" : "border-[#314239] text-[#98A69C]"
          }`}
        >
          {t.common.copyright} · {t.common.footerTagline}
        </div>
      </footer>
    </div>
  );
}
