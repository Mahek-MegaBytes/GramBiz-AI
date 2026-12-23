
import { useState, type FormEvent } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import axios from "axios";

import {
  Sprout,
  ShieldCheck,
  TrendingUp,
  Mail,
  LockKeyhole,
  ArrowRight,
  ArrowLeft,
  Sun,
  Moon,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import StarBorder from "../../components/StarBorder";
import { useTheme } from "../../context/ThemeContext";
import api from "../../services/api";

const smoothEase = [0.22, 1, 0.36, 1] as const;

const formVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 45,
    scale: 0.97,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -45,
    scale: 0.97,
  }),
};

const stackTransition = {
  type: "spring" as const,
  stiffness: 260,
  damping: 24,
};

interface ForgotPasswordFormProps {
  onBack: () => void;
  direction: number;
  isLight: boolean;
  theme: "light" | "dark";
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  message: string;
}

interface LoginLocationState {
  registeredEmail?: string;
  registrationSuccess?: boolean;
}

function ForgotPasswordForm({
  onBack,
  direction,
  isLight,
  theme,
}: ForgotPasswordFormProps) {
  return (
    <motion.form
      key="forgot-password"
      custom={direction}
      variants={formVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={stackTransition}
      onSubmit={(event) => event.preventDefault()}
      className="space-y-5"
    >
      <div>
        <label
          htmlFor="reset-email"
          className={`mb-2 block text-sm font-semibold ${
            isLight ? "text-[#25312B]" : "text-black"
          }`}
        >
          Registered Email Address
        </label>

        <div className="relative">
          <Mail
            className={`absolute left-4 top-3.5 ${
              isLight
                ? "text-slate-400"
                : "text-black/45"
            }`}
            size={18}
          />

          <input
            id="reset-email"
            type="email"
            required
            placeholder="Enter your registered email"
            autoComplete="email"
            className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#285943] focus:ring-2 focus:ring-[#285943]/15 ${
              isLight
                ? "border-slate-200 bg-white text-[#25312B] placeholder:text-slate-400"
                : "border-white/80 bg-white/65 text-black placeholder:text-black/35"
            }`}
          />
        </div>
      </div>

      <StarBorder
        color="#285943"
        trailColor="#8FAF91"
        duration={4}
        direction="clockwise"
        stars={1}
        trailLength={0.3}
        thickness={1}
        radius={12}
        glow={0.65}
        hover="lap"
        sparkle={false}
        clickPulse
        theme={theme}
        backgroundColor={
          isLight
            ? "rgba(40, 89, 67, 0.10)"
            : "rgba(40, 89, 67, 0.22)"
        }
        textColor="#25312B"
        borderColor="rgba(40, 89, 67, 0.55)"
        type="submit"
        className="w-full"
      >
        <span className="flex items-center justify-center gap-2 font-bold">
          Send Reset Instructions
          <ArrowRight size={17} />
        </span>
      </StarBorder>

      <button
        type="button"
        onClick={onBack}
        className="flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold text-[#D91D78] transition hover:text-[#285943]"
      >
        <ArrowLeft size={16} />
        Back to Login
      </button>
    </motion.form>
  );
}

export default function Login() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const registrationState =
    location.state as LoginLocationState | null;

  const isLight = theme === "light";

  const [forgotMode, setForgotMode] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState(1);

  const [email, setEmail] = useState(
    registrationState?.registeredEmail ?? ""
  );

  const [password, setPassword] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [registrationSuccess] = useState(
    Boolean(registrationState?.registrationSuccess)
  );

  const openForgotPassword = () => {
    setError("");
    setTransitionDirection(1);
    setForgotMode(true);
  };

  const backToLogin = () => {
    setError("");
    setTransitionDirection(-1);
    setForgotMode(false);
  };

  const handleLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await api.post<LoginResponse>(
        "/auth/login",
        {
          email: email.trim().toLowerCase(),
          password,
        }
      );

      const { access_token } = response.data;

      sessionStorage.setItem(
        "grambiz_access_token",
        access_token
      );

      // Clear registration state after successful login.
      navigate("/dashboard", {
        replace: true,
        state: null,
      });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const detail = err.response?.data?.detail;

        if (status === 401) {
          setError(
            "Incorrect email or password. Please try again."
          );
        } else if (status === 422) {
          setError(
            "Please enter a valid email address and password."
          );
        } else if (typeof detail === "string") {
          setError(detail);
        } else if (!err.response) {
          setError(
            "Unable to connect to the server. Please check that the backend is running."
          );
        } else {
          setError("Something went wrong. Please try again.");
        }
      } else {
        setError(
          "An unexpected error occurred. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = `w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#285943] focus:ring-2 focus:ring-[#285943]/15 ${
    isLight
      ? "border-slate-200 bg-white text-[#25312B] placeholder:text-slate-400"
      : "border-white/80 bg-white/65 text-black placeholder:text-black/35"
  }`;

  const labelClass = `mb-2 block text-sm font-semibold ${
    isLight ? "text-[#25312B]" : "text-black"
  }`;

  const iconClass = `absolute left-4 top-3.5 ${
    isLight ? "text-slate-400" : "text-black/45"
  }`;

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-300 lg:grid lg:h-screen lg:grid-cols-2 lg:overflow-y-hidden ${
        isLight
          ? "bg-white"
          : "bg-[#25312B]"
      }`}
    >
      {/* Branding Panel */}
      <motion.section
        initial={{ opacity: 0, x: -45 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.75, ease: smoothEase }}
        className={`relative hidden h-screen min-h-screen max-h-screen overflow-hidden p-12 transition-colors duration-300 lg:block xl:p-16 ${
          isLight
            ? "bg-white text-[#25312B]"
            : "bg-[#25312B] text-white"
        }`}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.8,
            delay: 0.2,
            ease: smoothEase,
          }}
          className={`absolute -right-32 top-20 h-96 w-96 rounded-full border-[55px] ${
            isLight
              ? "border-[#285943]/10"
              : "border-[#285943]/10"
          }`}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: 0.8,
            delay: 0.3,
            ease: smoothEase,
          }}
          className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full border-[55px] border-[#285943]/10"
        />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.2,
            ease: smoothEase,
          }}
          className="absolute left-12 top-12 z-10 xl:left-16 xl:top-16"
        >
          <Link to="/home" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#285943] text-white">
              <Sprout size={27} />
            </div>

            <div>
              <p className="text-xl font-bold">GramBiz AI</p>
              <p
                className={`text-xs ${
                  isLight
                    ? "text-slate-500"
                    : "text-white/50"
                }`}
              >
                Smart Business Advisory
              </p>
            </div>
          </Link>
        </motion.div>

        {/* Main Branding Content */}
        <motion.div
          initial={{ opacity: 0, x: -25, y: 15 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{
            duration: 0.75,
            delay: 0.25,
            ease: smoothEase,
          }}
          className="absolute left-12 right-12 top-1/2 z-10 w-auto max-w-xl -translate-y-1/2 xl:left-16 xl:right-16"
        >
          <div
            className={`mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${
              isLight
                ? "border-[#DFD8C8] bg-[#E9E3D5] text-[#D91D78]"
                : "border-[#8FAF91]/20 bg-[#285943]/10 text-[#8FAF91]"
            }`}
          >
            <ShieldCheck size={16} />
            Your business journey starts here
          </div>

          <h2 className="text-4xl font-bold leading-tight xl:text-5xl">
            Turn your business ideas into
            <span className="text-[#285943]">
              {" "}opportunities.
            </span>
          </h2>

          <p
            className={`mt-6 max-w-lg leading-7 ${
              isLight
                ? "text-slate-600"
                : "text-white/55"
            }`}
          >
            Explore business possibilities, understand financial options and
            discover support programmes through one intelligent platform.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-4">
            <div
              className={`rounded-2xl border p-5 transition-colors ${
                isLight
                  ? "border-[#DFD8C8] bg-[#E9E3D5]/70"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <TrendingUp
                className="mb-3 text-[#285943]"
                size={24}
              />

              <p className="font-semibold">Smarter decisions</p>

              <p
                className={`mt-1 text-sm ${
                  isLight
                    ? "text-slate-600"
                    : "text-white/50"
                }`}
              >
                Plan your next business move.
              </p>
            </div>

            <div
              className={`rounded-2xl border p-5 transition-colors ${
                isLight
                  ? "border-[#DFD8C8] bg-[#E9E3D5]/70"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <ShieldCheck
                className="mb-3 text-[#285943]"
                size={24}
              />

              <p className="font-semibold">One platform</p>

              <p
                className={`mt-1 text-sm ${
                  isLight
                    ? "text-slate-600"
                    : "text-white/50"
                }`}
              >
                Business and financial insights.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Copyright */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: 0.65,
            ease: smoothEase,
          }}
          className={`absolute bottom-12 left-12 z-10 text-xs xl:bottom-16 xl:left-16 ${
            isLight
              ? "text-slate-400"
              : "text-white/35"
          }`}
        >
          © 2026 GramBiz AI. All rights reserved.
        </motion.p>
      </motion.section>

      {/* Form Panel */}
      <section
        className={`relative flex min-h-screen flex-col items-center justify-center px-5 py-16 transition-colors duration-300 sm:px-10 ${
          isLight
            ? "bg-white"
            : "bg-[#25312B]"
        }`}
      >
        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
          title={`Switch to ${isLight ? "dark" : "light"} theme`}
          className={`absolute right-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-xl border transition sm:right-8 sm:top-8 ${
            isLight
              ? "border-slate-200 bg-white text-[#25312B] hover:bg-slate-100"
              : "border-white/15 bg-white/5 text-white hover:bg-white/10"
          }`}
        >
          {isLight ? <Moon size={19} /> : <Sun size={19} />}
        </button>

        {/* Mobile Logo */}
        <motion.div
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.15,
            ease: smoothEase,
          }}
          className="mb-8 flex w-full max-w-md items-center gap-3 lg:hidden"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#285943] text-white">
            <Sprout size={25} />
          </div>

          <div>
            <p
              className={`text-lg font-bold ${
                isLight
                  ? "text-[#25312B]"
                  : "text-white"
              }`}
            >
              GramBiz AI
            </p>

            <p
              className={`text-xs ${
                isLight
                  ? "text-slate-500"
                  : "text-white/50"
              }`}
            >
              Smart Business Advisory
            </p>
          </div>
        </motion.div>

        {/* Form Content */}
        <motion.div
          initial={{ opacity: 0, x: 45 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.75,
            delay: 0.1,
            ease: smoothEase,
          }}
          className="w-full max-w-md"
        >
          <div
            className={`rounded-3xl border p-6 shadow-2xl transition-colors duration-300 sm:p-8 ${
              isLight
                ? "border-[#DFD8C8] bg-white shadow-slate-900/10"
                : "border-white/30 bg-[#FCE7F3] shadow-black/20"
            }`}
          >
            <div className="mb-8">
              <p className="mb-2 text-sm font-bold tracking-wider text-[#285943]">
                GRAMBIZ AI ACCOUNT
              </p>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={forgotMode ? "forgot-heading" : "login-heading"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <h1
                    className={`text-3xl font-bold tracking-tight ${
                      isLight
                        ? "text-[#25312B]"
                        : "text-black"
                    }`}
                  >
                    {forgotMode
                      ? "Forgot Password?"
                      : "Welcome Back"}
                  </h1>

                  <p
                    className={`mt-2 text-sm leading-6 ${
                      isLight
                        ? "text-slate-600"
                        : "text-black/60"
                    }`}
                  >
                    {forgotMode
                      ? "Enter your registered email address to receive password reset instructions."
                      : "Login to your GramBiz AI account and continue exploring smarter business opportunities."}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Registration Success */}
            {registrationSuccess && !forgotMode && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
              >
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0"
                />

                <div>
                  <p className="font-semibold">
                    Account created successfully!
                  </p>

                  <p className="mt-1 text-xs">
                    Your registered email has been filled in.
                    Enter your password to log in.
                  </p>
                </div>
              </div>
            )}

            <AnimatePresence
              mode="wait"
              initial={false}
              custom={transitionDirection}
            >
              {forgotMode ? (
                <ForgotPasswordForm
                  key="forgot-form"
                  onBack={backToLogin}
                  direction={transitionDirection}
                  isLight={isLight}
                  theme={theme}
                />
              ) : (
                <motion.form
                  key="login-form"
                  custom={transitionDirection}
                  variants={formVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={stackTransition}
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  <div>
                    <label
                      htmlFor="login-email"
                      className={labelClass}
                    >
                      Email Address
                    </label>

                    <div className="relative">
                      <Mail
                        className={iconClass}
                        size={18}
                      />

                      <input
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setError("");
                        }}
                        required
                        disabled={isSubmitting}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className={labelClass}
                    >
                      Password
                    </label>

                    <div className="relative">
                      <LockKeyhole
                        className={iconClass}
                        size={18}
                      />

                      <input
                        id="login-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          setError("");
                        }}
                        required
                        disabled={isSubmitting}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                      <AlertCircle
                        size={18}
                        className="mt-0.5 shrink-0"
                      />

                      <span>{error}</span>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={openForgotPassword}
                      disabled={isSubmitting}
                      className="text-sm font-semibold text-[#D91D78] transition hover:text-[#285943]"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  <StarBorder
                    color="#285943"
                    trailColor="#8FAF91"
                    duration={4}
                    direction="clockwise"
                    stars={1}
                    trailLength={0.3}
                    thickness={1}
                    radius={12}
                    glow={0.65}
                    hover="lap"
                    sparkle={false}
                    clickPulse
                    theme={theme}
                    backgroundColor={
                      isLight
                        ? "rgba(40, 89, 67, 0.10)"
                        : "rgba(40, 89, 67, 0.22)"
                    }
                    textColor="#25312B"
                    borderColor="rgba(40, 89, 67, 0.55)"
                    type="submit"
                    className="w-full"
                  >
                    <span className="flex items-center justify-center gap-2 font-bold">
                      {isSubmitting ? (
                        <>
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                          Signing in...
                        </>
                      ) : (
                        <>
                          Login to Account
                          <ArrowRight size={17} />
                        </>
                      )}
                    </span>
                  </StarBorder>
                </motion.form>
              )}
            </AnimatePresence>

            <p
              className={`mt-5 text-center text-xs ${
                isLight
                  ? "text-slate-400"
                  : "text-black/40"
              }`}
            >
              Secure authentication powered by GramBiz AI.
            </p>
          </div>

          {/* Static Footer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.45,
              ease: smoothEase,
            }}
            className={`mt-6 text-center text-sm ${
              isLight
                ? "text-slate-600"
                : "text-white/65"
            }`}
          >
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-[#285943] transition hover:text-[#1F4735]"
            >
              Create Account
            </Link>
          </motion.div>

          {/* Welcome Link */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.55,
              ease: smoothEase,
            }}
            className="mt-8 text-center"
          >
            <Link
              to="/"
              className={`text-sm transition hover:text-[#285943] ${
                isLight
                  ? "text-slate-500"
                  : "text-white/45"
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
