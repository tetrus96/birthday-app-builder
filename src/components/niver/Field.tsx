import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-2xl font-medium text-foreground lg:text-lg">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-2xl text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-input bg-card px-4 py-3 text-2xl shadow-sm outline-none ring-ring transition focus:border-primary focus:ring-2 lg:py-2.5 lg:text-base ${props.className ?? ""}`}
    />
  );
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-input bg-card px-4 py-3 text-2xl shadow-sm outline-none ring-ring transition focus:border-primary focus:ring-2 lg:py-2.5 lg:text-base ${props.className ?? ""}`}
    />
  );
}

export function Button({
  variant = "primary", className = "", ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const v: Record<string, string> = {
    primary: "bg-gradient-primary text-primary-foreground shadow-soft hover:shadow-glow",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    ghost: "bg-transparent text-foreground hover:bg-muted",
    danger: "bg-destructive text-destructive-foreground hover:opacity-90",
  };
  return (
    <button
      {...rest}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-3 text-xl font-medium transition active:scale-[0.98] disabled:opacity-50 lg:px-4 lg:py-2.5 lg:text-base ${v[variant]} ${className}`}
    />
  );
}
