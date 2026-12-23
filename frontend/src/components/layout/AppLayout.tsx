import { useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext";
import { useLanguage } from "../../i18n";
import LanguageSwitcher from "../common/LanguageSwitcher";
import api from "../../services/api";

import {
  LayoutDashboard,
  Lightbulb,
  Calculator,
  Landmark,
  BriefcaseBusiness,
  Bot,
  FileText,
  Bell,
  Search,
  Menu,
  Sprout,
  X,
  ChevronDown,
  Sun,
  Moon,
  Settings,
  LogOut,
  UserRound,
  Palette,
  Check,
  ArrowUpRight,
  Sparkles,
  Command,
} from "lucide-react";

interface UserProfile {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
}

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    theme,
    palette,
    setTheme,
    toggleTheme,
    setPalette,
  } = useTheme();

  const { t } = useLanguage();
  const isLight = theme === "light";

  // User profile (null means guest)
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Localized navigation structure (preserves teammate's exact shell groups)
  const navigation = [
    {
      section: t.nav.sections.overview,
      items: [
        { label: t.nav.dashboard, path: "/dashboard", icon: LayoutDashboard },
      ],
    },
    {
      section: t.nav.sections.intelligence,
      items: [
        { label: t.nav.businessAnalysis, path: "/business-analysis", icon: Lightbulb },
        { label: t.nav.financialCalculator, path: "/financial-calculator", icon: Calculator },
      ],
    },
    {
      section: t.nav.sections.discover,
      items: [
        { label: t.nav.schemes, path: "/schemes", icon: Landmark },
        { label: t.nav.opportunities, path: "/opportunities", icon: BriefcaseBusiness },
      ],
    },
    {
      section: t.nav.sections.workspace,
      items: [
        { label: t.nav.assistant, path: "/assistant", icon: Bot },
        { label: t.nav.reports, path: "/reports", icon: FileText },
      ],
    },
  ];

  const allNavItems = navigation.flatMap((group) => group.items);
  const matchingNavItems = searchQuery.trim()
    ? allNavItems.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      )
    : allNavItems;

  const pageTitles: Record<string, { title: string; description: string }> = {
    "/dashboard": t.pageTitles.dashboard,
    "/business-analysis": t.pageTitles.businessAnalysis,
    "/financial-calculator": t.pageTitles.financialCalculator,
    "/schemes": t.pageTitles.schemes,
    "/opportunities": t.pageTitles.opportunities,
    "/assistant": t.pageTitles.assistant,
    "/reports": t.pageTitles.reports,
  };

  const palettes = [
    {
      id: "navy",
      label: t.nav.paletteName,
      color: "#285943",
    },
  ];

  // Theme-aware sidebar colors (clean white in Light mode, deep navy in Dark mode)
  const sidebarText = isLight ? "#25312B" : "#F1F5F9";
  const sidebarMuted = isLight ? "#6F7C74" : "#94A3B8";
  const sidebarSection = isLight ? "#6F7C74" : "#7C90AD";
  const sidebarHover = isLight
    ? "rgba(37, 49, 43, 0.06)"
    : "rgba(255, 255, 255, 0.08)";
  const sidebarBorder = isLight
    ? "#DFD8C8"
    : "rgba(255, 255, 255, 0.10)";

  const currentPage =
    pageTitles[location.pathname] || t.pageTitles.dashboard;

  const activePalette = palettes.find((item) => item.id === palette);

  const userInitials =
    profile?.full_name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "G";

  // Fetch profile only for authenticated users; guests remain on public pages.
  useEffect(() => {
    let cancelled = false;
    const token = sessionStorage.getItem("grambiz_access_token");

    if (!token) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    api
      .get<UserProfile>("/auth/me")
      .then(({ data }) => {
        if (!cancelled) setProfile(data);
      })
      .catch((error) => {
        if (cancelled) return;
        if (error.response?.status === 401) {
          sessionStorage.removeItem("grambiz_access_token");
          setProfile(null);
        }
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("grambiz_access_token");
    setProfile(null);
    setProfileOpen(false);
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
    setSearchOpen(false);
    setSearchQuery("");
  }, [location.pathname]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setNotificationsOpen(false);
        setProfileOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const closePanels = () => {
    setNotificationsOpen(false);
    setProfileOpen(false);
  };

  const pinkButtonStyle = {
    backgroundColor: "var(--accent)",
    color: "#ffffff",
  };

  const iconButtonStyle = {
    color: "var(--text-secondary)",
  };

  return (
    <div className="app-shell overflow-x-hidden md:flex">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.button
            type="button"
            aria-label={t.nav.closeMenu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: mobileMenuOpen ? 0 : undefined }}
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[88vw] flex-col shadow-2xl transition-transform duration-300 md:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          backgroundColor: "var(--sidebar-bg)",
          color: "var(--sidebar-text)",
          borderRight: isLight ? "1px solid var(--border)" : "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Brand */}
        <div
          className="flex h-[82px] shrink-0 items-center justify-between gap-2 border-b px-5"
          style={{ borderColor: sidebarBorder }}
        >
          <NavLink to="/" className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-lg"
              style={{
                backgroundColor: isLight ? "#285943" : "#5D9478",
                boxShadow: "0 4px 12px rgba(37, 49, 43, 0.14)",
              }}
            >
              <Sprout size={23} strokeWidth={2.2} color="#FFFFFF" />
            </div>

            <div className="min-w-0">
              <h1
                className="truncate text-lg font-bold tracking-tight"
                style={{ color: sidebarText }}
              >
                {t.meta.brandName.split(" ")[0]}{" "}
                <span style={{ color: "#C87952" }}>
                  {t.meta.brandName.split(" ").slice(1).join(" ") || "AI"}
                </span>
              </h1>
              <p
                className="mt-0.5 truncate text-[10px] font-medium tracking-[0.06em]"
                style={{ color: sidebarMuted }}
              >
                {t.meta.tagline}
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={t.nav.closeMenu}
            className="shrink-0 rounded-lg p-2 transition md:hidden"
            style={{ color: sidebarMuted }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace card */}
        <div className="px-4 pt-5">
          <div
            className="flex w-full items-center gap-3 rounded-xl border p-3 text-left"
            style={{
              borderColor: sidebarBorder,
              backgroundColor: isLight ? "#F7F6F0" : "rgba(255,255,255,0.05)",
            }}
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: isLight ? "#E6EEE7" : "rgba(143, 175, 145, 0.2)",
                color: isLight ? "#285943" : "#8FAF91",
              }}
            >
              <Command size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="truncate text-xs font-semibold"
                style={{ color: sidebarText }}
              >
                {t.nav.myWorkspace}
              </p>
              <p
                className="mt-0.5 truncate text-[10px]"
                style={{ color: sidebarMuted }}
              >
                {t.nav.businessWorkspace}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="min-h-0 flex-1 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.section} className="mb-6">
              <p
                className="mb-2.5 truncate px-3 text-[10px] font-bold uppercase tracking-[0.12em]"
                style={{ color: sidebarSection }}
              >
                {group.section}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `group relative flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-all duration-200 ${
                          isActive ? "shadow-lg" : ""
                        }`
                      }
                      style={({ isActive }) =>
                        isActive
                          ? {
                              backgroundColor: "#285943",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                              color: "#FFFFFF",
                            }
                          : {
                              color: sidebarText,
                              backgroundColor: "transparent",
                            }
                      }
                      onMouseEnter={(event) => {
                        if (event.currentTarget.getAttribute("aria-current") !== "page") {
                          event.currentTarget.style.backgroundColor = sidebarHover;
                        }
                      }}
                      onMouseLeave={(event) => {
                        if (event.currentTarget.getAttribute("aria-current") !== "page") {
                          event.currentTarget.style.backgroundColor = "transparent";
                        }
                      }}
                    >
                      {({ isActive }) => (
                        <>
                          <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} className="shrink-0" />
                          <span className="min-w-0 flex-1 break-words pr-3 leading-snug">
                            {item.label}
                          </span>
                          {isActive && (
                            <motion.span
                              layoutId="sidebar-active-indicator"
                              className="absolute right-3 h-1.5 w-1.5 shrink-0 rounded-full bg-white"
                            />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* AI promo card */}
        <div className="px-4 pb-4">
          <div
            className="relative overflow-hidden rounded-2xl border p-4"
            style={{
              borderColor: isLight ? "#DFD8C8" : "rgba(255,255,255,0.10)",
              background: isLight
                ? "linear-gradient(145deg, #F7F6F0, #E9E3D5)"
                : "linear-gradient(145deg, rgba(40,89,67,0.5), rgba(27,38,33,0.92))",
            }}
          >
            <div className="relative">
              <div
                className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: isLight ? "#E6EEE7" : "rgba(143,175,145,0.2)",
                  color: isLight ? "#285943" : "#8FAF91",
                }}
              >
                <Sparkles size={19} />
              </div>

              <p className="text-sm font-semibold" style={{ color: sidebarText }}>
                {t.nav.promoTitle}
              </p>
              <p className="mt-1 text-[11px] leading-5" style={{ color: sidebarMuted }}>
                {t.nav.promoDesc}
              </p>

              <NavLink
                to="/assistant"
                className="mt-3 flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-white transition hover:brightness-110"
                style={pinkButtonStyle}
              >
                <span className="truncate">{t.nav.promoCta}</span>
                <ArrowUpRight size={15} className="shrink-0" />
              </NavLink>
            </div>
          </div>
        </div>

        {/* Sidebar footer */}
        <div
          className="border-t px-5 py-3.5"
          style={{ borderColor: sidebarBorder }}
        >
          <div className="flex items-center justify-between gap-2">
            <NavLink
              to="/intro"
              className="truncate text-[10px] hover:underline"
              style={{ color: sidebarMuted }}
            >
              {t.common.optional3DIntro}
            </NavLink>
            <span
              className="shrink-0 rounded-md px-2 py-1 text-[9px] font-semibold"
              style={{
                backgroundColor: isLight ? "#E9E3D5" : "rgba(255,255,255,0.08)",
                color: sidebarMuted,
              }}
            >
              {t.common.version}
            </span>
          </div>
        </div>
      </motion.aside>

      {/* Main application */}
      <div className="min-w-0 flex-1 md:ml-[280px]">
        {/* Header */}
        <header
          className="sticky top-0 z-30 flex min-h-[82px] flex-wrap items-center justify-between gap-3 border-b px-4 py-3 backdrop-blur-xl sm:px-8 lg:px-10"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.nav.openMenu}
              className="shrink-0 rounded-xl p-2 transition hover:opacity-70 md:hidden"
              style={iconButtonStyle}
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  className="truncate text-sm font-bold sm:text-lg"
                  style={{ color: "var(--text-primary)" }}
                >
                  {currentPage.title}
                </h2>
                <span
                  className="hidden shrink-0 rounded-md px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider sm:inline-flex"
                  style={{
                    backgroundColor: "var(--accent-soft)",
                    color: "var(--accent)",
                  }}
                >
                  {t.nav.workspaceBadge}
                </span>
              </div>
              <p
                className="mt-0.5 hidden truncate text-xs lg:block"
                style={{ color: "var(--text-secondary)" }}
              >
                {currentPage.description}
              </p>
            </div>
          </div>

          {/* Header actions */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Language switcher (EN / हिंदी / ગુજરાતી) */}
            <LanguageSwitcher />

            {/* Local page search */}
            <div className="relative">
              <button
                type="button"
                aria-label={t.common.search}
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  closePanels();
                }}
                className="rounded-xl p-2 transition hover:opacity-70"
                style={iconButtonStyle}
              >
                <Search size={18} />
              </button>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    className="absolute right-0 top-12 z-50 w-[min(320px,calc(100vw-24px))] rounded-2xl border p-3 shadow-xl"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <label
                      htmlFor="global-search"
                      className="mb-2 block text-xs font-semibold"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {t.common.search}
                    </label>

                    <div
                      className="flex items-center gap-2 rounded-xl border px-3"
                      style={{
                        backgroundColor: "var(--surface-secondary)",
                        borderColor: "var(--border)",
                      }}
                    >
                      <Search size={15} style={{ color: "var(--text-muted)" }} />
                      <input
                        id="global-search"
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.nav.searchPlaceholder}
                        className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none"
                        style={{ color: "var(--text-primary)" }}
                      />
                    </div>

                    <div className="mt-2 max-h-56 space-y-1 overflow-y-auto">
                      {matchingNavItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.path}
                            type="button"
                            onClick={() => {
                              navigate(item.path);
                              setSearchOpen(false);
                              setSearchQuery("");
                            }}
                            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition hover:bg-[var(--surface-hover)]"
                            style={{ color: "var(--text-primary)" }}
                          >
                            <Icon size={15} className="shrink-0 text-[#285943] dark:text-[#8FAF91]" />
                            <span className="truncate">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="mt-2 text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {t.nav.searchHint}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? t.common.switchToDark : t.common.switchToLight}
              title={theme === "light" ? t.common.switchToDark : t.common.switchToLight}
              className="rounded-xl p-2 transition hover:opacity-70"
              style={iconButtonStyle}
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Honest Notices (no fake sample counts) */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                aria-label={t.nav.notifications}
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setProfileOpen(false);
                  setSearchOpen(false);
                }}
                className="rounded-xl p-2 transition hover:opacity-70"
                style={iconButtonStyle}
              >
                <Bell size={18} />
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    className="absolute right-0 top-12 z-50 w-[min(320px,calc(100vw-24px))] overflow-hidden rounded-2xl border shadow-xl"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <div
                      className="border-b px-4 py-3"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                        {t.nav.notifications}
                      </h3>
                    </div>

                    <div className="p-4 text-xs leading-5" style={{ color: "var(--text-secondary)" }}>
                      <p>{t.evidence.liveDataNotConnected}</p>
                      <p className="mt-2" style={{ color: "var(--text-muted)" }}>
                        {t.common.preliminaryGuidance}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="w-full border-t px-4 py-2.5 text-center text-xs font-semibold transition hover:opacity-70"
                      style={{
                        borderColor: "var(--border)",
                        color: "var(--accent)",
                      }}
                    >
                      {t.nav.closeNotifications}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile and guest menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotificationsOpen(false);
                  setSearchOpen(false);
                }}
                aria-label={t.nav.myProfile}
                className="flex items-center gap-2 rounded-xl p-1 transition hover:opacity-80"
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  {userInitials}
                </div>

                <div className="hidden text-left xl:block">
                  <p
                    className="max-w-[130px] truncate text-xs font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {profileLoading
                      ? t.common.loading
                      : profile?.full_name || t.nav.guest}
                  </p>
                  <p
                    className="mt-0.5 max-w-[130px] truncate text-[10px]"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {profile?.email || (profileLoading ? "" : t.nav.browsingAsGuest)}
                  </p>
                </div>

                <ChevronDown
                  size={14}
                  className="hidden sm:block"
                  style={{ color: "var(--text-muted)" }}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    className="absolute right-0 top-12 z-50 w-[min(270px,calc(100vw-24px))] overflow-hidden rounded-2xl border shadow-xl"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <div className="border-b p-4" style={{ borderColor: "var(--border)" }}>
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                          style={{ backgroundColor: "var(--accent)" }}
                        >
                          {userInitials}
                        </div>
                        <div className="min-w-0">
                          <p
                            className="truncate text-sm font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {profileLoading ? t.common.loading : profile?.full_name || t.nav.guest}
                          </p>
                          <p
                            className="mt-0.5 truncate text-[11px]"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {profile?.email || (profileLoading ? "" : t.nav.browsingAsGuest)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-b p-4" style={{ borderColor: "var(--border)" }}>
                      <div className="mb-3 flex items-center gap-2">
                        <Palette size={15} style={{ color: "var(--text-secondary)" }} />
                        <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                          {t.nav.appearance}
                        </span>
                      </div>

                      <div className="mb-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setTheme("light")}
                          className="flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium"
                          style={{
                            borderColor: theme === "light" ? "var(--accent)" : "var(--border)",
                            backgroundColor: theme === "light" ? "var(--accent-soft)" : "transparent",
                            color: theme === "light" ? "var(--accent)" : "var(--text-secondary)",
                          }}
                        >
                          <Sun size={14} />
                          <span>{t.nav.light}</span>
                          {theme === "light" && <Check size={12} />}
                        </button>

                        <button
                          type="button"
                          onClick={() => setTheme("dark")}
                          className="flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-medium"
                          style={{
                            borderColor: theme === "dark" ? "var(--accent)" : "var(--border)",
                            backgroundColor: theme === "dark" ? "var(--accent-soft)" : "transparent",
                            color: theme === "dark" ? "var(--accent)" : "var(--text-secondary)",
                          }}
                        >
                          <Moon size={14} />
                          <span>{t.nav.dark}</span>
                          {theme === "dark" && <Check size={12} />}
                        </button>
                      </div>

                      <p
                        className="mb-2 text-[10px] font-semibold uppercase tracking-wider"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {t.nav.colorPalette}
                      </p>

                      <div className="flex items-center gap-2">
                        {palettes.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            title={item.label}
                            onClick={() => setPalette("navy")}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2"
                            style={{
                              backgroundColor: item.color,
                              borderColor: "var(--text-primary)",
                            }}
                          >
                            <Check size={14} className="text-white" />
                          </button>
                        ))}
                        <span className="min-w-0 truncate text-[10px] font-medium" style={{ color: "var(--text-secondary)" }}>
                          {activePalette?.label || t.nav.paletteName}
                        </span>
                      </div>
                    </div>

                    <div className="p-2">
                      {profile ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setProfileOpen(false)}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition hover:opacity-70"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            <UserRound size={16} />
                            <span className="truncate">{t.nav.myProfile}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setProfileOpen(false)}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition hover:opacity-70"
                            style={{ color: "var(--text-secondary)" }}
                          >
                            <Settings size={16} />
                            <span className="truncate">{t.nav.preferences}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-red-500 transition hover:bg-red-50"
                          >
                            <LogOut size={16} />
                            <span className="truncate">{t.nav.logout}</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate("/login");
                          }}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition hover:opacity-70"
                          style={{ color: "var(--accent)" }}
                        >
                          <UserRound size={16} />
                          <span className="truncate">{t.nav.signInPrompt}</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto min-h-[calc(100vh-82px)] max-w-[1440px] min-w-0 p-5 sm:p-8 lg:p-10">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <Outlet />
          </motion.div>
        </main>

        {/* Footer */}
        <footer
          className="border-t px-6 py-5 sm:px-8 lg:px-10"
          style={{
            borderColor: "var(--border)",
            color: "var(--text-muted)",
          }}
        >
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 text-xs sm:flex-row sm:items-center">
            <p className="break-words">{t.common.copyright}</p>
            <p className="break-words">{t.common.footerTagline}</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
