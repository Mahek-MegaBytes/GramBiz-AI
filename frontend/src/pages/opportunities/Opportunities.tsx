
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties } from "react";
import MagicBento, { type MagicBentoItem } from "../../components/MagicBento";
import { useTheme } from "../../context/ThemeContext";

import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Filter,
  Globe2,
  Handshake,
  IndianRupee,
  MapPin,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
  Building2,
  Rocket,
  ChevronRight,
  SlidersHorizontal,
} from "lucide-react";

type Opportunity = {
  id: number;
  title: string;
  organization: string;
  category: string;
  type: string;
  description: string;
  location: string;
  funding: string;
  deadline: string;
  status: "Open" | "Closing Soon";
  eligibility: string[];
  benefits: string[];
  featured?: boolean;
  tags: string[];
};

const opportunities: Opportunity[] = [
  {
    id: 1,
    title: "Startup India Seed Fund Opportunity",
    organization: "Startup India",
    category: "Funding",
    type: "Seed Funding",
    description:
      "Explore seed-stage funding support for startups developing innovative products, services and scalable business models.",
    location: "Pan India",
    funding: "Funding support as per scheme guidelines",
    deadline: "Check official programme availability",
    status: "Open",
    eligibility: [
      "Eligible DPIIT-recognised startups",
      "Meet the applicable incorporation criteria",
      "Have an innovative business proposal",
    ],
    benefits: [
      "Support for proof of concept",
      "Product development assistance",
      "Market entry support",
    ],
    featured: true,
    tags: ["Startup", "Innovation", "Seed Stage"],
  },
  {
    id: 2,
    title: "Gujarat MSME Business Development Programme",
    organization: "Gujarat MSME Ecosystem",
    category: "Business",
    type: "Business Support",
    description:
      "A sample listing representing business development and support opportunities for eligible micro, small and medium enterprises.",
    location: "Gujarat",
    funding: "Benefits depend on applicable programme",
    deadline: "Check current programme details",
    status: "Open",
    eligibility: [
      "Eligible Gujarat-based businesses",
      "Applicable MSME registration",
      "Programme-specific requirements",
    ],
    benefits: [
      "Business development assistance",
      "Market access opportunities",
      "Entrepreneur support",
    ],
    featured: true,
    tags: ["Gujarat", "MSME", "Business Growth"],
  },
  {
    id: 3,
    title: "National Startup Innovation Challenge",
    organization: "Innovation Ecosystem",
    category: "Competition",
    type: "Startup Challenge",
    description:
      "An illustrative challenge listing for entrepreneurs and innovators working on technology-driven solutions.",
    location: "Online / Pan India",
    funding: "Awards and recognition vary",
    deadline: "Illustrative deadline: 31 March 2027",
    status: "Closing Soon",
    eligibility: [
      "Startups and innovation teams",
      "Early-stage entrepreneurs",
      "Working prototype or concept",
    ],
    benefits: [
      "Industry visibility",
      "Mentorship opportunities",
      "Potential awards and recognition",
    ],
    tags: ["Innovation", "Technology", "Competition"],
  },
  {
    id: 4,
    title: "Government E-Marketplace Opportunities",
    organization: "GeM",
    category: "Tender",
    type: "Government Procurement",
    description:
      "Discover procurement and tender opportunities through the Government e-Marketplace for registered sellers and service providers.",
    location: "Pan India",
    funding: "Contract value varies by tender",
    deadline: "Tender specific",
    status: "Open",
    eligibility: [
      "Eligible GeM registered sellers",
      "Relevant product or service category",
      "Tender-specific qualifications",
    ],
    benefits: [
      "Government procurement access",
      "Business expansion",
      "Institutional customer reach",
    ],
    featured: true,
    tags: ["Government", "Procurement", "Sales"],
  },
  {
    id: 5,
    title: "Women Entrepreneur Growth Network",
    organization: "Entrepreneur Support Network",
    category: "Partnership",
    type: "Networking & Mentorship",
    description:
      "A sample networking opportunity connecting women-led enterprises with mentors, business networks and growth resources.",
    location: "Online / India",
    funding: "Mentorship and networking support",
    deadline: "Rolling registration",
    status: "Open",
    eligibility: [
      "Women entrepreneurs",
      "Women-led startups and businesses",
      "Interest in business growth",
    ],
    benefits: [
      "Mentor connections",
      "Peer networking",
      "Business learning resources",
    ],
    tags: ["Women Entrepreneurs", "Mentorship", "Networking"],
  },
  {
    id: 6,
    title: "Agritech Innovation Partnership",
    organization: "Agriculture Innovation Network",
    category: "Partnership",
    type: "Strategic Partnership",
    description:
      "An illustrative partnership listing for businesses building solutions in agriculture, rural commerce and food supply chains.",
    location: "Ahmedabad / Gujarat",
    funding: "Partnership terms vary",
    deadline: "Applications subject to partner availability",
    status: "Open",
    eligibility: [
      "Agritech startups and businesses",
      "Relevant product or service",
      "Partnership proposal",
    ],
    benefits: [
      "Industry collaboration",
      "Market access",
      "Potential pilot projects",
    ],
    tags: ["Agriculture", "Partnership", "Gujarat"],
  },
];

