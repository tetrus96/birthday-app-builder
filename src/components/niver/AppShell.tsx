// src/components/niver/AppShell.tsx
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { Home, Plus, LogOut, Sun, Moon } from "lucide-react";
import type { ReactNode } from "react";
import { signOut } from "@/hooks/useSession";
import { useTheme } from "@/hooks/useTheme";

export function AppShell({ children }: { children: ReactNode }) {
  const { location } = useRouterState();
  const navigate = useNavigate();
  const isHome = location.pathname === "/app";
  const { theme, toggle } = useTheme();

  async function handleSignOut() {
    await signOut();
    navigate({ to: "/auth" });
  }

  return (
    <div className="min-h-screen bg-gradient-soft">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/app" className="flex items-center group">
            <img
              src="/logo-niver.png"
              alt="Niver"
              className="h-10 w-auto transition-transform group-hover:scale-105"
            />
          </Link>

          <div className="flex items-center gap-2">
            {!isHome ? (
              <Link to="/app" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <Home className="h-4 w-4" /> Festas
              </Link>
            ) : (
              <Link to="/event/new" className="inline-flex items-center gap-1.5 rounded-full bg-gradient-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground shadow-soft hover:shadow-glow transition-shadow">
                <Plus className="h-4 w-4" /> Nova
              </Link>
            )}

            <button
              onClick={toggle}
              title={theme === "dark" ? "Modo claro" : "Modo escuro"}
              className="inline-flex items-center justify-center rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              onClick={handleSignOut}
              title="Sair"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6">{children}</main>
    </div>
  );
}