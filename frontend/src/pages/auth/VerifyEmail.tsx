
import { Link } from "react-router-dom";
import { MailCheck, ArrowRight } from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";
import { useTheme } from "../../context/ThemeContext";

export default function VerifyEmail() {
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <AuthLayout
      title="Verify your email"
      description="Enter the verification code displayed in this email verification preview."
      footer={
        <>
          Already verified?{" "}
          <Link
            to="/login"
            className={`font-semibold transition ${
              isLight
                ? "text-[#285943] hover:text-[#D91678]"
                : "text-[#8FAF91] hover:text-white"
            }`}
          >
            Go to Login
          </Link>
        </>
      }
    >
      {/* Verification Icon */}
      <div
        className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${
          isLight
            ? "bg-pink-100 text-[#285943]"
            : "bg-[#285943]/15 text-[#8FAF91]"
        }`}
      >
        <MailCheck size={28} />
      </div>

      {/* Information Panel */}
      <div
        className={`mb-6 rounded-xl border p-4 ${
          isLight
            ? "border-[#DFD8C8] bg-[#E9E3D5]"
            : "border-white/10 bg-white/10"
        }`}
      >
        <p
          className={`text-sm ${
            isLight ? "text-slate-700" : "text-black/70"
          }`}
        >
          A verification code would be sent to your registered email address.
        </p>

        <p
          className={`mt-1 text-xs ${
            isLight ? "text-slate-500" : "text-black/40"
          }`}
        >
          Example: user@example.com
        </p>
      </div>

      {/* Verification Form */}
      <form
        onSubmit={(event) => event.preventDefault()}
        className="space-y-5"
      >
        <div>
          <label
            className={`mb-3 block text-sm font-semibold ${
              isLight ? "text-[#25312B]" : "text-black"
            }`}
          >
            Verification Code
          </label>

          <div className="grid grid-cols-6 gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <input
                key={index}
                type="text"
                maxLength={1}
                inputMode="numeric"
                aria-label={`Verification digit ${index + 1}`}
                className={`h-12 min-w-0 rounded-xl border text-center text-lg font-bold outline-none transition-all duration-200 ${
                  isLight
                    ? "border-slate-200 bg-white text-[#25312B] focus:border-[#285943] focus:ring-4 focus:ring-[#285943]/10"
                    : "border-slate-300 bg-white/80 text-black focus:border-[#285943] focus:ring-4 focus:ring-[#285943]/10"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Verify Button */}
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#285943] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#285943]/20 transition-all duration-200 hover:bg-[#1F4735] hover:shadow-[#285943]/30 active:scale-[0.98]"
        >
          Verify Email
          <ArrowRight size={17} />
        </button>
      </form>

      <p
        className={`mt-5 text-center text-xs ${
          isLight ? "text-slate-400" : "text-black/40"
        }`}
      >
        Verification and resend actions are not connected.
      </p>
    </AuthLayout>
  );
}
