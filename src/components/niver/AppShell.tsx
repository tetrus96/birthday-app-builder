// src/components/niver/AppShell.tsx
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { Home, Plus, LogOut, Sun, Moon, Crown } from "lucide-react";
import type { ReactNode } from "react";
import { signOut } from "@/hooks/useSession";
import { useTheme } from "@/hooks/useTheme";

export function AppShell({ children }: { children: ReactNode }) {
  const { location } = useRouterState();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const isPlans = location.pathname === "/plans";
  const { theme, toggle } = useTheme();

  async function handleSignOut() {
    await signOut();
    navigate({ to: "/auth" });
  }

  return (
    <div className="min-h-screen bg-gradient-soft">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center group">
            <img
              src="/logo-niver.png"
              alt="Niver"
              className="h-12 w-auto transition-transform group-hover:scale-105"
            />
          </Link>

          <div className="flex items-center gap-1.5">
            {/* Planos no cabeçalho — só no desktop, onde a navegação
                inferior some (lg:hidden). No celular/tablet o acesso
                a Planos já existe na navegação inferior. */}
            <Link to="/plans" className={`hidden lg:inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2.5 text-base font-medium transition-colors ${isPlans ? "text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
              <Crown className="h-4 w-4" /> Planos
            </Link>

            {!isHome ? (
              <Link to="/" className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2.5 text-base text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <Home className="h-4 w-4" /> Festas
              </Link>
            ) : (
              <Link to="/event/new" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-gradient-primary px-4 py-2.5 text-base font-medium text-primary-foreground shadow-soft hover:shadow-glow transition-shadow">
                <Plus className="h-4 w-4" /> Nova
              </Link>
            )}

            <button
              onClick={toggle}
              title={theme === "dark" ? "Modo claro" : "Modo escuro"}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full p-2.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              onClick={handleSignOut}
              title="Sair"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 py-2.5 text-base text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-32 pt-6 sm:px-6 lg:pb-28">{children}</main>

      {/* Navegação inferior — só em telas de toque / até tablet: o app
          instalado (PWA) pode abrir com viewport largo no celular, então
          o limite é lg, não sm. Em desktop ela some. */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/90 backdrop-blur-xl lg:hidden">
        <div className="mx-auto grid max-w-5xl grid-cols-3 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
          <Link to="/" className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 text-base font-medium ${isHome ? "text-primary" : "text-muted-foreground"}`}>
            <Home className="h-6 w-6" /> Festas
          </Link>
          <Link to="/event/new" className="flex flex-col items-center gap-1 text-base font-medium text-muted-foreground">
            <span className="-mt-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow ring-4 ring-background">
              <Plus className="h-6 w-6" />
            </span>
            Nova festa
          </Link>
          <Link to="/plans" className={`flex flex-col items-center gap-1 rounded-2xl py-1.5 text-base font-medium ${isPlans ? "text-primary" : "text-muted-foreground"}`}>
            <Crown className="h-6 w-6" /> Planos
          </Link>
        </div>
      </nav>
    </div>
  );
}