const categories = [
  "All Opportunities",
  "Funding",
  "Business",
  "Tender",
  "Competition",
  "Partnership",
];

const categoryStyles: Record<string, string> = {
  Funding: "bg-emerald-500/10 text-emerald-600",
  Business: "bg-[#285943]/10 text-[#285943]",
  Tender: "bg-violet-500/10 text-violet-600",
  Competition: "bg-amber-500/10 text-amber-600",
  Partnership: "bg-[#8FAF91]/15 text-[#1F4735]",
};

const stats = [
  {
    label: "Total opportunities",
    value: "06",
    note: "Sample listings",
    icon: Globe2,
  },
  {
    label: "Funding & support",
    value: "01",
    note: "Funding category",
    icon: IndianRupee,
  },
  {
    label: "Business connections",
    value: "02",
    note: "Business and partnerships",
    icon: Handshake,
  },
  {
    label: "Closing soon",
    value: opportunities
      .filter((item) => item.status === "Closing Soon")
      .length.toString()
      .padStart(2, "0"),
    note: "Sample status",
    icon: Clock3,
  },
];

const magicBentoLightStyle: CSSProperties = {
  "--mb-surface": "#FFFFFF",
  "--mb-edge": "rgba(40, 89, 67, 0.24)",
  "--mb-highlight": "rgba(40, 89, 67, 0.08)",
  "--mb-shadow":
    "0 24px 48px -28px rgba(37, 49, 43, 0.12), 0 8px 18px -12px rgba(37, 49, 43, 0.08)",
  "--mb-tile": "#FFFFFF",
  "--mb-tile-edge": "rgba(40, 89, 67, 0.22)",
  "--mb-tile-highlight": "rgba(40, 89, 67, 0.08)",
  "--mb-tile-shadow": "0 8px 18px -8px rgba(37, 49, 43, 0.08)",
  "--mb-well": "rgba(40, 89, 67, 0.045)",
  "--mb-well-edge": "rgba(40, 89, 67, 0.16)",
  "--mb-ink": "#25312B",
  "--mb-muted": "rgba(37, 49, 43, 0.72)",
  "--mb-faint": "rgba(37, 49, 43, 0.48)",
  "--mb-line": "rgba(40, 89, 67, 0.16)",
  "--mb-secondary": "#285943",
  "--mb-secondary-ink": "#FFFFFF",
  "--mb-cursor-stroke": "rgba(40, 89, 67, 0.95)",
  "--mb-ring": "rgba(40, 89, 67, 0.9)",
  "--mb-focus": "rgba(40, 89, 67, 0.85)",
  "--mb-glow-alpha": 0.9,
  "--mb-spot-alpha": 0.16,
} as CSSProperties;

