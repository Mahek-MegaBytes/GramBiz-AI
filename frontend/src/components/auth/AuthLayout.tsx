
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Sprout,
  ShieldCheck,
  TrendingUp,
  Sun,
  Moon,
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

const smoothEase = [0.22, 1, 0.36, 1] as const;

export default function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <div
      className={`min-h-screen transition-colors duration-300 lg:grid lg:grid-cols-2 ${
        isLight ? "bg-white text-[#25312B]" : "bg-[#25312B] text-white"
      }`}
    >
      {/* Branding Panel */}
      <motion.section
        initial={{ opacity: 0, x: -45 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.75, ease: smoothEase }}
        className={`relative hidden min-h-screen overflow-hidden p-12 transition-colors duration-300 lg:flex lg:flex-col lg:justify-between xl:p-16 ${
          isLight
            ? "bg-white text-[#25312B]"
            : "bg-[#25312B] text-white"
        }`}
      >
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full border-[55px] border-[#285943]/10" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full border-[55px] border-[#285943]/10" />

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2, ease: smoothEase }}
        >
          <Link to="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#285943] text-white">
              <Sprout size={27} />
            </div>
            <div>
              <p className="text-xl font-bold">GramBiz AI</p>
              <p
                className={`text-xs ${
                  isLight ? "text-slate-500" : "text-white/50"
                }`}
              >
                Smart Business Advisory
              </p>
            </div>
          </Link>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.13,
                delayChildren: 0.25,
              },
            },
          }}
          className="relative z-10 max-w-xl"
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 25 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.65, ease: smoothEase }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#8FAF91]/20 bg-[#285943]/10 px-4 py-2 text-sm text-[#285943]"
          >
            <ShieldCheck size={16} />
            Your business journey starts here
          </motion.div>

          <motion.h2
            variants={{
              hidden: { opacity: 0, y: 25 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.65, ease: smoothEase }}
            className="text-4xl font-bold leading-tight xl:text-5xl"
          >
            Turn your business ideas into
            <span className="text-[#285943]"> opportunities.</span>
          </motion.h2>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 25 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.65, ease: smoothEase }}
            className={`mt-6 max-w-lg leading-7 ${
              isLight ? "text-slate-600" : "text-white/55"
            }`}
          >
            Explore business possibilities, understand financial options and
            discover support programmes through one intelligent platform.
          </motion.p>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.7, ease: smoothEase }}
            className="mt-12 grid grid-cols-2 gap-4"
          >
            <div
              className={`rounded-2xl border p-5 ${
                isLight
                  ? "border-[#DFD8C8] bg-[#E9E3D5]"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <TrendingUp className="mb-3 text-[#285943]" size={24} />
              <p className="font-semibold">Smarter decisions</p>
              <p
                className={`mt-1 text-sm ${
                  isLight ? "text-slate-600" : "text-white/50"
                }`}
              >
                Plan your next business move.
              </p>
            </div>

            <div
              className={`rounded-2xl border p-5 ${
                isLight
                  ? "border-[#DFD8C8] bg-[#E9E3D5]"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <ShieldCheck className="mb-3 text-[#285943]" size={24} />
              <p className="font-semibold">One platform</p>
              <p
                className={`mt-1 text-sm ${
                  isLight ? "text-slate-600" : "text-white/50"
                }`}
              >
                Business and financial insights.
              </p>
            </div>
          </motion.div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.65, ease: smoothEase }}
          className={`relative z-10 text-xs ${
            isLight ? "text-slate-400" : "text-white/35"
          }`}
        >
          © 2026 GramBiz AI. All rights reserved.
        </motion.p>
      </motion.section>

      {/* Form Panel */}
      <section
        className={`relative flex min-h-screen flex-col items-center justify-center px-5 py-10 transition-colors duration-300 sm:px-10 ${
          isLight ? "bg-white" : "bg-[#25312B]"
        }`}
      >
        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
          title={`Switch to ${isLight ? "dark" : "light"} theme`}
          className={`absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 sm:right-8 sm:top-8 ${
            isLight
              ? "border-[#DFD8C8] bg-[#E9E3D5] text-[#25312B] hover:bg-pink-100"
              : "border-white/10 bg-white/5 text-white hover:bg-white/10"
          }`}
        >
          {isLight ? <Moon size={19} /> : <Sun size={19} />}
        </button>

        <motion.div
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15, ease: smoothEase }}
          className="mb-8 flex w-full max-w-md items-center gap-3 lg:hidden"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#285943] text-white">
            <Sprout size={25} />
          </div>
          <div>
            <p
              className={`text-lg font-bold ${
                isLight ? "text-[#25312B]" : "text-white"
              }`}
            >
              GramBiz AI
            </p>
            <p
              className={`text-xs ${
                isLight ? "text-slate-500" : "text-white/50"
              }`}
            >
              Smart Business Advisory
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 45 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, delay: 0.1, ease: smoothEase }}
          className="w-full max-w-md"
        >
          <motion.div
            layout
            transition={{
              layout: {
                duration: 0.45,
                ease: smoothEase,
              },
            }}
            className={`rounded-3xl border p-6 shadow-2xl transition-colors duration-300 sm:p-8 ${
              isLight
                ? "border-[#DFD8C8] bg-white shadow-slate-200/60"
                : "border-white/30 bg-[#FCE7F3] shadow-black/20"
            }`}
          >
            <div className="mb-8">
              <p className="mb-2 text-sm font-bold tracking-wider text-[#285943]">
                GRAMBIZ AI ACCOUNT
              </p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <h1
                    className={`text-3xl font-bold tracking-tight ${
                      isLight ? "text-[#25312B]" : "text-black"
                    }`}
                  >
                    {title}
                  </h1>
                  <p
                    className={`mt-2 text-sm leading-6 ${
                      isLight ? "text-slate-600" : "text-black/60"
                    }`}
                  >
                    {description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {children}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45, ease: smoothEase }}
            className={`mt-6 text-center text-sm ${
              isLight ? "text-slate-600" : "text-white/65"
            }`}
          >
            {footer}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: smoothEase }}
            className="mt-8 text-center"
          >
            <Link
              to="/"
              className={`text-sm transition hover:text-[#285943] ${
                isLight ? "text-slate-500" : "text-white/45"
              }`}
            >
              ← Back to welcome screen
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
