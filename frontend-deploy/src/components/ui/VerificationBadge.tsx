import { BadgeCheck, Clock } from "lucide-react";

export function VerificationBadge({ status }: { status: string }) {
  const isVerified = status === "verified";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
        isVerified
          ? "bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60 dark:text-emerald-300"
          : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
      }`}
    >
      {isVerified ? <BadgeCheck className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
      {status.replace("_", " ")}
    </span>
  );
}
