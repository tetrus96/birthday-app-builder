import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { PartyPopper, Home, Plus, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { signOut } from "@/hooks/useSession";

export function AppShell({ children }: { children: ReactNode }) {
  const { location } = useRouterState();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  async function handleSignOut() {
    await signOut();
    navigate({ to: "/auth" });
  }

  return (
    <div className="min-h-screen bg-gradient-soft">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow transition-transform group-hover:scale-105">
              <PartyPopper className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg font-bold tracking-tight">Niver</div>
              <div className="text-[11px] text-muted-foreground -mt-0.5">Planeje sem estresse</div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {!isHome ? (
              <Link to="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <Home className="h-4 w-4" /> Festas
              </Link>
            ) : (
              <Link to="/event/new" className="inline-flex items-center gap-1.5 rounded-full bg-gradient-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground shadow-soft hover:shadow-glow transition-shadow">
                <Plus className="h-4 w-4" /> Nova
              </Link>
            )}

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