import { type ReactNode } from "react";

export function StatCard({
  label, value, icon, hint, tone = "default",
}: {
  label: string; value: ReactNode; icon?: ReactNode; hint?: string;
  tone?: "default" | "success" | "warning" | "danger" | "primary";
}) {
  const tones: Record<string, string> = {
    default: "bg-card",
    primary: "bg-gradient-primary text-primary-foreground border-transparent",
    success: "bg-card border-l-4 border-l-success",
    warning: "bg-card border-l-4 border-l-warning",
    danger: "bg-card border-l-4 border-l-destructive",
  };
  return (
    <div className={`rounded-2xl border border-border/60 p-4 shadow-card ${tones[tone]}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-medium uppercase tracking-wider ${tone === "primary" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{label}</span>
        {icon && <span className={tone === "primary" ? "text-primary-foreground/90" : "text-primary"}>{icon}</span>}
      </div>
      <div className="mt-2 font-display text-3xl font-bold leading-none">{value}</div>
      {hint && <div className={`mt-1.5 text-[13px] leading-snug ${tone === "primary" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{hint}</div>}
    </div>
  );
}
