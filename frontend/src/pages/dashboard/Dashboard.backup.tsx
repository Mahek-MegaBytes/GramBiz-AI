
import { motion } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Landmark,
  TrendingUp,
  Lightbulb,
  Calculator,
  Bot,
  BriefcaseBusiness,
  Sparkles,
  Activity,
  Wallet,
  Target,
  ChevronRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { Link } from "react-router-dom";

/* =========================================
   SAMPLE DATA
========================================= */

const monthlyData = [
  { month: "Jan", businesses: 12 },
  { month: "Feb", businesses: 19 },
  { month: "Mar", businesses: 15 },
  { month: "Apr", businesses: 27 },
  { month: "May", businesses: 23 },
  { month: "Jun", businesses: 35 },
];

const financeData = [
  { name: "Jan", amount: 25 },
  { name: "Feb", amount: 35 },
  { name: "Mar", amount: 30 },
  { name: "Apr", amount: 48 },
  { name: "May", amount: 42 },
  { name: "Jun", amount: 58 },
];

const stats = [
  {
    title: "Business Ideas Analyzed",
    value: "128",
    change: "+12.5%",
    icon: Lightbulb,
    description: "Compared to previous period",
  },
  {
    title: "Schemes Discovered",
    value: "46",
    change: "+8.2%",
    icon: Landmark,
    description: "Compared to previous period",
  },
  {
    title: "Financial Calculations",
    value: "89",
    change: "+15.3%",
    icon: Calculator,
    description: "Compared to previous period",
  },
  {
    title: "Business Opportunities",
    value: "32",
    change: "+6.8%",
    icon: BriefcaseBusiness,
    description: "Compared to previous period",
  },
];

const quickActions = [
  {
    title: "Analyze Business Idea",
    description: "Check the feasibility of your business idea.",
    icon: Lightbulb,
    link: "/business-analysis",
  },
  {
    title: "Calculate Loan & EMI",
    description: "Estimate monthly payments and interest.",
    icon: Calculator,
    link: "/financial-calculator",
  },
  {
    title: "Explore Government Schemes",
    description: "Discover potential financial support.",
    icon: Landmark,
    link: "/schemes",
  },
  {
    title: "Ask AI Assistant",
    description: "Get guidance for your business questions.",
    icon: Bot,
    link: "/assistant",
  },
];

const schemes = [
  {
    name: "PMEGP",
    description: "Prime Minister's Employment Generation Programme",
    category: "Business Loan / Subsidy",
    icon: Landmark,
  },
  {
    name: "MUDRA",
    description: "Micro Units Development and Refinance Agency",
    category: "Micro Business Finance",
    icon: Wallet,
  },
  {
    name: "Stand-Up India",
    description: "Support for eligible entrepreneurs",
    category: "Business Financing",
    icon: BriefcaseBusiness,
  },
];

/* =========================================
   REUSABLE SECTION HEADER
========================================= */

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2
          className="text-base font-bold sm:text-lg"
          style={{ color: "var(--text-primary)" }}
        >
          {title}
        </h2>

        <p
          className="mt-1 text-xs sm:text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          {description}
        </p>
      </div>

      {action}
    </div>
  );
}

/* =========================================
   MAIN DASHBOARD
========================================= */

