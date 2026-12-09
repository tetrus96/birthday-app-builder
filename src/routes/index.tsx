// src/routes/index.tsx
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";
import { useNiverStore } from "@/store/niver-store";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";
import { AuthGuard } from "@/components/niver/AuthGuard";
import { AppShell } from "@/components/niver/AppShell";
import { Calendar, MapPin, Plus, Users, Baby, Gift, PartyPopper, Sparkles } from "lucide-react";
import { format, parseISO, isValid, differenceInCalendarDays } from "date-fns";
import { ptBR } from "date-fns/locale";

export const Route = createFileRoute("/")({ component: () => <AuthGuard><Index /></AuthGuard> });

// ── Tipo do resumo agregado vindo da RPC get_my_events_summary ──────────────
type EventSummary = {
  confirmed_adults: number;
  confirmed_children: number;
  total_gifts: number;
};

// ── Hook: verifica crédito e decide para onde ir ──────────────────────────────
function useCreateFestaBtnHandler() {
  const session = useSession();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  const handleClick = useCallback(async () => {
    if (session.status !== "authenticated" || !session.user?.id) {
      navigate({ to: "/auth" });
      return;
    }

    setChecking(true);
    try {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("plan, events_remaining, valid_until")
        .eq("user_id", session.user.id)
        .single();

      if (error || !data) {
        navigate({ to: "/plans" });
        return;
      }

      // Anual: verifica validade
      if (data.plan === "annual") {
        const valid = data.valid_until && new Date(data.valid_until) > new Date();
        navigate({ to: valid ? "/event/new" : "/plans" });
        return;
      }

      // Free / single: verifica créditos
      const hasCredit = typeof data.events_remaining === "number" && data.events_remaining > 0;
      navigate({ to: hasCredit ? "/event/new" : "/plans" });
    } finally {
      setChecking(false);
    }
  }, [session, navigate]);

  return { handleClick, checking };
}

// ── Hook: carrega o resumo agregado (totais por evento) ─────────────────────
// Substitui o cálculo via getEventMetrics na listagem, que dependia de
// guests/children já estarem no store (só populados dentro de cada evento).
function useEventsSummary(enabled: boolean) {
  const [summaries, setSummaries] = useState<Record<string, EventSummary>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    async function load() {
      const { data, error } = await supabase.rpc("get_my_events_summary");
      if (!active) return;

      if (error) {
        console.error("Erro ao carregar resumo das festas:", error);
        setLoaded(true);
        return;
      }

      const map: Record<string, EventSummary> = {};
      for (const row of data ?? []) {
        map[row.event_id] = {
          confirmed_adults: row.confirmed_adults,
          confirmed_children: row.confirmed_children,
          total_gifts: row.total_gifts,
        };
      }
      setSummaries(map);
      setLoaded(true);
    }

    load();
    return () => { active = false; };
  }, [enabled]);

  return { summaries, loaded };
}

