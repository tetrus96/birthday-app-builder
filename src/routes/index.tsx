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

      // Free / single: verifica créditos e validade (teste de 1 dia)
      const hasCredit = typeof data.events_remaining === "number" && data.events_remaining > 0;
      const notExpired = !data.valid_until || new Date(data.valid_until) > new Date();
      navigate({ to: hasCredit && notExpired ? "/event/new" : "/plans" });
    } finally {
      setChecking(false);
    }
  }, [session, navigate]);

  return { handleClick, checking };
}

// ── Hook: carrega a assinatura do usuário (para o banner de teste) ──────────
function useMySubscription(userId: string | null) {
  const [sub, setSub] = useState<{ plan: string; valid_until: string | null } | null>(null);

  useEffect(() => {
    if (!userId) return;
    const id = userId;
    let active = true;

    async function load() {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("plan, valid_until")
        .eq("user_id", id)
        .single();
      if (!active) return;
      if (!error && data) setSub({ plan: data.plan, valid_until: data.valid_until });
    }

    load();
    return () => { active = false; };
  }, [userId]);

  return sub;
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
      // Resgata compras Kiwify pendentes feitas com este e-mail antes de a
      // conta existir (ex.: pagou no checkout e criou a conta depois).
      // Silencioso: não mostra nada ao usuário; só registra no console.
      supabase.rpc("claim_pending_purchases").then(({ data, error }) => {
        if (error) {
          console.log("claim_pending_purchases:", error.message);
        } else if (data && data.claimed > 0) {
          console.log(`claim_pending_purchases: ${data.claimed} compra(s) liberada(s).`);
        }
      });
    }
    if (session.status === "unauthenticated") {
      loaded.current = false;
    }
  }, [session.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const { summaries, loaded: summariesLoaded } = useEventsSummary(isAuthed);

  // Banner de teste ativo: plano free com validade futura (teste de 1 dia).
  const userId = session.status === "authenticated" ? session.user.id : null;
  const mySub = useMySubscription(userId);
  const trialActive =
    mySub?.plan === "free" && !!mySub?.valid_until && new Date(mySub.valid_until) > new Date();
  const trialUntilLabel =
    trialActive && mySub?.valid_until && isValid(parseISO(mySub.valid_until))
      ? format(parseISO(mySub.valid_until), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })
      : null;

  return (
    <AppShell>
      {trialActive && (
        <div className="mb-6 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-foreground">
          Teste ativo até <strong>{trialUntilLabel}</strong> — aproveite para criar sua festa.{" "}
          <Link to="/event/new" className="font-semibold text-primary hover:underline">
            Criar festa →
          </Link>
        </div>
      )}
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
        <div className="space-y-8">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="font-display text-4xl font-bold sm:text-3xl">Suas festas</h1>
              <p className="text-base text-muted-foreground">{events.length} {events.length === 1 ? "festa planejada" : "festas planejadas"}</p>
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
                      <h3 className="font-display text-3xl font-semibold leading-tight">{e.title || "Festa sem nome"}</h3>
                      <p className="text-base text-muted-foreground">{e.birthdayPerson}</p>
                    </div>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-soft">
                      <PartyPopper className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {dt}{e.time ? ` • ${e.time}` : ""}</span>
                    {e.locationName && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {e.locationName}</span>}
                    {daysLeft !== null && daysLeft > 0 && (
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">Faltam {daysLeft} {daysLeft === 1 ? "dia" : "dias"}</span>
                    )}
                    {daysLeft === 0 && (
                      <span className="inline-flex items-center rounded-full bg-success/15 px-2.5 py-0.5 text-sm font-semibold text-success">É hoje! 🎉</span>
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
          <Link to="/plans" className="relative block overflow-hidden rounded-2xl bg-gradient-festive p-6 text-primary-foreground shadow-glow">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-bold leading-tight">Festas toda semana? Use o Niver sem limite</h3>
                <p className="mt-1 text-base text-primary-foreground/90">Buffet Anual: eventos ilimitados por R$ 299/ano.</p>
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
    <div className="rounded-xl bg-muted/60 px-2 py-3">
      <div className="flex items-center justify-center gap-1 text-primary">
        {icon}
        <span className="font-display text-2xl font-bold text-foreground">{loading ? "…" : value}</span>
      </div>
      <div className="mt-0.5 text-sm uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}