export default function Dashboard() {
  return (
    <div className="space-y-8">

      {/* WELCOME HERO */}

      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-br from-[#25312B] via-[#1F4735] to-[#1F4735] p-6 text-white shadow-xl sm:p-8 lg:p-10"
      >
        {/* Decorative shapes */}
        <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />

        <div className="pointer-events-none absolute -bottom-40 right-36 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />

        <div className="pointer-events-none absolute right-12 top-10 h-32 w-32 rounded-full bg-[#285943]/20 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#285943]/30 bg-[#285943]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#E9E3D5] sm:text-xs">
            <Sparkles size={14} className="text-[#8FAF91]" />
            Your business journey starts here
          </div>

          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
            Welcome to
            <br className="sm:hidden" /> GramBiz AI
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-200 sm:text-base">
            Your intelligent business advisory platform. Analyze ideas,
            explore financial opportunities and make smarter business
            decisions with confidence.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/business-analysis"
              className="inline-flex items-center gap-2 rounded-xl bg-[#285943] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-[#1F4735] sm:text-sm"
            >
              Analyze Your Business Idea
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/assistant"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-xs font-semibold text-white transition hover:border-[#285943]/50 hover:bg-[#285943]/15 sm:text-sm"
            >
              <Bot size={17} />
              Ask AI Assistant
            </Link>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-8 right-10 hidden lg:block">
          <div className="flex h-36 w-36 items-center justify-center rounded-[32px] border border-white/15 bg-white/[0.06] shadow-2xl backdrop-blur-sm">
            <SproutGraphic />
          </div>
        </div>
      </motion.section>

      {/* PLATFORM OVERVIEW */}

      <section>
        <SectionHeading
          title="Platform Overview"
          description="A snapshot of platform activity."
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.07 }}
                whileHover={{ y: -4 }}
                className="rounded-[20px] border p-5 transition-shadow duration-200 hover:shadow-lg"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  boxShadow: "var(--shadow-card)",
                }}
              >
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      color: "var(--accent)",
                    }}
                  >
                    <Icon size={21} />
                  </div>

                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-600">
                    <TrendingUp size={12} />
                    {stat.change}
                  </span>
                </div>

                <div className="mt-5">
                  <p
                    className="text-2xl font-bold tracking-tight sm:text-3xl"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {stat.value}
                  </p>

                  <p
                    className="mt-1 text-xs font-semibold sm:text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {stat.title}
                  </p>

                  <p
                    className="mt-2 text-[10px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {stat.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <p
          className="mt-3 text-[10px]"
          style={{ color: "var(--text-muted)" }}
        >
          *Illustrative sample figures. Replace with live backend data later.
        </p>
      </section>

      {/* BUSINESS PERFORMANCE CHARTS */}

      <section>
        <SectionHeading
          title="Business Performance"
          description="Visual overview of sample business activity."
        />

        <div className="grid gap-5 xl:grid-cols-2">

          {/* BUSINESS ACTIVITY */}

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="min-w-0 rounded-[20px] border p-5 sm:p-6"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      color: "var(--accent)",
                    }}
                  >
                    <Activity size={18} />
                  </div>

                  <h3
                    className="text-sm font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Business Analysis Activity
                  </h3>
                </div>

                <p
                  className="mt-2 text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Monthly analysis activity
                </p>
              </div>

              <span
                className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                Last 6 months
              </span>
            </div>

            <div className="mb-4">
              <p
                className="text-3xl font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                131
              </p>

              <p
                className="mt-1 text-[10px]"
                style={{ color: "var(--text-muted)" }}
              >
                Total sample analyses
              </p>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyData}
                  margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="businessGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#285943"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor="#285943"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 5"
                    stroke="var(--border)"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                    dy={10}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "12px",
                      color: "var(--text-primary)",
                      fontSize: "12px",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="businesses"
                    name="Analyses"
                    stroke="#285943"
                    strokeWidth={3}
                    fill="url(#businessGradient)"
                    activeDot={{
                      r: 5,
                      strokeWidth: 2,
                      fill: "var(--surface)",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* FINANCIAL ACTIVITY */}

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="min-w-0 rounded-[20px] border p-5 sm:p-6"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      color: "var(--accent)",
                    }}
                  >
                    <Wallet size={18} />
                  </div>

                  <h3
                    className="text-sm font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Financial Activity
                  </h3>
                </div>

                <p
                  className="mt-2 text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Monthly financial calculations
                </p>
              </div>

              <span
                className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                Last 6 months
              </span>
            </div>

            <div className="mb-4">
              <p
                className="text-3xl font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                238
              </p>

              <p
                className="mt-1 text-[10px]"
                style={{ color: "var(--text-muted)" }}
              >
                Total sample activity units
              </p>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={financeData}
                  margin={{ top: 8, right: 8, left: -22, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 5"
                    stroke="var(--border)"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                    dy={10}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      border: "1px solid var(--border)",
                      borderRadius: "12px",
                      color: "var(--text-primary)",
                      fontSize: "12px",
                    }}
                  />

                  <Bar
                    dataKey="amount"
                    name="Calculations"
                    fill="#285943"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>
      </section>

      {/* QUICK ACTIONS */}

      <section>
        <SectionHeading
          title="Quick Actions"
          description="Access the platform's main business tools."
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;

            return (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  to={action.link}
                  className="group block h-full rounded-[20px] border p-5 transition-all duration-200 hover:shadow-lg"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        color: "var(--accent)",
                      }}
                    >
                      <Icon size={23} />
                    </div>

                    <div
                      className="rounded-full p-2 transition group-hover:bg-[var(--accent-soft)]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <ArrowUpRight
                        size={19}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </div>
                  </div>

                  <h3
                    className="text-sm font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {action.title}
                  </h3>

                  <p
                    className="mt-2 min-h-[40px] text-xs leading-5"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {action.description}
                  </p>

                  <div
                    className="mt-5 flex items-center gap-1 text-xs font-bold transition group-hover:gap-2"
                    style={{ color: "var(--accent)" }}
                  >
                    Open tool
                    <ChevronRight size={15} />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* GOVERNMENT SCHEMES */}

      <section
        className="rounded-[20px] border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <SectionHeading
          title="Government Schemes"
          description="Example schemes to explore."
          action={
            <Link
              to="/schemes"
              className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold transition hover:bg-[var(--accent-soft)]"
              style={{ color: "var(--accent)" }}
            >
              View all
              <ArrowRight size={15} />
            </Link>
          }
        />

        <div className="grid gap-3 md:grid-cols-3">
          {schemes.map((scheme, index) => {
            const Icon = scheme.icon;

            return (
              <motion.div
                key={scheme.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="rounded-2xl border p-4 transition hover:shadow-md"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      color: "var(--accent)",
                    }}
                  >
                    <Icon size={20} />
                  </div>

                  <span
                    className="rounded-md px-2 py-1 text-[9px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      color: "var(--accent)",
                    }}
                  >
                    Example
                  </span>
                </div>

                <h3
                  className="text-sm font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {scheme.name}
                </h3>

                <p
                  className="mt-2 min-h-[40px] text-xs leading-5"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {scheme.description}
                </p>

                <div
                  className="mt-4 border-t pt-3 text-[10px] font-semibold"
                  style={{
                    borderColor: "var(--border)",
                    color: "var(--accent)",
                  }}
                >
                  {scheme.category}
                </div>
              </motion.div>
            );
          })}
        </div>

        <p
          className="mt-4 text-[10px] leading-5"
          style={{ color: "var(--text-muted)" }}
        >
          Scheme details are illustrative placeholders, not verified
          eligibility or funding advice.
        </p>
      </section>

      {/* BOTTOM INSIGHT */}

      <section
        className="flex flex-col gap-4 rounded-[20px] border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        style={{
          backgroundColor: "var(--primary-soft)",
          borderColor: "var(--border)",
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent)",
            }}
          >
            <Target size={20} />
          </div>

          <div>
            <h3
              className="text-sm font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Ready to take your next business step?
            </h3>

            <p
              className="mt-1 text-xs leading-5"
              style={{ color: "var(--text-secondary)" }}
            >
              Explore your options and get guidance from the GramBiz AI
              assistant.
            </p>
          </div>
        </div>

        <Link
          to="/assistant"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5"
          style={{
            backgroundColor: "var(--accent)",
          }}
        >
          Get guidance
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}

/* =========================================
   DECORATIVE HERO GRAPHIC
========================================= */

function SproutGraphic() {
  return (
    <div className="relative flex items-center justify-center">
      <Sparkles size={64} strokeWidth={1.2} className="text-white/90" />
    </div>
  );
}
