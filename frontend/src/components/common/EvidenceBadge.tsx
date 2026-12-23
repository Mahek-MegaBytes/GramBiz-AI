import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Globe,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useLanguage } from "../../i18n";
import type { EvidenceStatus } from "../../types/advisory";

interface EvidenceBadgeProps {
  status: EvidenceStatus;
  className?: string;
}

const STYLE_MAP: Record<
  EvidenceStatus,
  { classes: string; Icon: typeof CheckCircle2 }
> = {
  verified: {
    classes:
      "border-[#8FAF91]/60 bg-[#EAF1EA] text-[#285943] dark:border-[#8FAF91]/40 dark:bg-[#213428] dark:text-[#A9C7AB]",
    Icon: CheckCircle2,
  },
  third_party: {
    classes:
      "border-[#8FAF91]/50 bg-[#E9E3D5]/70 text-[#25312B] dark:border-[#314239] dark:bg-[#23312A] dark:text-[#E9E3D5]",
    Icon: Globe,
  },
  estimate: {
    classes:
      "border-[#C87952]/50 bg-[#F7ECE5] text-[#8F4F2F] dark:border-[#C87952]/40 dark:bg-[#382820] dark:text-[#E4A786]",
    Icon: AlertCircle,
  },
  ai_hypothesis: {
    classes:
      "border-[#C87952]/45 bg-[#F7ECE5]/80 text-[#9A5635] dark:border-[#D48C67]/40 dark:bg-[#34261E] dark:text-[#E6BA9F]",
    Icon: Sparkles,
  },
  user_provided: {
    classes:
      "border-[#8FAF91]/55 bg-[#E6EEE7] text-[#285943] dark:border-[#5D9478]/40 dark:bg-[#22382D] dark:text-[#BFD4C1]",
    Icon: UserCheck,
  },
  requires_verification: {
    classes:
      "border-[#DFD8C8] bg-[#EFEAE0] text-[#4C5A52] dark:border-[#314239] dark:bg-[#23312A] dark:text-[#CFD7CF]",
    Icon: ClipboardList,
  },
};

export default function EvidenceBadge({ status, className = "" }: EvidenceBadgeProps) {
  const { t } = useLanguage();
  const cfg = STYLE_MAP[status] ?? STYLE_MAP.requires_verification;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${cfg.classes} ${className}`}
    >
      <Icon size={12} className="shrink-0" />
      <span>{t.evidence[status]}</span>
    </span>
  );
}
