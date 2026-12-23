import { Globe } from "lucide-react";
import { useLanguage, type Locale } from "../../i18n";

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
}

export default function LanguageSwitcher({
  compact = false,
  className = "",
}: LanguageSwitcherProps) {
  const { locale, setLocale, languages, t } = useLanguage();

  const handleSelect = (code: Locale) => {
    setLocale(code);
  };

  return (
    <div
      role="group"
      aria-label={t.meta.selectLanguage}
      className={`inline-flex shrink-0 items-center rounded-xl border p-0.5 ${className}`}
      style={{
        backgroundColor: "var(--surface-secondary)",
        borderColor: "var(--border)",
      }}
    >
      {!compact && (
        <span
          className="hidden items-center px-2 text-xs sm:inline-flex"
          style={{ color: "var(--text-muted)" }}
          aria-hidden="true"
        >
          <Globe size={14} />
        </span>
      )}

      {languages.map((lang) => {
        const active = locale === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => handleSelect(lang.code)}
            aria-pressed={active}
            title={`${lang.englishLabel} (${lang.nativeLabel})`}
            className={`whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition sm:px-2.5 sm:text-xs ${
              active
                ? "shadow-sm"
                : "hover:opacity-80"
            }`}
            style={
              active
                ? {
                    backgroundColor: "var(--accent)",
                    color: "#FFFFFF",
                  }
                : {
                    color: "var(--text-secondary)",
                    backgroundColor: "transparent",
                  }
            }
          >
            <span className="sm:hidden">{lang.shortLabel}</span>
            <span className="hidden sm:inline">{lang.nativeLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
