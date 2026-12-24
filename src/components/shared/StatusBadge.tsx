import React from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import type { CompatibilityStatus } from "@/types";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: CompatibilityStatus;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function StatusBadge({ status, label, compact = false, className }: StatusBadgeProps) {
  const defaultLabels: Record<CompatibilityStatus, string> = {
    compatible: "Compatible",
    unknown: "Needs verification",
    incompatible: "Incompatible",
  };

  const styles: Record<CompatibilityStatus, string> = {
    compatible: "text-status-ok bg-status-ok-bg border-status-ok/30",
    unknown: "text-status-warn bg-status-warn-bg border-status-warn/30",
    incompatible: "text-status-error bg-status-error-bg border-status-error/30",
  };

  const Icon =
    status === "compatible"
      ? CheckCircle2
      : status === "unknown"
        ? AlertTriangle
        : XCircle;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[4px] border font-medium whitespace-nowrap",
        compact ? "px-1.5 py-0.5 text-[0.7rem]" : "px-2 py-0.5 text-xs",
        styles[status],
        className
      )}
    >
      <Icon className={compact ? "h-3 w-3 shrink-0" : "h-3.5 w-3.5 shrink-0"} aria-hidden="true" />
      <span>{label ?? defaultLabels[status]}</span>
    </span>
  );
}

export function InfoBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[4px] border border-status-info/30 bg-status-info-bg px-2 py-0.5 text-xs font-medium text-status-info whitespace-nowrap",
        className
      )}
    >
      <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
