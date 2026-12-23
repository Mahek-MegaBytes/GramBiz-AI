
import { Link } from "react-router-dom";
import { Mail, ArrowRight, KeyRound } from "lucide-react";
import AuthLayout from "../../components/auth/AuthLayout";

export default function ForgotPassword() {
  return (
    <AuthLayout
      title="Forgot password?"
      description="Enter your registered email address to view the password recovery experience."
      footer={
        <>
          Remember your password?{" "}
          <Link to="/login" className="font-semibold text-orange-600">
            Back to Login
          </Link>
        </>
      }
    >
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
        <KeyRound size={27} />
      </div>

      <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
        <div>
          <label htmlFor="recovery-email" className="mb-2 block text-sm font-semibold text-slate-700">
            Registered Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-4 top-3.5 text-slate-400" size={18} />
            <input
              id="recovery-email"
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10"
            />
          </div>
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Continue <ArrowRight size={17} />
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-400">
        Frontend preview. No recovery email will be sent.
      </p>
    </AuthLayout>
  );
}
