export function LimitBar({ label, used, limit }: { label: string; used: number; limit: number }) {
  const pct = limit ? Math.min(100, (used / limit) * 100) : 0;
  const over = limit > 0 && used > limit;
  const tone = !limit ? "muted" : over ? "danger" : pct >= 80 ? "warning" : "success";
  const colors: Record<string, string> = {
    muted: "bg-muted-foreground/30",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-destructive",
  };
  const labels: Record<string, string> = {
    muted: "Sem limite definido",
    success: "Dentro do limite",
    warning: "Atenção: próximo do limite",
    danger: `Excedido em ${used - limit}`,
  };
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-card">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="font-display text-[15px] font-semibold">{label}</h4>
        <span className="text-[15px] tabular-nums text-muted-foreground">
          <strong className="text-foreground">{used}</strong> / {limit || "∞"}
        </span>
      </div>
      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full transition-all ${colors[tone]}`} style={{ width: `${limit ? pct : 0}%` }} />
      </div>
      <p className={`mt-2 text-[13px] ${tone === "danger" ? "text-destructive font-medium" : tone === "warning" ? "text-warning font-medium" : "text-muted-foreground"}`}>
        {labels[tone]}
      </p>
    </div>
  );
}
