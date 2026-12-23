
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  LockKeyhole,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import axios from "axios";

import { useTheme } from "../../context/ThemeContext";
import AuthLayout from "../../components/auth/AuthLayout";
import StarBorder from "../../components/StarBorder";
import api from "../../services/api";

interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirm: string;
}

interface RegisterResponse {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  message: string;
}

const initialForm: RegisterFormData = {
  name: "",
  email: "",
  password: "",
  confirm: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const passwordPattern =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,128}$/;

export default function Register() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const isLight = theme === "light";

  const [form, setForm] = useState<RegisterFormData>(initialForm);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fullName = form.name.trim();
  const normalizedEmail = form.email.trim().toLowerCase();

  const isFormValid =
    fullName.length >= 2 &&
    fullName.length <= 120 &&
    emailPattern.test(normalizedEmail) &&
    passwordPattern.test(form.password) &&
    form.password === form.confirm &&
    acceptedTerms;

  const handleChange = (
    field: keyof RegisterFormData,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  };

  const handleRegister = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isSubmitting || !isFormValid) return;

    setError("");
    setIsSubmitting(true);

    try {
      await api.post<RegisterResponse>("/auth/register", {
        full_name: fullName,
        email: normalizedEmail,
        password: form.password,
      });

      navigate("/login", {
        replace: true,
        state: {
          registeredEmail: normalizedEmail,
          registrationSuccess: true,
        },
      });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        const detail = err.response?.data?.detail;

        if (status === 409) {
          setError(
            "This email is already registered. Please try with another email."
          );
        } else if (status === 422) {
          setError(
            typeof detail === "string"
              ? detail
              : "Please check your information and password requirements."
          );
        } else if (typeof detail === "string") {
          setError(detail);
        } else if (!err.response) {
          setError(
            "Unable to connect to GramBiz AI. Please check that the backend is running."
          );
        } else {
          setError("Registration failed. Please try again.");
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fields = [
    {
      id: "name" as const,
      label: "Full Name",
      icon: UserRound,
      type: "text",
      placeholder: "Enter your full name",
      autoComplete: "name",
    },
    {
      id: "email" as const,
      label: "Email Address",
      icon: Mail,
      type: "email",
      placeholder: "you@example.com",
      autoComplete: "email",
    },
    {
      id: "password" as const,
      label: "Password",
      icon: LockKeyhole,
      type: "password",
      placeholder: "Create a strong password",
      autoComplete: "new-password",
    },
    {
      id: "confirm" as const,
      label: "Confirm Password",
      icon: LockKeyhole,
      type: "password",
      placeholder: "Confirm your password",
      autoComplete: "new-password",
    },
  ];

  return (
    <AuthLayout
      title="Create your account"
      description="Join GramBiz AI and explore smarter ways to plan your business."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className={`font-bold transition ${
              isLight
                ? "text-[#285943] hover:text-[#D91678]"
                : "text-[#8FAF91] hover:text-white"
            }`}
          >
            Login here
          </Link>
        </>
      }
    >
      <form
        onSubmit={handleRegister}
        className="space-y-4"
        noValidate
      >
        {fields.map((field) => {
          const Icon = field.icon;

          return (
            <div key={field.id}>
              <label
                htmlFor={field.id}
                className={`mb-2 block text-sm font-semibold ${
                  isLight ? "text-[#25312B]" : "text-black"
                }`}
              >
                {field.label}
              </label>

              <div className="relative">
                <Icon
                  className={`absolute left-4 top-3.5 ${
                    isLight
                      ? "text-slate-400"
                      : "text-black/45"
                  }`}
                  size={18}
                />

                <input
                  id={field.id}
                  name={field.id}
                  type={field.type}
                  value={form[field.id]}
                  onChange={(event) =>
                    handleChange(field.id, event.target.value)
                  }
                  placeholder={field.placeholder}
                  autoComplete={field.autoComplete}
                  required
                  maxLength={
                    field.id === "name"
                      ? 120
                      : field.id === "password" ||
                          field.id === "confirm"
                        ? 128
                        : 254
                  }
                  aria-invalid={
                    field.id === "email"
                      ? form.email.length > 0 &&
                        !emailPattern.test(normalizedEmail)
                      : field.id === "password"
                        ? form.password.length > 0 &&
                          !passwordPattern.test(form.password)
                        : field.id === "confirm"
                          ? form.confirm.length > 0 &&
                            form.confirm !== form.password
                          : undefined
                  }
                  className={`w-full rounded-xl border py-3 pl-11 pr-4 text-sm outline-none transition-all duration-200 ${
                    isLight
                      ? "border-slate-200 bg-white text-[#25312B] placeholder:text-slate-400 focus:border-[#285943] focus:ring-2 focus:ring-[#285943]/10"
                      : "border-white/80 bg-white/65 text-black placeholder:text-black/35 focus:border-white/80"
                  }`}
                />
              </div>

              {field.id === "email" &&
                form.email.length > 0 &&
                !emailPattern.test(normalizedEmail) && (
                  <p className="mt-2 text-xs text-red-600">
                    Please enter a valid email address.
                  </p>
                )}

              {field.id === "password" && (
                <p
                  className={`mt-2 text-xs ${
                    isLight
                      ? "text-slate-500"
                      : "text-black/55"
                  }`}
                >
                  Use 8–128 characters, including uppercase,
                  lowercase, a number and a special character.
                </p>
              )}

              {field.id === "password" &&
                form.password.length > 0 && (
                  <p
                    className={`mt-1 text-xs ${
                      passwordPattern.test(form.password)
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {passwordPattern.test(form.password)
                      ? "Password meets all requirements."
                      : "Password does not meet all requirements."}
                  </p>
                )}

              {field.id === "confirm" &&
                form.confirm.length > 0 &&
                form.confirm !== form.password && (
                  <p className="mt-2 text-xs text-red-600">
                    Passwords do not match.
                  </p>
                )}
            </div>
          );
        })}

        {/* Terms and Privacy Policy */}
        <div className="flex items-start gap-2 pt-1">
          <input
            id="terms"
            name="terms"
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => {
              setAcceptedTerms(event.target.checked);
              setError("");
            }}
            className="mt-1 h-4 w-4 cursor-pointer accent-[#285943]"
          />

          <label
            htmlFor="terms"
            className={`cursor-pointer text-xs leading-5 ${
              isLight
                ? "text-slate-600"
                : "text-black/60"
            }`}
          >
            I agree to the Terms of Service and Privacy Policy.
          </label>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
              isLight
                ? "border-red-200 bg-red-50 text-red-600"
                : "border-red-300/30 bg-red-500/10 text-red-600"
            }`}
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />
            <span>{error}</span>
          </div>
        )}

        {/* Create Account */}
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
          className={`w-full ${
            !isFormValid || isSubmitting
              ? "pointer-events-none cursor-not-allowed opacity-45"
              : ""
          }`}
        >
          <span className="flex items-center justify-center gap-2 font-bold">
            {isSubmitting ? (
              <>
                Creating Account
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              </>
            ) : (
              <>
                Create Account
                <ArrowRight size={17} />
              </>
            )}
          </span>
        </StarBorder>
      </form>

      <p
        className={`mt-5 text-center text-xs ${
          isLight
            ? "text-slate-400"
            : "text-black/40"
        }`}
      >
        <CheckCircle2 size={13} className="mr-1 inline" />
        Secure account registration powered by GramBiz AI.
      </p>
    </AuthLayout>
  );
}