function OpportunityCardContent({
  item,
  index,
  onView,
  isLight,
}: {
  item: Opportunity;
  index: number;
  onView: () => void;
  isLight: boolean;
}) {
  return (
    <div
      className={`flex h-full flex-col ${
        isLight ? "text-[#25312B]" : "text-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${categoryStyles[item.category]}`}
        >
          {item.category}
        </span>

        <span
          className={`text-xs font-semibold ${
            isLight ? "text-[#94A3B8]" : "text-white/40"
          }`}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <h3
        className={`mt-4 text-base font-bold leading-6 ${
          isLight ? "text-[#25312B]" : "text-white"
        }`}
      >
        {item.title}
      </h3>

      <p
        className={`mt-1 text-xs ${
          isLight ? "text-[#6F7C74]" : "text-white/50"
        }`}
      >
        {item.organization}
      </p>

      <p
        className={`mt-3 text-xs leading-5 ${
          isLight ? "text-[#4C5A52]" : "text-white/65"
        }`}
      >
        {item.description}
      </p>

      <div
        className={`mt-4 flex items-center gap-2 text-xs ${
          isLight ? "text-[#6F7C74]" : "text-white/50"
        }`}
      >
        <MapPin size={14} className="shrink-0 text-[#285943]" />
        {item.location}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {item.tags.map((tag) => (
          <span
            key={tag}
            className={`rounded-md border px-2 py-1 text-[9px] ${
              isLight
                ? "border-[#25312B]/10 bg-[#25312B]/[0.035] text-[#6F7C74]"
                : "border-white/10 bg-white/[0.06] text-white/60"
            }`}
          >
            {tag}
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onView();
        }}
        className="mt-auto flex w-full items-center justify-between rounded-xl border border-[#285943]/30 bg-[#285943]/[0.08] px-4 py-3 text-xs font-bold text-[#285943] transition hover:bg-[#285943] hover:text-white"
      >
        Explore opportunity
        <ArrowRight size={15} />
      </button>
    </div>
  );
}

function OpportunityListContent({
  item,
  onView,
  isLight,
}: {
  item: Opportunity;
  onView: () => void;
  isLight: boolean;
}) {
  return (
    <div
      className={`flex h-full flex-col ${
        isLight ? "text-[#25312B]" : "text-white"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${categoryStyles[item.category]}`}
        >
          {item.category}
        </span>

        <span
          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
            item.status === "Closing Soon"
              ? isLight
                ? "bg-rose-500/10 text-rose-600"
                : "bg-rose-500/15 text-rose-300"
              : isLight
                ? "bg-emerald-500/10 text-emerald-700"
                : "bg-emerald-500/15 text-emerald-300"
          }`}
        >
          {item.status}
        </span>

        {item.featured && (
          <span
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold ${
              isLight
                ? "bg-[#285943]/10 text-[#1F4735]"
                : "bg-[#285943]/15 text-[#8FAF91]"
            }`}
          >
            <Sparkles size={11} />
            Featured
          </span>
        )}
      </div>

      <h3
        className={`mt-3 text-base font-bold leading-6 ${
          isLight ? "text-[#25312B]" : "text-white"
        }`}
      >
        {item.title}
      </h3>

      <p
        className={`mt-1 text-xs ${
          isLight ? "text-[#6F7C74]" : "text-white/50"
        }`}
      >
        {item.organization}
      </p>

      <p
        className={`mt-3 text-xs leading-5 ${
          isLight ? "text-[#4C5A52]" : "text-white/65"
        }`}
      >
        {item.description}
      </p>

      <div
        className={`mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] ${
          isLight ? "text-[#6F7C74]" : "text-white/50"
        }`}
      >
        <span className="flex items-center gap-1.5">
          <MapPin size={13} className="text-[#285943]" />
          {item.location}
        </span>

        <span className="flex items-center gap-1.5">
          <CalendarDays size={13} />
          {item.deadline}
        </span>

        <span className="flex items-center gap-1.5">
          <BriefcaseBusiness size={13} />
          {item.type}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {item.tags.map((tag) => (
          <span
            key={tag}
            className={`rounded-md border px-2 py-1 text-[9px] ${
              isLight
                ? "border-[#25312B]/10 bg-[#25312B]/[0.035] text-[#6F7C74]"
                : "border-white/10 bg-white/[0.06] text-white/55"
            }`}
          >
            {tag}
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onView();
        }}
        className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-[#285943] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#1F4735]"
      >
        View opportunity
        <ArrowRight size={15} />
      </button>
    </div>
  );
}

