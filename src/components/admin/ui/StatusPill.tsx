import type { ReactElement } from "react";

export type StatusTone = "success" | "neutral" | "warning" | "danger" | "info";

const TONE_CLASSES: Record<StatusTone, string> = {
  success: "border-emerald-300 bg-emerald-50 text-emerald-800",
  neutral: "border-[#E8D8C3] bg-[#F8F4ED] text-[#806B56]",
  warning: "border-amber-300 bg-amber-50 text-amber-800",
  danger: "border-red-300 bg-red-50 text-red-800",
  info: "border-sky-300 bg-sky-50 text-sky-800",
};

interface StatusPillProps {
  label: string;
  tone: StatusTone;
}

/**
 * Small colored label for a status.
 *
 * @param props - Component props.
 * @returns The pill.
 */
export function StatusPill({ label, tone }: StatusPillProps): ReactElement {
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}