function Index() {
  const session = useSession();
  const loadAll = useNiverStore((s) => s.loadAll);
  const events = useNiverStore((s) => s.events);
  const { handleClick, checking } = useCreateFestaBtnHandler();

  const loaded = useRef(false);
  const isAuthed = session.status === "authenticated";

  useEffect(() => {
    if (isAuthed && !loaded.current) {
      loaded.current = true;
      loadAll();
    }
    if (session.status === "unauthenticated") {
      loaded.current = false;
    }
  }, [session.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const { summaries, loaded: summariesLoaded } = useEventsSummary(isAuthed);

  // Totais para a faixa de resumo: confirmados e lembranças de todas as festas
  const totalConfirmed = Object.values(summaries).reduce((acc, s) => acc + s.confirmed_adults + s.confirmed_children, 0);
  const totalGifts = Object.values(summaries).reduce((acc, s) => acc + s.total_gifts, 0);
  const upcomingCount = events.filter((e) => e.date && isValid(parseISO(e.date)) && differenceInCalendarDays(parseISO(e.date), new Date()) >= 0).length;

  return (
    <AppShell>
      {events.length === 0 ? (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-festive p-8 text-primary-foreground shadow-glow sm:p-12">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-12 -left-8 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" /> Bem-vindo ao Niver
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">
              Planeje aniversários<br />sem planilhas, sem estresse 🎉
            </h1>
            <p className="mt-3 max-w-md text-base text-primary-foreground/90">
              Convidados, crianças, limites e lembranças — tudo calculado automaticamente em um lugar bonito de usar.
            </p>
            <button
              onClick={handleClick}
              disabled={checking}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary shadow-soft hover:scale-[1.02] transition-transform disabled:opacity-70"
            >
              <Plus className="h-4 w-4" />
              {checking ? "Verificando…" : "Criar minha primeira festa"}
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="font-display text-[28px] font-bold sm:text-3xl">Suas festas</h1>
              <p className="text-[15px] text-muted-foreground">{events.length} {events.length === 1 ? "festa planejada" : "festas planejadas"}</p>
            </div>
            <button
              onClick={handleClick}
              disabled={checking}
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft hover:shadow-glow transition-shadow disabled:opacity-70"
            >
              <Plus className="h-4 w-4" />
              {checking ? "Verificando…" : "Nova festa"}
            </button>
          </div>
          {/* Faixa de resumo: totais de todas as festas */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-card">
              <div className="flex items-center gap-1.5 text-primary"><Users className="h-4 w-4" /><span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Confirmados</span></div>
              <div className="mt-1.5 font-display text-2xl font-bold leading-none">{summariesLoaded ? totalConfirmed : "…"}</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-card">
              <div className="flex items-center gap-1.5 text-primary"><Gift className="h-4 w-4" /><span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Lembranças</span></div>
              <div className="mt-1.5 font-display text-2xl font-bold leading-none">{summariesLoaded ? totalGifts : "…"}</div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-card">
              <div className="flex items-center gap-1.5 text-primary"><Calendar className="h-4 w-4" /><span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Próximas</span></div>
              <div className="mt-1.5 font-display text-2xl font-bold leading-none">{upcomingCount}</div>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {events.map((e) => {
              const s = summaries[e.id];
              const dt = e.date && isValid(parseISO(e.date)) ? format(parseISO(e.date), "dd 'de' MMM", { locale: ptBR }) : "Sem data";
              const daysLeft = e.date && isValid(parseISO(e.date)) ? differenceInCalendarDays(parseISO(e.date), new Date()) : null;
              return (
                <Link key={e.id} to="/event/$eventId" params={{ eventId: e.id }} className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-soft">
                  <div className="absolute right-0 top-0 h-24 w-24 -translate-y-8 translate-x-8 rounded-full bg-gradient-primary opacity-10 blur-2xl group-hover:opacity-20" />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-semibold leading-tight">{e.title || "Festa sem nome"}</h3>
                      <p className="text-sm text-muted-foreground">{e.birthdayPerson}</p>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-soft">
                      <PartyPopper className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {dt}{e.time ? ` • ${e.time}` : ""}</span>
                    {e.locationName && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {e.locationName}</span>}
                    {daysLeft !== null && daysLeft > 0 && (
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">Faltam {daysLeft} {daysLeft === 1 ? "dia" : "dias"}</span>
                    )}
                    {daysLeft === 0 && (
                      <span className="inline-flex items-center rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-semibold text-success">É hoje! 🎉</span>
                    )}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <Mini icon={<Users className="h-3.5 w-3.5" />} value={s?.confirmed_adults ?? 0} loading={!summariesLoaded} label="adultos" />
                    <Mini icon={<Baby className="h-3.5 w-3.5" />} value={s?.confirmed_children ?? 0} loading={!summariesLoaded} label="crianças" />
                    <Mini icon={<Gift className="h-3.5 w-3.5" />} value={s?.total_gifts ?? 0} loading={!summariesLoaded} label="lembranças" />
                  </div>
                </Link>
              );
            })}
          </div>
          {/* Cartão Buffet Anual: preenche a tela e apresenta o plano */}
          <Link to="/plans" className="relative block overflow-hidden rounded-2xl bg-gradient-festive p-5 text-primary-foreground shadow-glow">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold leading-tight">Festas toda semana? Use o Niver sem limite</h3>
                <p className="mt-1 text-sm text-primary-foreground/90">Buffet Anual: eventos ilimitados por R$ 299/ano.</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-primary shadow-soft">Ver planos →</span>
            </div>
          </Link>
          {/* Botão mobile */}
          <div className="sm:hidden flex justify-center">
            <button
              onClick={handleClick}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-primary px-5 py-3 text-[15px] font-medium text-primary-foreground shadow-soft disabled:opacity-70"
            >
              <Plus className="h-4 w-4" />
              {checking ? "Verificando…" : "Nova festa"}
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Mini({ icon, value, label, loading }: { icon: React.ReactNode; value: number; label: string; loading?: boolean }) {
  return (
    <div className="rounded-xl bg-muted/60 px-2 py-2">
      <div className="flex items-center justify-center gap-1 text-primary">
        {icon}
        <span className="font-display text-base font-bold text-foreground">{loading ? "…" : value}</span>
      </div>
      <div className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}