export default function Opportunities() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Opportunities");
  const [location, setLocation] = useState("All Locations");
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<Opportunity | null>(null);

  const filteredOpportunities = useMemo(() => {
    const query = search.toLowerCase().trim();

    return opportunities.filter((item) => {
      const matchesCategory =
        category === "All Opportunities" || item.category === category;

      const normalizedLocation = location.toLowerCase();
      const itemLocation = item.location.toLowerCase();

      const matchesLocation =
        location === "All Locations" ||
        itemLocation.includes(normalizedLocation) ||
        itemLocation.includes("pan india") ||
        itemLocation.includes("online");

      const searchableText = [
        item.title,
        item.organization,
        item.description,
        item.type,
        item.funding,
        item.location,
        ...item.tags,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesCategory &&
        matchesLocation &&
        (!query || searchableText.includes(query))
      );
    });
  }, [search, category, location]);

  const featuredOpportunities = opportunities.filter(
    (item) => item.featured,
  );

  const clearFilters = () => {
    setSearch("");
    setCategory("All Opportunities");
    setLocation("All Locations");
  };

  const statItems: MagicBentoItem[] = stats.map((stat) => {
    const Icon = stat.icon;

    return {
      id: stat.label,
      label: stat.label,
      content: (
        <div
          className={`flex h-full flex-col justify-between p-1 ${
            isLight ? "text-[#25312B]" : "text-white"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <p
              className={`text-sm font-medium ${
                isLight ? "text-[#4C5A52]" : "text-white/65"
              }`}
            >
              {stat.label}
            </p>

            <div className="rounded-xl border border-[#285943]/25 bg-[#285943]/10 p-2.5 text-[#285943]">
              <Icon size={20} />
            </div>
          </div>

          <div>
            <h3
              className={`text-4xl font-bold tracking-tight ${
                isLight ? "text-[#25312B]" : "text-white"
              }`}
            >
              {stat.value}
            </h3>

            <p
              className={`mt-2 text-xs ${
                isLight ? "text-[#6F7C74]" : "text-white/50"
              }`}
            >
              {stat.note}
            </p>
          </div>
        </div>
      ),
    };
  });

  const featuredItems: MagicBentoItem[] = featuredOpportunities.map(
    (item, index) => ({
      id: `featured-${item.id}`,
      label: item.title,
      title: item.title,
      content: (
        <OpportunityCardContent
          item={item}
          index={index}
          isLight={isLight}
          onView={() => setSelectedOpportunity(item)}
        />
      ),
    }),
  );

  const opportunityItems: MagicBentoItem[] = filteredOpportunities.map(
    (item) => ({
      id: `opportunity-${item.id}`,
      label: item.title,
      title: item.title,
      content: (
        <OpportunityListContent
          item={item}
          isLight={isLight}
          onView={() => setSelectedOpportunity(item)}
        />
      ),
    }),
  );

  const magicBentoStyle = isLight ? magicBentoLightStyle : undefined;

  return (
    <div className="app-shell space-y-7 pb-10">
      {/* Page heading */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] app-accent">
            <Target size={15} />
            Discover & grow
          </div>

          <h1 className="text-2xl font-bold tracking-tight app-text-primary sm:text-3xl">
            Opportunities
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 app-text-secondary">
            Find funding, partnerships, government tenders and growth
            opportunities to take your business forward.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border app-border app-surface px-3 py-2 text-xs app-text-secondary sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Demo directory
        </div>
      </motion.div>

      {/* Theme-aware hero */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className={`relative isolate overflow-hidden rounded-[24px] border p-6 shadow-xl transition-colors duration-300 sm:p-8 ${
          isLight
            ? "border-[#285943]/20 bg-white text-[#25312B] shadow-[0_18px_45px_-24px_rgba(37,49,43,0.18)]"
            : "border-white/10 bg-gradient-to-br from-[#1F4735] via-[#1F4735] to-[#25312B] text-white shadow-[#25312B]/20"
        }`}
      >
        <div
          className={`pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[38px] ${
            isLight ? "border-[#285943]/10" : "border-[#8FAF91]/10"
          }`}
        />

        <div
          className={`pointer-events-none absolute bottom-0 right-1/3 h-56 w-56 rounded-full blur-3xl ${
            isLight ? "bg-[#285943]/[0.07]" : "bg-[#285943]/15"
          }`}
        />

        <div
          className={`pointer-events-none absolute right-10 top-10 hidden sm:block ${
            isLight
              ? "text-[#285943] opacity-[0.12]"
              : "text-[#8FAF91] opacity-15"
          }`}
        >
          <Rocket size={155} strokeWidth={0.8} />
        </div>

        <div className="relative z-10 max-w-2xl">
          <div
            className={`mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${
              isLight
                ? "border-[#285943]/25 bg-[#285943]/10 text-[#1F4735]"
                : "border-[#8FAF91]/30 bg-[#285943]/15 text-[#8FAF91]"
            }`}
          >
            <Sparkles size={14} />
            Opportunity discovery
          </div>

          <h2
            className={`max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl ${
              isLight ? "text-[#25312B]" : "text-white"
            }`}
          >
            Find your next
            <span className="block text-[#285943]">
              growth opportunity.
            </span>
          </h2>

          <p
            className={`mt-4 max-w-xl text-sm leading-7 sm:text-base ${
              isLight ? "text-[#4C5A52]" : "text-white/70"
            }`}
          >
            Discover funding programmes, business partnerships, government
            tenders, competitions and resources that can help your business
            move forward.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                isLight
                  ? "border-[#25312B]/10 bg-[#285943]/[0.045] text-[#334155]"
                  : "border-white/10 bg-white/[0.07] text-white"
              }`}
            >
              <Target size={16} className="text-[#285943]" />
              Discover opportunities
            </div>

            <div
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                isLight
                  ? "border-[#25312B]/10 bg-[#285943]/[0.045] text-[#334155]"
                  : "border-white/10 bg-white/[0.07] text-white"
              }`}
            >
              <TrendingUp
                size={16}
                className={isLight ? "text-emerald-600" : "text-emerald-400"}
              />
              Explore business growth
            </div>
          </div>
        </div>
      </motion.section>

      {/* Summary statistics */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold app-text-primary">
            Opportunities overview
          </h2>

          <p className="mt-1 text-sm app-text-secondary">
            A quick snapshot of the sample opportunity directory.
          </p>
        </div>

        <MagicBento
          items={statItems}
          columns={4}
          rowHeight={155}
          gap={14}
          radius={18}
          theme={theme}
          style={magicBentoStyle}
          glowColor="#285943"
          textAutoHide={false}
          enableBorderGlow={true}
          enableSpotlight={true}
          spotlightRadius={300}
          enableStars={false}
          enableTilt={false}
          enableMagnetism={false}
          clickEffect={true}
          intro={true}
          disableAnimations={false}
          className="w-full"
        />
      </section>

      {/* Featured opportunities */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Zap size={18} className="app-accent" />

              <h2 className="text-lg font-bold app-text-primary">
                Featured opportunities
              </h2>
            </div>

            <p className="mt-1 text-sm app-text-secondary">
              Selected listings worth exploring.
            </p>
          </div>

          <span className="self-start rounded-full app-accent-soft px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide">
            Featured listings
          </span>
        </div>

        <MagicBento
          items={featuredItems}
          columns={3}
          rowHeight={350}
          gap={14}
          radius={18}
          theme={theme}
          style={magicBentoStyle}
          glowColor="#285943"
          textAutoHide={false}
          enableBorderGlow={true}
          enableSpotlight={true}
          spotlightRadius={300}
          enableStars={false}
          enableTilt={false}
          enableMagnetism={false}
          clickEffect={true}
          intro={true}
          disableAnimations={false}
          className="w-full"
        />
      </section>

      {/* Search and filters */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold app-text-primary">
            Explore all opportunities
          </h2>

          <p className="mt-1 text-sm app-text-secondary">
            Search and filter listings to find relevant opportunities.
          </p>
        </div>

        <div className="app-surface space-y-4 rounded-2xl p-4">
          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 app-text-muted"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title, organization or keyword..."
                className="w-full rounded-xl border app-border bg-transparent py-3.5 pl-11 pr-4 text-sm app-text-primary outline-none transition placeholder:app-text-muted focus:border-[#285943] focus:ring-4 focus:ring-[#285943]/10"
              />
            </div>

            <div className="relative lg:w-52">
              <MapPin
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 app-text-muted"
              />

              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="w-full appearance-none rounded-xl border app-border app-surface py-3.5 pl-10 pr-9 text-sm app-text-primary outline-none focus:border-[#285943]"
              >
                <option>All Locations</option>
                <option>Gujarat</option>
                <option>Ahmedabad</option>
                <option>Pan India</option>
              </select>

              <SlidersHorizontal
                size={15}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 app-text-muted"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 flex items-center gap-1.5 text-xs font-semibold app-text-secondary">
              <Filter size={14} />
              Category
            </span>

            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  category === item
                    ? "bg-[#285943] text-white shadow-sm shadow-[#285943]/20"
                    : "app-surface-secondary app-text-secondary hover:border-[#285943]/40 hover:text-[#285943]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <p className="app-text-secondary">
            <span className="font-bold app-text-primary">
              {filteredOpportunities.length}
            </span>{" "}
            opportunities found
          </p>

          {(search ||
            category !== "All Opportunities" ||
            location !== "All Locations") && (
            <button
              onClick={clearFilters}
              className="text-xs font-semibold app-accent transition hover:opacity-75"
            >
              Clear all filters
            </button>
          )}
        </div>
      </section>

      {/* Opportunity list */}
      {filteredOpportunities.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-lg font-bold app-text-primary">
            Opportunity directory
          </h2>

          <MagicBento
            items={opportunityItems}
            columns={2}
            rowHeight={370}
            gap={16}
            radius={20}
            theme={theme}
            style={magicBentoStyle}
            glowColor="#285943"
            textAutoHide={false}
            enableBorderGlow={true}
            enableSpotlight={true}
            spotlightRadius={300}
            enableStars={false}
            enableTilt={false}
            enableMagnetism={false}
            clickEffect={true}
            intro={true}
            disableAnimations={false}
            className="w-full"
          />
        </section>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="app-surface rounded-2xl border-dashed px-5 py-16 text-center"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl app-surface-secondary app-text-muted">
            <Search size={25} />
          </div>

          <h3 className="mt-4 font-bold app-text-primary">
            No opportunities found
          </h3>

          <p className="mt-2 text-sm app-text-secondary">
            Try changing your search or selected filters.
          </p>

          <button
            onClick={clearFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#285943] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8FAF91]"
          >
            Clear all filters
            <ArrowRight size={14} />
          </button>
        </motion.div>
      )}

      {/* Theme-aware growth banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative isolate overflow-hidden rounded-2xl border p-6 transition-colors duration-300 sm:p-7 ${
          isLight
            ? "border-[#285943]/20 bg-white text-[#25312B] shadow-[0_18px_45px_-24px_rgba(37,49,43,0.16)]"
            : "border-white/10 bg-gradient-to-r from-[#1F4735] to-[#25312B] text-white"
        }`}
      >
        <div
          className={`pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border-[30px] ${
            isLight ? "border-[#285943]/10" : "border-[#8FAF91]/10"
          }`}
        />

        <div
          className={`pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full blur-3xl ${
            isLight ? "bg-[#285943]/[0.07]" : "bg-[#285943]/10"
          }`}
        />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#285943]/25 bg-[#285943]/10 text-[#285943]">
            <Award size={26} />
          </div>

          <div className="flex-1">
            <h3
              className={`text-lg font-bold ${
                isLight ? "text-[#25312B]" : "text-white"
              }`}
            >
              Every opportunity starts with an idea.
            </h3>

            <p
              className={`mt-1 text-sm leading-6 ${
                isLight ? "text-[#4C5A52]" : "text-white/65"
              }`}
            >
              Keep exploring funding, partnerships and resources to take your
              business to the next level.
            </p>
          </div>

          <ArrowUpRight
            size={28}
            className="hidden shrink-0 text-[#285943] sm:block"
          />
        </div>
      </motion.section>

      <p className="text-center text-[11px] leading-5 app-text-muted">
        Demonstration opportunity directory. Listings, deadlines and
        organizations are illustrative and are not live application listings.
      </p>

      {/* Opportunity details modal */}
      <AnimatePresence>
        {selectedOpportunity && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedOpportunity(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="opportunity-title"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="app-shell flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl"
            >
              {/* Modal header */}
              <div className="flex items-start justify-between gap-4 border-b app-border p-5 sm:p-6">
                <div className="min-w-0">
                  <span
                    className={`inline-flex rounded-lg px-2.5 py-1 text-[10px] font-bold ${categoryStyles[selectedOpportunity.category]}`}
                  >
                    {selectedOpportunity.category}
                  </span>

                  <h2
                    id="opportunity-title"
                    className="mt-3 text-lg font-bold leading-6 app-text-primary sm:text-xl"
                  >
                    {selectedOpportunity.title}
                  </h2>

                  <p className="mt-2 text-xs app-text-secondary">
                    {selectedOpportunity.organization}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedOpportunity(null)}
                  aria-label="Close details"
                  className="shrink-0 rounded-lg p-2 app-text-secondary transition hover:bg-[#285943]/10 hover:text-[#285943]"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal content */}
              <div className="overflow-y-auto p-5 sm:p-6">
                <div className="space-y-6">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide app-text-muted">
                      <Building2 size={15} />
                      Opportunity overview
                    </div>

                    <p className="text-sm leading-7 app-text-secondary">
                      {selectedOpportunity.description}
                    </p>
                  </div>

                  {/* Summary details */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl app-surface-secondary p-4">
                      <p className="text-xs app-text-muted">
                        Opportunity type
                      </p>

                      <p className="mt-2 text-sm font-bold app-text-primary">
                        {selectedOpportunity.type}
                      </p>
                    </div>

                    <div className="rounded-xl app-surface-secondary p-4">
                      <p className="text-xs app-text-muted">Location</p>

                      <p className="mt-2 flex items-center gap-2 text-sm font-bold app-text-primary">
                        <MapPin size={15} className="app-accent" />
                        {selectedOpportunity.location}
                      </p>
                    </div>

                    <div className="rounded-xl app-surface-secondary p-4 sm:col-span-2">
                      <p className="flex items-center gap-2 text-xs app-text-muted">
                        <IndianRupee size={14} />
                        Funding / support
                      </p>

                      <p className="mt-2 text-sm font-bold app-text-primary">
                        {selectedOpportunity.funding}
                      </p>
                    </div>
                  </div>

                  {/* Eligibility */}
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold app-text-primary">
                      <CheckCircle2
                        size={17}
                        className="text-emerald-500"
                      />
                      Eligibility
                    </h3>

                    <ul className="mt-3 space-y-3">
                      {selectedOpportunity.eligibility.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm app-text-secondary"
                        >
                          <CheckCircle2
                            size={15}
                            className="mt-0.5 shrink-0 text-emerald-500"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Benefits */}
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold app-text-primary">
                      <Award size={17} className="app-accent" />
                      Potential benefits
                    </h3>

                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {selectedOpportunity.benefits.map((benefit) => (
                        <div
                          key={benefit}
                          className="flex items-start gap-2 rounded-xl app-surface-secondary p-3 text-sm app-text-secondary"
                        >
                          <CheckCircle2
                            size={15}
                            className="mt-0.5 shrink-0 app-accent"
                          />
                          {benefit}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Deadline */}
                  <div className="rounded-xl border app-border p-4">
                    <p className="flex items-center gap-2 text-sm font-bold app-text-primary">
                      <CalendarDays size={16} className="app-accent" />
                      Deadline / application information
                    </p>

                    <p className="mt-2 text-sm app-text-secondary">
                      {selectedOpportunity.deadline}
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-xs app-text-muted">
                      <Clock3 size={14} />
                      Confirm current dates with the relevant organization.
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2">
                    {selectedOpportunity.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg app-surface-secondary px-3 py-1.5 text-[10px] font-medium app-text-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="rounded-xl app-surface-secondary p-3">
                    <p className="text-xs leading-5 app-text-muted">
                      This is illustrative frontend content. No live
                      opportunities, funding availability or application
                      status is verified.
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedOpportunity(null)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#285943] py-3 text-sm font-bold text-white transition hover:bg-[#8FAF91]"
                  >
                    Close details
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
