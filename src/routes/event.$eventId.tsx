import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { createPortal } from "react-dom";
import { useEffect } from "react";
import { AppShell } from "@/components/niver/AppShell";
import { Field, TextInput, TextArea, Button } from "@/components/niver/Field";
import { StatCard } from "@/components/niver/StatCard";
import { LimitBar } from "@/components/niver/LimitBar";
import { AuthGuard } from "@/components/niver/AuthGuard";
import { useNiverStore, getEventMetrics, type GuestStatus, type GuestRole, type ChildSlot, type Child } from "@/store/niver-store";
import { supabase } from "@/lib/supabase";
import { useState, useMemo } from "react";
import { Users, Baby, Gift, Clock, XCircle, Plus, Search, Trash2, ChevronDown, ChevronUp, MapPin, Calendar, Settings as SettingsIcon, BarChart3, ArrowLeft, ClipboardList, CircleCheck, DollarSign, UserPlus, ClipboardCheck, Printer } from "lucide-react";
import { format, parseISO, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";

export const Route = createFileRoute("/event/$eventId")({ component: () => <AuthGuard><EventPage /></AuthGuard> });

type Tab = "resumo" | "convidados" | "criancas" | "lembrancas" | "presenca" | "config";

function EventPage() {
  const { eventId } = Route.useParams();
  const state = useNiverStore();
  const loadEvent = useNiverStore((s) => s.loadEvent);
  const loadPendingFamilyLinks = useNiverStore((s) => s.loadPendingFamilyLinks);
  const event = state.events.find((e) => e.id === eventId);
  const [tab, setTab] = useState<Tab>("resumo");

  useEffect(() => {
    loadEvent(eventId);
  }, [eventId, loadEvent]);

  // ✅ NOVO v11 — Realtime: quando o convidado envia o formulário pelo link,
  // o owner vê a atualização sem precisar dar refresh na página.
  useEffect(() => {
    const channel = supabase
      .channel(`event-${eventId}-realtime`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "guests", filter: `event_id=eq.${eventId}` },
        () => {
          loadEvent(eventId);
          loadPendingFamilyLinks(eventId);
        }
      )
      .on(
        // children não tem event_id próprio, então filtramos no cliente
        // conferindo se o family_id pertence a este evento (via guests ou
        // links pendentes já carregados no store)
        "postgres_changes",
        { event: "*", schema: "public", table: "children" },
        (payload) => {
          const changed = (payload.new ?? payload.old) as { family_id?: string } | null;
          const familyId = changed?.family_id;
          if (!familyId) return;

          const s = useNiverStore.getState();
          const relevant =
            s.guests.some((g) => g.eventId === eventId && g.familyId === familyId) ||
            s.pendingFamilyLinks.some((p) => p.eventId === eventId && p.familyId === familyId);

          if (relevant) loadEvent(eventId);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId, loadEvent, loadPendingFamilyLinks]);

  if (!event) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-border/60 bg-card p-8 text-center shadow-card">
          <h2 className="font-display text-2xl font-semibold">Festa não encontrada</h2>
          <p className="mt-2 text-sm text-muted-foreground">Talvez ela tenha sido excluída.</p>
          <Link to="/" className="mt-4 inline-flex rounded-full bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft">Voltar</Link>
        </div>
      </AppShell>
    );
  }

  const metrics = getEventMetrics(eventId, state);
  const dt = event.date && isValid(parseISO(event.date)) ? format(parseISO(event.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : "Sem data";
  const isOwner = event.myRole === "owner" || event.myRole === "editor";

  const allTabs: { id: Tab; label: string; icon: React.ReactNode; ownerOnly?: boolean }[] = [
    { id: "resumo", label: "Resumo", icon: <BarChart3 className="h-4 w-4" /> },
    { id: "convidados", label: "Convidados", icon: <Users className="h-4 w-4" /> },
    { id: "criancas", label: "Crianças", icon: <Baby className="h-4 w-4" /> },
    { id: "lembrancas", label: "Lembranças", icon: <Gift className="h-4 w-4" /> },
    { id: "presenca", label: "Presença", icon: <ClipboardList className="h-4 w-4" /> },
    { id: "config", label: "Ajustes", icon: <SettingsIcon className="h-4 w-4" />, ownerOnly: true },
  ];

  const tabs = allTabs.filter((t) => !t.ownerOnly || isOwner);

  return (
    <AppShell>
      <div className="space-y-6">
        <Link to="/" className="inline-flex items-center gap-1.5 py-1 text-lg text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Minhas festas
        </Link>

        <header className="relative overflow-hidden rounded-3xl bg-gradient-festive p-5 text-primary-foreground shadow-glow sm:p-8">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-4xl font-bold leading-[1.15] sm:text-4xl">{event.title}</h1>
              <p className="mt-1.5 text-base text-primary-foreground/90">🎂 {event.birthdayPerson}</p>
            </div>
            {event.myRole === "viewer" && (
              <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-sm font-semibold backdrop-blur">
                👁 Convidado
              </span>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-base text-primary-foreground/90">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1"><Calendar className="h-4 w-4" />{dt}{event.time ? ` • ${event.time}` : ""}</span>
            {event.locationName && <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1"><MapPin className="h-4 w-4" />{event.locationName}</span>}
          </div>
        </header>

        <nav className="scrollbar-hide sticky top-[104px] z-20 -mx-4 overflow-x-auto bg-background/90 px-4 py-2 backdrop-blur-xl sm:static sm:mx-0 sm:overflow-visible sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
          <div className="flex w-max min-w-full gap-1.5 rounded-full bg-card/70 p-1.5 shadow-card backdrop-blur sm:w-full sm:flex-wrap sm:justify-center">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-lg font-medium transition ${tab === t.id ? "bg-gradient-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
                {t.icon}{t.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="animate-in fade-in-50 duration-300">
          {tab === "resumo" && <Resumo metrics={metrics} eventId={eventId} loading={state.loading && metrics.guests.length === 0} onGoTab={(t) => setTab(t)} />}
          {tab === "convidados" && <ConvidadosTab eventId={eventId} />}
          {tab === "criancas" && <CriancasTab eventId={eventId} />}
          {tab === "lembrancas" && <LembrancasTab eventId={eventId} />}
          {tab === "presenca" && <PresencaTab eventId={eventId} />}
          {tab === "config" && isOwner && <ConfigTab eventId={eventId} />}
        </div>
      </div>
    </AppShell>
  );
}

function Resumo({ metrics, eventId, loading, onGoTab }: { metrics: ReturnType<typeof getEventMetrics>; eventId: string; loading?: boolean; onGoTab: (t: Tab) => void }) {
  const totalConfirmed = metrics.totalConfirmedAdults + metrics.totalConfirmedChildren;
  const totalAttended = metrics.attendedAdults + metrics.attendedChildren;
  const attendancePct = totalConfirmed > 0 ? Math.round((totalAttended / totalConfirmed) * 100) : 0;

  // Enquanto os dados da festa ainda estão carregando, mostra esqueletos
  // em vez de zeros — zeros antes do carregamento parecem contagem errada.
  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-border/60 bg-card p-4 shadow-card">
              <div className="h-4 w-16 rounded bg-muted" />
              <div className="mt-3 h-14 w-20 rounded bg-muted" />
              <div className="mt-2 h-4 w-24 rounded bg-muted" />
            </div>
          ))}
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-border/60 bg-card p-4 shadow-card">
              <div className="h-4 w-36 rounded bg-muted" />
              <div className="mt-3 h-3 w-full rounded bg-muted" />
            </div>
          ))}
        </div>
        <p className="text-center text-base text-muted-foreground">Carregando dados da festa…</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Bloco 1: totais gerais */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Adultos confirmados" value={metrics.totalConfirmedAdults} icon={<Users className="h-4 w-4" />} tone="primary" />
        <StatCard label="Crianças confirmadas" value={metrics.totalConfirmedChildren} icon={<Baby className="h-4 w-4" />} tone="primary" />
        <StatCard label="Pendentes" value={metrics.pending} icon={<Clock className="h-4 w-4" />} tone="warning" />
        <StatCard label="Não vão" value={metrics.declined} icon={<XCircle className="h-4 w-4" />} />
      </div>

      {/* Bloco 2: barras de limite */}
      <div className="grid gap-3 lg:grid-cols-2">
        <LimitBar label="Adultos não pagantes" used={metrics.totalConfirmedAdults} limit={metrics.adultLimit} />
        <LimitBar label="Crianças não pagantes" used={metrics.totalConfirmedChildren} limit={metrics.childLimit} />
      </div>

      {/* Aviso sobre faixa etária pagante */}
      <div className="rounded-2xl border border-border/60 bg-muted/40 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
        🧒 Crianças pagantes consideradas a partir de{" "}<strong className="text-foreground">{metrics.childPayingAge} anos</strong>. Crianças abaixo dessa idade ou sem idade informada não entram no cálculo de excedente.
      </div>

      {/* Bloco 3: excedente (condicional) */}
      {metrics.totalOverageCost > 0 && (
        <div className="grid gap-3 lg:grid-cols-3">
          <StatCard
            label="Adultos excedentes"
            value={metrics.adultOverage}
            hint={`R$ ${metrics.adultOveragePrice.toFixed(2)} cada → R$ ${metrics.adultOverageTotal.toFixed(2)}`}
            tone="warning"
            icon={<Users className="h-4 w-4" />}
          />
          <StatCard
            label="Crianças excedentes"
            value={metrics.childOverage}
            hint={`R$ ${metrics.childOveragePrice.toFixed(2)} cada → R$ ${metrics.childOverageTotal.toFixed(2)} (≥${metrics.childPayingAge} anos)`}
            tone="warning"
            icon={<Baby className="h-4 w-4" />}
          />
          <StatCard
            label="Total excedente"
            value={`R$ ${metrics.totalOverageCost.toFixed(2)}`}
            hint="Adultos + crianças"
            tone="primary"
            icon={<DollarSign className="h-4 w-4" />}
          />
        </div>
      )}

      {/* ✅ NOVO v10: Bloco de presença no dia */}
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            <h3 className="font-display text-2xl font-semibold text-foreground">Presença no dia</h3>
          </div>
          {totalConfirmed > 0 && (
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
              {attendancePct}% presentes
            </span>
          )}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/50 p-4 text-center">
            <div className="font-display text-6xl font-bold text-foreground">{metrics.attendedAdults}</div>
            <div className="mt-1 text-sm font-medium uppercase tracking-wider text-muted-foreground">Adultos</div>
            <div className="mt-0.5 text-base text-muted-foreground">de {metrics.totalConfirmedAdults} confirmado{metrics.totalConfirmedAdults === 1 ? "" : "s"}</div>
          </div>
          <div className="rounded-xl bg-muted/50 p-4 text-center">
            <div className="font-display text-6xl font-bold text-foreground">{metrics.attendedChildren}</div>
            <div className="mt-1 text-sm font-medium uppercase tracking-wider text-muted-foreground">Crianças</div>
            <div className="mt-0.5 text-base text-muted-foreground">de {metrics.totalConfirmedChildren} confirmada{metrics.totalConfirmedChildren === 1 ? "" : "s"}</div>
          </div>
        </div>
        {totalAttended === 0 && (
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Nenhuma presença marcada ainda. Use a aba <strong className="text-foreground">Presença</strong> no dia da festa.
          </p>
        )}
      </div>

      {/* Bloco 4: lembranças + faixas etárias */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
          <div className="flex items-center gap-2 text-primary"><Gift className="h-5 w-5" /><h3 className="font-display text-2xl font-semibold text-foreground">Lembranças</h3></div>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-display text-6xl font-bold">{metrics.totalGifts}</span>
            <span className="pb-1 text-base text-muted-foreground">unidades</span>
          </div>
          <p className="mt-1 text-base text-muted-foreground">Base {metrics.baseGifts} + {metrics.extraGifts} extras</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
          <h3 className="font-display text-2xl font-semibold">Crianças por faixa etária</h3>
          <div className="mt-3 grid grid-cols-5 gap-2 text-center">
            {Object.entries(metrics.ageBuckets).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-muted/60 p-2.5">
                <div className="font-display text-4xl font-bold">{v}</div>
                <div className="text-sm uppercase tracking-wider text-muted-foreground">{k}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Bloco 5: link do grupo + ações rápidas — o Resumo é curto em
          festas pequenas, e essas são as ações que o organizador mais usa */}
      <EventGroupLinkCard eventId={eventId} />

      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
        <h3 className="font-display text-2xl font-semibold">Ações rápidas</h3>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button onClick={() => onGoTab("convidados")} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl bg-muted/60 px-2 py-3 text-base font-medium text-foreground transition hover:bg-muted active:scale-[0.98]">
            <UserPlus className="h-6 w-6 text-primary" /> Adicionar convidado
          </button>
          <button onClick={() => onGoTab("presenca")} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl bg-muted/60 px-2 py-3 text-base font-medium text-foreground transition hover:bg-muted active:scale-[0.98]">
            <ClipboardCheck className="h-6 w-6 text-primary" /> Fazer check-in
          </button>
          <button onClick={() => onGoTab("config")} className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl bg-muted/60 px-2 py-3 text-base font-medium text-foreground transition hover:bg-muted active:scale-[0.98]">
            <SettingsIcon className="h-6 w-6 text-primary" /> Editar festa
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: GuestStatus }) {
  const map = {
    confirmed: { label: "Confirmado", cls: "bg-success/15 text-success" },
    pending: { label: "Pendente", cls: "bg-warning/15 text-warning" },
    declined: { label: "Não vai", cls: "bg-destructive/15 text-destructive" },
  } as const;
  const v = map[status];
  return <span className={`rounded-full px-2 py-0.5 text-base font-medium ${v.cls}`}>{v.label}</span>;
}

type FamilyGroup = {
  key: string;
  members: Array<{ id: string; name: string; role: GuestRole | undefined; status: GuestStatus; phone?: string; notes?: string }>;
  childCount: number;
};

function ConvidadosTab({ eventId }: { eventId: string }) {
  const state = useNiverStore();
  const { addGuest, updateGuest, deleteGuest, addChild, loadPendingFamilyLinks } = state;
  const event = state.events.find((e) => e.id === eventId);
  const isOwner = event ? (event.myRole === "owner" || event.myRole === "editor") : false;
  const guests = state.guests.filter((g) => g.eventId === eventId);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<GuestStatus | "all">("all");
  const [showForm, setShowForm] = useState(guests.length === 0);
  const [expanded, setExpanded] = useState<string | null>(null);

  // ✅ NOVO v11 — carrega famílias convidadas por link que ainda não se cadastraram
  useEffect(() => {
    if (isOwner) loadPendingFamilyLinks(eventId);
  }, [eventId, isOwner, loadPendingFamilyLinks]);

  const emptyForm = {
    pai: { name: "", phone: "", status: "pending" as GuestStatus, notes: "" },
    mae: { name: "", phone: "", status: "pending" as GuestStatus, notes: "" },
    outro: { name: "", phone: "", status: "pending" as GuestStatus, notes: "" },
    children: [
      { slot: "crianca1" as ChildSlot, name: "", age: "" },
      { slot: "crianca2" as ChildSlot, name: "", age: "" },
      { slot: "crianca3" as ChildSlot, name: "", age: "" },
    ],
  };
  const [form, setForm] = useState(emptyForm);

  const filtered = useMemo(() => {
    return guests
      .filter((g) => (statusFilter === "all" ? true : g.status === statusFilter))
      .filter((g) => g.name.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [guests, q, statusFilter]);

  async function submitNew(e: React.FormEvent) {
    e.preventDefault();
    const hasPai = form.pai.name.trim();
    const hasMae = form.mae.name.trim();
    const hasOutro = form.outro.name.trim();
    if (!hasPai && !hasMae && !hasOutro) return;

    const familyId = crypto.randomUUID();
    let firstGuestId: string | null = null;

    if (hasPai) {
      const id = await addGuest({ eventId, role: "pai", name: form.pai.name.trim(), phone: form.pai.phone, status: form.pai.status, notes: form.pai.notes, familyId, attended: false });
      if (!firstGuestId) firstGuestId = id;
    }
    if (hasMae) {
      const id = await addGuest({ eventId, role: "mae", name: form.mae.name.trim(), phone: form.mae.phone, status: form.mae.status, notes: form.mae.notes, familyId, attended: false });
      if (!firstGuestId) firstGuestId = id;
    }
    if (hasOutro) {
      const id = await addGuest({ eventId, role: "outro", name: form.outro.name.trim(), phone: form.outro.phone, status: form.outro.status, notes: form.outro.notes, familyId, attended: false });
      if (!firstGuestId) firstGuestId = id;
    }

    if (firstGuestId) {
      for (const c of form.children) {
        if (c.name.trim()) {
          await addChild({ guestId: firstGuestId, familyId, name: c.name.trim(), age: c.age ? Number(c.age) : null, gender: "", needsGift: true, slot: c.slot });
        }
      }
    }

    setForm(emptyForm);
    setShowForm(false);
  }

  function updateFormChild(i: number, field: "name" | "age", value: string) {
    const updated = [...form.children];
    updated[i] = { ...updated[i], [field]: value };
    setForm({ ...form, children: updated });
  }

  const roleBg: Record<string, string> = {
    pai: "bg-blue-100 text-blue-800",
    mae: "bg-purple-100 text-purple-800",
    outro: "bg-muted text-muted-foreground",
  };
  const roleLabel: Record<string, string> = { pai: "PAI", mae: "MÃE", outro: "OUTRO" };

  return (
    <div className="space-y-4">
      {/* ✅ NOVO v11 — link único pra mandar no grupo (WhatsApp etc) */}
      {isOwner && <EventGroupLinkCard eventId={eventId} />}

      <div className="flex flex-wrap gap-3 sm:items-center">
        <div className="relative w-full min-w-0 flex-1 lg:w-auto">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar convidado..." className="w-full rounded-full border border-input bg-card py-3 pl-10 pr-4 text-lg shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring lg:py-2.5 lg:text-sm" />
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {(["all", "confirmed", "pending", "declined"] as const).map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`min-h-12 shrink-0 rounded-full px-3.5 py-2 text-base font-medium transition ${statusFilter === s ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"}`}>
              {s === "all" ? "Todos" : s === "confirmed" ? "Confirmados" : s === "pending" ? "Pendentes" : "Não vão"}
            </button>
          ))}
        </div>
        <Button onClick={() => setShowForm((v) => !v)}><Plus className="h-4 w-4" /> Convidado</Button>
        {isOwner && <InviteByLinkBtn eventId={eventId} />}
      </div>

      {showForm && (
        <form onSubmit={submitNew} className="rounded-2xl border border-border/60 bg-card p-4 shadow-card space-y-5">
          {(["pai", "mae", "outro"] as const).map((papel) => (
            <div key={papel}>
              <p className="mb-2 text-base font-semibold uppercase tracking-wider text-muted-foreground">
                {papel === "pai" ? "Pai" : papel === "mae" ? "Mãe" : "Outro responsável"}
              </p>
              <div className="grid gap-3 lg:grid-cols-2">
                <Field label="Nome">
                  <TextInput placeholder={`Nome ${papel === "pai" ? "do pai" : papel === "mae" ? "da mãe" : ""}`} value={form[papel].name} onChange={(e) => setForm({ ...form, [papel]: { ...form[papel], name: e.target.value } })} />
                </Field>
                <Field label="Telefone">
                  <TextInput value={form[papel].phone} onChange={(e) => setForm({ ...form, [papel]: { ...form[papel], phone: e.target.value } })} />
                </Field>
                <Field label="Status">
                  <select value={form[papel].status} onChange={(e) => setForm({ ...form, [papel]: { ...form[papel], status: e.target.value as GuestStatus } })}
                    className="w-full rounded-xl border border-input bg-card px-4 py-3 text-lg shadow-sm focus:border-primary focus:ring-2 focus:ring-ring lg:py-2.5 lg:text-sm">
                    <option value="pending">Pendente</option><option value="confirmed">Confirmado</option><option value="declined">Não vai</option>
                  </select>
                </Field>
                <Field label="Observações">
                  <TextInput value={form[papel].notes} onChange={(e) => setForm({ ...form, [papel]: { ...form[papel], notes: e.target.value } })} />
                </Field>
              </div>
              {papel !== "outro" && <div className="mt-4 border-t border-border/40" />}
            </div>
          ))}

          <div>
            <p className="mb-2 text-base font-semibold uppercase tracking-wider text-muted-foreground">Crianças (opcional)</p>
            <div className="space-y-2">
              {form.children.map((c, i) => (
                <div key={c.slot} className="grid grid-cols-[1fr_80px] gap-2 items-end">
                  <Field label={`Criança ${i + 1}`}>
                    <TextInput placeholder={`Nome da criança ${i + 1}`} value={c.name} onChange={(e) => updateFormChild(i, "name", e.target.value)} />
                  </Field>
                  <Field label="Idade">
                    <TextInput type="number" min={0} max={18} placeholder="—" value={c.age} onChange={(e) => updateFormChild(i, "age", e.target.value)} />
                  </Field>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => { setForm(emptyForm); setShowForm(false); }}>Cancelar</Button>
            <Button type="submit">Adicionar</Button>
          </div>
        </form>
      )}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-base text-muted-foreground">
            Nenhum convidado por aqui ainda.
          </div>
        )}
        {filtered.map((g) => {
          const childCount = g.familyId
            ? state.children.filter((c) => c.familyId === g.familyId).length
            : state.children.filter((c) => c.guestId === g.id).length;
          const open = expanded === g.id;
          const role = g.role as GuestRole | undefined;
          return (
            <div key={g.id} className="rounded-2xl border border-border/60 bg-card shadow-card">
              <div className="flex items-center gap-3 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground font-display font-bold">
                  {g.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium truncate text-lg">{g.name}</span>
                    {role && (
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-base font-semibold uppercase tracking-wide ${roleBg[role] ?? "bg-muted text-muted-foreground"}`}>
                        {roleLabel[role] ?? role}
                      </span>
                    )}
                    <StatusPill status={g.status} />
                  </div>
                  <div className="mt-0.5 text-base text-muted-foreground">
                    {g.phone || "—"}{childCount > 0 && ` • ${childCount} ${childCount === 1 ? "criança" : "crianças"}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {g.familyId && isOwner && (
                    <ConfirmLinkBtn familyId={g.familyId} eventId={eventId} />
                  )}
                  <button onClick={() => setExpanded(open ? null : g.id)} className="rounded-full p-2 text-muted-foreground hover:bg-muted">
                    {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {open && (
                <div className="border-t border-border/60 p-4 space-y-4">
                  <p className="text-base font-semibold uppercase tracking-wider text-muted-foreground">Editar informações</p>
                  <div className="grid gap-3 lg:grid-cols-2">
                    <Field label="Nome">
                      <TextInput value={g.name} onChange={(e) => updateGuest(g.id, { name: e.target.value })} />
                    </Field>
                    <Field label="Papel">
                      <select value={g.role ?? "outro"} onChange={(e) => updateGuest(g.id, { role: e.target.value as GuestRole })}
                        className="w-full rounded-xl border border-input bg-card px-4 py-3 text-lg shadow-sm focus:border-primary focus:ring-2 focus:ring-ring lg:py-2.5 lg:text-sm">
                        <option value="pai">Pai</option>
                        <option value="mae">Mãe</option>
                        <option value="outro">Outro</option>
                      </select>
                    </Field>
                    <Field label="Telefone">
                      <TextInput value={g.phone ?? ""} onChange={(e) => updateGuest(g.id, { phone: e.target.value })} />
                    </Field>
                    <Field label="Status">
                      <select value={g.status} onChange={(e) => updateGuest(g.id, { status: e.target.value as GuestStatus })}
                        className="w-full rounded-xl border border-input bg-card px-4 py-3 text-lg shadow-sm focus:border-primary focus:ring-2 focus:ring-ring lg:py-2.5 lg:text-sm">
                        <option value="pending">Pendente</option>
                        <option value="confirmed">Confirmado</option>
                        <option value="declined">Não vai</option>
                      </select>
                    </Field>
                    <Field label="Observações">
                      <TextInput value={g.notes ?? ""} onChange={(e) => updateGuest(g.id, { notes: e.target.value })} />
                    </Field>
                  </div>
                  <ChildrenSubList guestId={g.id} familyId={g.familyId} />
                  <div className="flex justify-end">
                    <Button variant="danger" onClick={() => { if (confirm(`Excluir ${g.name}?`)) deleteGuest(g.id); }}>
                      <Trash2 className="h-4 w-4" /> Remover convidado
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChildrenSubList({ guestId, familyId }: { guestId: string; familyId: string | null }) {
  const state = useNiverStore();
  const children = familyId
    ? state.children.filter((c) => c.familyId === familyId)
    : state.children.filter((c) => c.guestId === guestId);
  const [adding, setAdding] = useState(false);
  const [n, setN] = useState({ name: "", age: 0, gender: "" as "" | "M" | "F", needsGift: true });

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!n.name.trim()) return;
    await state.addChild({ guestId, familyId, name: n.name, age: n.age, gender: n.gender, needsGift: n.needsGift });
    setN({ name: "", age: 0, gender: "", needsGift: true });
    setAdding(false);
  }

  return (
    <div className="rounded-xl bg-muted/40 p-3">
      <div className="flex items-center justify-between">
        <h5 className="font-display text-3xl font-semibold">Crianças vinculadas</h5>
        <button onClick={() => setAdding((v) => !v)} className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-2xl font-medium text-primary shadow-sm hover:shadow"><Plus className="h-3 w-3" /> Criança</button>
      </div>
      <div className="mt-2 space-y-1.5">
        {children.length === 0 && <p className="text-2xl text-muted-foreground">Sem crianças vinculadas.</p>}
        {children.map((c) => (
          <ChildRow key={c.id} child={c} />
        ))}
        {adding && (
          <form onSubmit={add} className="grid grid-cols-2 gap-2 rounded-lg bg-card p-2 lg:grid-cols-5">
            <input required placeholder="Nome" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} className="col-span-2 rounded-lg border border-input bg-background px-2 py-2 text-2xl" />
            <input type="number" min={0} max={18} placeholder="Idade" value={n.age} onChange={(e) => setN({ ...n, age: Number(e.target.value) })} className="rounded-lg border border-input bg-background px-2 py-2 text-2xl" />
            <select value={n.gender} onChange={(e) => setN({ ...n, gender: e.target.value as "" | "M" | "F" })} className="rounded-lg border border-input bg-background px-2 py-2 text-2xl">
              <option value="">—</option><option value="F">F</option><option value="M">M</option>
            </select>
            <button className="rounded-lg bg-primary px-2 py-2 text-xl font-medium text-primary-foreground">Add</button>
          </form>
        )}
      </div>
    </div>
  );
}

function ChildRow({ child }: { child: Child }) {
  const { updateChild, deleteChild } = useNiverStore();
  return (
    <div className="flex items-center gap-2 rounded-lg bg-card px-3 py-2.5 text-2xl">
      <input value={child.name} onChange={(e) => updateChild(child.id, { name: e.target.value })} className="flex-1 min-w-0 bg-transparent outline-none" />
      <input type="number" min={0} max={18} value={child.age ?? 0} onChange={(e) => updateChild(child.id, { age: Number(e.target.value) })} className="w-14 rounded bg-muted px-1.5 py-0.5 text-2xl" />
      <label className="inline-flex items-center gap-1 text-2xl text-muted-foreground">
        <input type="checkbox" checked={child.needsGift} onChange={(e) => updateChild(child.id, { needsGift: e.target.checked })} className="accent-primary" />
        lembrança
      </label>
      <button onClick={() => deleteChild(child.id)} className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function CriancasTab({ eventId }: { eventId: string }) {
  const state = useNiverStore();
  const guests = state.guests.filter((g) => g.eventId === eventId);
  const guestById = new Map(guests.map((g) => [g.id, g]));

  const familyMembers = new Map<string, string[]>();
  for (const g of guests) {
    if (!g.familyId) continue;
    if (!familyMembers.has(g.familyId)) familyMembers.set(g.familyId, []);
    familyMembers.get(g.familyId)!.push(g.name);
  }

  const allFamilyIds = new Set(guests.map((g) => g.familyId).filter(Boolean) as string[]);
  const declinedFamilies = new Set<string>();
  for (const fid of allFamilyIds) {
    const familyGuests = guests.filter((g) => g.familyId === fid);
    if (familyGuests.every((g) => g.status === "declined")) {
      declinedFamilies.add(fid);
    }
  }

  const children = state.children
    .filter((c) => guestById.has(c.guestId))
    .filter((c) => !c.familyId || !declinedFamilies.has(c.familyId))
    .sort((a, b) => (a.age ?? 0) - (b.age ?? 0));

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border/60 bg-card p-4 text-2xl text-muted-foreground shadow-card">
        Visão geral de todas as crianças. Para adicionar, vá até a aba <strong className="text-foreground">Convidados</strong> e expanda o adulto responsável.
      </div>
      {children.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-2xl text-muted-foreground">
          Nenhuma criança cadastrada.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-card">
          {children.map((c, i) => {
            const parentNames = c.familyId
              ? (familyMembers.get(c.familyId) ?? [])
              : [guestById.get(c.guestId)?.name].filter(Boolean) as string[];

            const parentLabel = parentNames.length === 0
              ? ""
              : parentNames.length === 1
              ? `filho(a) de ${parentNames[0]}`
              : `filho(a) de ${parentNames.slice(0, -1).join(", ")} e ${parentNames[parentNames.length - 1]}`;

            return (
              <div key={c.id} className={`flex items-center gap-3 p-3 sm:p-4 ${i > 0 ? "border-t border-border/60" : ""}`}>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Baby className="h-5 w-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-2xl truncate">{c.name}</div>
                  <div className="text-xl text-muted-foreground">
                    {c.age ?? "?"} anos{parentLabel ? ` • ${parentLabel}` : ""}
                  </div>
                </div>
                {c.needsGift && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-2xl font-medium text-primary"><Gift className="inline h-5 w-5" /> lembrança</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function LembrancasTab({ eventId }: { eventId: string }) {
  const state = useNiverStore();
  const m = getEventMetrics(eventId, state);
  const event = m.event!;

  const [override, setOverride] = useState<string>(
    event.giftManualOverride != null ? event.giftManualOverride.toString() : ""
  );
  const [pct, setPct] = useState<number>(event.giftExtraPercentage);

  function save() {
    state.updateEvent(eventId, {
      giftExtraPercentage: pct,
      giftManualOverride: override.trim() === "" ? null : Number(override),
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 lg:grid-cols-3">
        <StatCard label="Lembranças totais" value={m.totalGifts} icon={<Gift className="h-4 w-4" />} tone="primary" />
        <StatCard label="Base (1 por criança)" value={m.baseGifts} hint="Confirmadas e que precisam" />
        <StatCard label="Extras" value={m.extraGifts} hint={`${event.giftExtraPercentage}% margem`} />
      </div>
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
        <h3 className="font-display text-2xl font-semibold">Configurar lembranças</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Field label="% extra de lembranças" hint="Para garantir que sobrem">
            <TextInput type="number" min={0} max={100} value={pct} onChange={(e) => setPct(Number(e.target.value))} />
          </Field>
          <Field label="Quantidade manual (opcional)" hint="Substitui o cálculo automático">
            <TextInput type="number" min={0} value={override} onChange={(e) => setOverride(e.target.value)} placeholder="Ex: 50" />
          </Field>
        </div>
        {override.trim() !== "" && (
          <p className="mt-2 text-base text-warning">
            ⚠️ Quantidade manual ativa ({override}). Apague o valor para voltar ao cálculo automático ({m.baseGifts + m.extraGifts}).
          </p>
        )}
        <div className="mt-4 flex justify-end"><Button onClick={save}>Salvar</Button></div>
      </div>
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
        <h3 className="font-display text-2xl font-semibold">Por faixa etária</h3>
        <div className="mt-3 grid grid-cols-5 gap-2 text-center">
          {Object.entries(m.ageBuckets).map(([k, v]) => (
            <div key={k} className="rounded-xl bg-muted/60 p-3">
              <div className="font-display text-4xl font-bold">{v}</div>
              <div className="mt-1 text-base text-muted-foreground">{k} anos</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PresencaTab({ eventId }: { eventId: string }) {
  const state = useNiverStore();
  const { updateGuest, updateChild } = state;

  const allGuests = state.guests.filter((g) => g.eventId === eventId);

  const guests = allGuests
    .filter((g) => g.status === "confirmed")
    .sort((a, b) => a.name.localeCompare(b.name));

  const confirmedGuestIds = new Set(guests.map((g) => g.id));
  const confirmedFamilyIds = new Set(
    guests.map((g) => g.familyId).filter(Boolean) as string[]
  );

  const children = state.children
    .filter((c) => {
      if (c.familyId) return confirmedFamilyIds.has(c.familyId);
      return confirmedGuestIds.has(c.guestId);
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const [lista, setLista] = useState<"adultos" | "criancas">("adultos");
  const adultosPresentes = guests.filter((g) => g.attended).length;
  const criancasPresentes = children.filter((c) => c.attended).length;

  const roleBg: Record<string, string> = {
    pai: "bg-blue-100 text-blue-800",
    mae: "bg-purple-100 text-purple-800",
    outro: "bg-muted text-muted-foreground",
  };
  const roleLabel: Record<string, string> = { pai: "PAI", mae: "MÃE", outro: "OUTRO" };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-card text-center">
          <div className="font-display text-6xl font-bold text-primary">{adultosPresentes}</div>
          <div className="mt-1 text-2xl text-muted-foreground uppercase tracking-wider">Adultos presentes</div>
          <div className="text-xl text-muted-foreground">de {guests.length} confirmado{guests.length === 1 ? "" : "s"}</div>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-card text-center">
          <div className="font-display text-6xl font-bold text-accent-foreground">{criancasPresentes}</div>
          <div className="mt-1 text-2xl text-muted-foreground uppercase tracking-wider">Crianças presentes</div>
          <div className="text-xl text-muted-foreground">de {children.length} confirmada{children.length === 1 ? "" : "s"}</div>
        </div>
      </div>

      <div className="flex gap-2 rounded-full bg-card/70 p-1.5 shadow-card w-fit">
        <button onClick={() => setLista("adultos")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-2xl font-medium transition ${lista === "adultos" ? "bg-gradient-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:bg-muted"}`}>
          <Users className="h-4 w-4" /> Adultos
        </button>
        <button onClick={() => setLista("criancas")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-2xl font-medium transition ${lista === "criancas" ? "bg-gradient-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:bg-muted"}`}>
          <Baby className="h-4 w-4" /> Crianças
        </button>
      </div>

      <p className="text-2xl text-muted-foreground">Toque no nome da pessoa para marcar a presença.</p>

      {lista === "adultos" && (
        <div className="rounded-2xl border border-border/60 bg-card shadow-card overflow-hidden">
          <div className="border-b border-border/60 px-4 py-3 flex items-center justify-between">
            <h3 className="font-display text-3xl font-semibold flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> Lista de Adultos</h3>
            <span className="text-xl text-muted-foreground">{adultosPresentes}/{guests.length} presentes</span>
          </div>
          {guests.length === 0 && <p className="p-6 text-center text-xl text-muted-foreground">Nenhum adulto confirmado ainda.</p>}
          {guests.map((g, i) => (
            <div key={g.id} role="button" tabIndex={0} onClick={() => updateGuest(g.id, { attended: !g.attended })} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); updateGuest(g.id, { attended: !g.attended }); } }} className={`flex cursor-pointer items-center gap-3 px-4 py-3 ${i > 0 ? "border-t border-border/40" : ""} ${g.attended ? "bg-success/5" : ""} transition-colors`}>
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 transition-all ${g.attended ? "border-success bg-success text-white" : "border-border bg-card"}`}>
                {g.attended && <CircleCheck className="h-5 w-5" />}
              </span>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display font-bold text-2xl ${g.attended ? "bg-success/20 text-success" : "bg-gradient-primary text-primary-foreground"}`}>
                {g.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`font-medium text-2xl truncate ${g.attended ? "line-through text-muted-foreground" : ""}`}>{g.name}</div>
                {g.phone && <div className="text-sm text-muted-foreground">{g.phone}</div>}
              </div>
              {g.role && (
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-2xl font-semibold uppercase tracking-wide ${roleBg[g.role] ?? "bg-muted text-muted-foreground"}`}>
                  {roleLabel[g.role] ?? g.role}
                </span>
              )}
              {g.attended && <span className="shrink-0 rounded-full bg-success/15 px-2 py-0.5 text-2xl font-semibold text-success uppercase tracking-wide">✓ Presente</span>}
            </div>
          ))}
        </div>
      )}

      {lista === "criancas" && (
        <div className="rounded-2xl border border-border/60 bg-card shadow-card overflow-hidden">
          <div className="border-b border-border/60 px-4 py-3 flex items-center justify-between">
            <h3 className="font-display text-3xl font-semibold flex items-center gap-2"><Baby className="h-4 w-4 text-primary" /> Lista de Crianças</h3>
            <span className="text-xl text-muted-foreground">{criancasPresentes}/{children.length} presentes</span>
          </div>
          {children.length === 0 && <p className="p-6 text-center text-xl text-muted-foreground">Nenhuma criança confirmada ainda.</p>}
          {children.map((c, i) => {
            const parent = guests.find((g) => c.familyId ? g.familyId === c.familyId : g.id === c.guestId);
            return (
              <div key={c.id} role="button" tabIndex={0} onClick={() => updateChild(c.id, { attended: !c.attended })} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); updateChild(c.id, { attended: !c.attended }); } }} className={`flex cursor-pointer items-center gap-3 px-4 py-3 ${i > 0 ? "border-t border-border/40" : ""} ${c.attended ? "bg-success/5" : ""} transition-colors`}>
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 transition-all ${c.attended ? "border-success bg-success text-white" : "border-border bg-card"}`}>
                  {c.attended && <CircleCheck className="h-5 w-5" />}
                </span>
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display font-bold text-2xl ${c.attended ? "bg-success/20 text-success" : "bg-accent text-accent-foreground"}`}>
                  {c.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-medium text-2xl truncate ${c.attended ? "line-through text-muted-foreground" : ""}`}>{c.name}</div>
                  <div className="text-xl text-muted-foreground">
                    {c.age != null ? `${c.age} anos` : "Idade não informada"}
                    {parent ? ` • filho(a) de ${parent.name}` : ""}
                  </div>
                </div>
                {c.attended && <span className="shrink-0 rounded-full bg-success/15 px-2 py-0.5 text-2xl font-semibold text-success uppercase tracking-wide">✓ Presente</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

async function copyLinkToClipboard(url: string) {
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    window.prompt("Copie o link:", url);
  }
}

// ✅ v11 — agora chama a RPC create_family_link em vez de mexer direto na tabela.
// A RPC já cuida de reaproveitar token existente e calcular expires_at no banco.
function ConfirmLinkBtn({ familyId, eventId }: { familyId: string; eventId: string }) {
  const { createFamilyLink } = useNiverStore();
  const [status, setStatus] = useState("idle");

  async function handle() {
    setStatus("loading");
    try {
      const { token } = await createFamilyLink(eventId, familyId);
      const url = `${window.location.origin}/confirm/${encodeURIComponent(token)}`;
      await copyLinkToClipboard(url);
      setStatus("copied");
    } catch (error) {
      console.error("Falha ao gerar link de confirmação:", error);
      setStatus("error");
    } finally {
      setTimeout(() => setStatus("idle"), 2500);
    }
  }

  const label = { idle: "📲 Copiar link", loading: "Gerando...", copied: "✓ Copiado!", error: "Erro" };

  return (
    <button
      type="button"
      onClick={handle}
      className="rounded-full border border-input bg-gradient-to-r from-violet-500 to-blue-500 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
    >
      {label[status as keyof typeof label]}
    </button>
  );
}

// ✅ NOVO v11 — link único do evento, pra mandar num grupo (WhatsApp etc).
// Cada resposta por esse link vira uma família nova; a família recebe um
// link pessoal próprio (gerado no submit) pra editar depois.
function EventGroupLinkCard({ eventId }: { eventId: string }) {
  const { createEventLink } = useNiverStore();
  const [status, setStatus] = useState("idle");

  async function handle() {
    setStatus("loading");
    try {
      const { token } = await createEventLink(eventId);
      const url = `${window.location.origin}/confirm/${encodeURIComponent(token)}`;
      await copyLinkToClipboard(url);
      setStatus("copied");
    } catch (error) {
      console.error("Falha ao gerar link do grupo:", error);
      setStatus("error");
    } finally {
      setTimeout(() => setStatus("idle"), 2500);
    }
  }

  const label = {
    idle: "📋 Copiar link do grupo",
    loading: "Gerando...",
    copied: "✓ Link copiado!",
    error: "Erro ao gerar link",
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-card">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
        <Users className="h-6 w-6" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-lg text-emerald-900">Link único do evento</div>
        <div className="mt-0.5 text-base text-emerald-700/80">
          Um só link pra mandar no grupo. Cada família que abrir e preencher entra automaticamente na lista.
        </div>
      </div>
      <button
        type="button"
        onClick={handle}
        className="shrink-0 rounded-full bg-emerald-600 px-3 py-1.5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700"
      >
        {label[status as keyof typeof label]}
      </button>
    </div>
  );
}

// ✅ NOVO v11 — botão que cria uma família vazia + link de autocadastro
function InviteByLinkBtn({ eventId }: { eventId: string }) {
  const { createFamilyLink } = useNiverStore();
  const [status, setStatus] = useState("idle");

  async function handle() {
    setStatus("loading");
    try {
      const { token } = await createFamilyLink(eventId); // sem familyId → família nova vazia
      const url = `${window.location.origin}/confirm/${encodeURIComponent(token)}`;
      await copyLinkToClipboard(url);
      setStatus("copied");
    } catch (error) {
      console.error("Falha ao gerar link de convite:", error);
      setStatus("error");
    } finally {
      setTimeout(() => setStatus("idle"), 2500);
    }
  }

  const label = {
    idle: "🔗 Link pra 1 família específica",
    loading: "Gerando...",
    copied: "✓ Link copiado!",
    error: "Erro ao gerar link",
  };

  return (
    <Button type="button" variant="ghost" onClick={handle}>
      {label[status as keyof typeof label]}
    </Button>
  );
}

// ✅ Lista de presença para imprimir/salvar em PDF (botão na aba Ajustes).
// Na tela fica escondida; só aparece na impressão (ver .presenca-print em styles.css).
// Mesmo recorte da aba Presença: só adultos e crianças com status "confirmed".
function ListaPresencaPrint({ eventId }: { eventId: string }) {
  const state = useNiverStore();
  const event = state.events.find((e) => e.id === eventId)!;
  // Vai como portal direto no body (só no cliente): na impressão o resto da
  // página some do layout com display:none, sem deixar páginas em branco no fim.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const guests = state.guests
    .filter((g) => g.eventId === eventId && g.status === "confirmed")
    .sort((a, b) => a.name.localeCompare(b.name));
  const confirmedGuestIds = new Set(guests.map((g) => g.id));
  const confirmedFamilyIds = new Set(
    guests.map((g) => g.familyId).filter(Boolean) as string[]
  );
  const children = state.children
    .filter((c) => {
      if (c.familyId) return confirmedFamilyIds.has(c.familyId);
      return confirmedGuestIds.has(c.guestId);
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const adultosPresentes = guests.filter((g) => g.attended).length;
  const criancasPresentes = children.filter((c) => c.attended).length;
  const dataFmt =
    event.date && isValid(parseISO(event.date))
      ? format(parseISO(event.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
      : event.date ?? "";
  const geradoEm = format(new Date(), "dd/MM/yyyy 'às' HH:mm");

  if (!mounted) return null;
  return createPortal(
    <div id="lista-presenca-print" className="presenca-print" aria-hidden="true">
      <h1>Lista de presença — {event.title}</h1>
      <p>
        {event.birthdayPerson ? `Aniversariante: ${event.birthdayPerson}` : ""}
        {dataFmt ? ` • ${dataFmt}` : ""}
        {event.time ? ` às ${event.time}` : ""}
      </p>
      <p>
        {event.locationName ?? ""}
        {event.address ? ` — ${event.address}` : ""}
      </p>
      <p>
        Adultos confirmados: {guests.length} ({adultosPresentes} presentes) • Crianças
        confirmadas: {children.length} ({criancasPresentes} presentes)
      </p>
      <p>Gerado em {geradoEm} pelo Niver</p>

      <h2>Adultos ({guests.length})</h2>
      {guests.length === 0 ? (
        <p>Nenhum adulto confirmado ainda.</p>
      ) : (
        <table>
          <thead>
            <tr><th>#</th><th>Nome</th><th>Telefone</th><th>Presente</th><th>Assinatura</th></tr>
          </thead>
          <tbody>
            {guests.map((g, i) => (
              <tr key={g.id}>
                <td>{i + 1}</td>
                <td>{g.name}{g.attended ? " ✓" : ""}</td>
                <td>{g.phone ?? "—"}</td>
                <td>☐</td>
                <td></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Crianças ({children.length})</h2>
      {children.length === 0 ? (
        <p>Nenhuma criança confirmada ainda.</p>
      ) : (
        <table>
          <thead>
            <tr><th>#</th><th>Nome</th><th>Idade</th><th>Responsável</th><th>Presente</th><th>Assinatura</th></tr>
          </thead>
          <tbody>
            {children.map((c, i) => {
              const parent = guests.find((g) => c.familyId ? g.familyId === c.familyId : g.id === c.guestId);
              return (
                <tr key={c.id}>
                  <td>{i + 1}</td>
                  <td>{c.name}{c.attended ? " ✓" : ""}</td>
                  <td>{c.age != null ? `${c.age} anos` : "—"}</td>
                  <td>{parent ? parent.name : "—"}</td>
                  <td>☐</td>
                  <td></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>,
    document.body
  );
}
function ConfigTab({ eventId }: { eventId: string }) {
  const state = useNiverStore();
  const navigate = useNavigate();
const event = state.events.find((e) => e.id === eventId)!;
  const [f, setF] = useState({
    title: event.title,
    birthdayPerson: event.birthdayPerson,
    date: event.date ?? "",
    time: event.time ?? "",
    locationName: event.locationName ?? "",
    address: event.address ?? "",
    notes: event.notes ?? "",
    adultFreeLimit: event.adultFreeLimit,
    childFreeLimit: event.childFreeLimit,
    adultOveragePrice: event.adultOveragePrice ?? 0,
    childOveragePrice: event.childOveragePrice ?? 0,
    childPayingAge: event.childPayingAge ?? 5, // ✅ NOVO v9
  });

  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [inviteRole, setInviteRole] = useState<"viewer" | "editor">("viewer");
  const [generatingInvite, setGeneratingInvite] = useState(false);
  const [copied, setCopied] = useState(false);

  async function gerarConvite() {
    setGeneratingInvite(true);
    const token = await state.createInvite(eventId, inviteRole);
    if (token) setInviteLink(`${window.location.origin}/invite/${token}`);
    setGeneratingInvite(false);
  }

  function copiarLink() {
    if (!inviteLink) return;
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function save() { state.updateEvent(eventId, f); }
  // ✅ Gera a lista de presença em PDF: abre a impressão do navegador com só
  // a lista (ver .presenca-print em styles.css) — no celular e no desktop a
  // opção "Salvar como PDF" aparece na janela de impressão.
  function gerarListaPresenca() {
    const tituloAnterior = document.title;
    document.title = `Lista de presença - ${event.title}`;
    const restaurar = () => {
      document.title = tituloAnterior;
      window.removeEventListener("afterprint", restaurar);
    };
    window.addEventListener("afterprint", restaurar);
    window.print();
  }
  async function remove() {
    if (confirm("Excluir esta festa? Essa ação não pode ser desfeita.")) {
      await state.deleteEvent(eventId);
      navigate({ to: "/" });
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
        <h3 className="font-display text-2xl font-semibold">Dados da festa</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Field label="Nome"><TextInput value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="Aniversariante"><TextInput value={f.birthdayPerson} onChange={(e) => setF({ ...f, birthdayPerson: e.target.value })} /></Field>
          <Field label="Data"><TextInput type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Horário"><TextInput type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>
          <Field label="Local"><TextInput value={f.locationName} onChange={(e) => setF({ ...f, locationName: e.target.value })} /></Field>
          <Field label="Endereço"><TextInput value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Field label="Limite adultos não pagantes">
            <TextInput type="number" min={0} value={f.adultFreeLimit} onChange={(e) => setF({ ...f, adultFreeLimit: Number(e.target.value) })} />
          </Field>
          <Field label="Limite crianças não pagantes">
            <TextInput type="number" min={0} value={f.childFreeLimit} onChange={(e) => setF({ ...f, childFreeLimit: Number(e.target.value) })} />
          </Field>
          <Field label="Valor por adulto excedente (R$)" hint="Cobrado quando passa do limite">
            <TextInput type="number" min={0} step={0.01} placeholder="Ex: 50,00" value={f.adultOveragePrice} onChange={(e) => setF({ ...f, adultOveragePrice: Number(e.target.value) })} />
          </Field>
          <Field label="Valor por criança excedente (R$)" hint="Cobrado quando passa do limite">
            <TextInput type="number" min={0} step={0.01} placeholder="Ex: 30,00" value={f.childOveragePrice} onChange={(e) => setF({ ...f, childOveragePrice: Number(e.target.value) })} />
          </Field>
          {/* ✅ NOVO v9: idade mínima para criança pagar */}
          <Field label="Crianças pagam a partir de (anos)" hint="Abaixo dessa idade não entram no excedente">
            <TextInput type="number" min={0} max={18} value={f.childPayingAge} onChange={(e) => setF({ ...f, childPayingAge: Number(e.target.value) })} />
          </Field>
        </div>
        <Field label="Observações"><TextArea rows={3} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
        <div className="mt-4 flex justify-end"><Button onClick={save}>Salvar alterações</Button></div>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
        <h3 className="font-display text-2xl font-semibold">Compartilhar com a família</h3>
        <p className="mt-1 text-2xl text-muted-foreground">Gere um link para que a família possa acompanhar a festa.</p>
        <div className="mt-4 flex items-center gap-3">
          <select value={inviteRole} onChange={(e) => { setInviteLink(null); setInviteRole(e.target.value as "viewer" | "editor"); }}
            className="rounded-xl border border-input bg-card px-3 py-2.5 text-2xl shadow-sm focus:border-primary focus:ring-2 focus:ring-ring">
            <option value="viewer">Visualizar</option>
            <option value="editor">Editar</option>
          </select>
          <Button onClick={gerarConvite} disabled={generatingInvite}>
            {generatingInvite ? "Gerando…" : "Gerar link"}
          </Button>
        </div>
        {inviteLink && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-muted/60 px-4 py-3">
            <input readOnly value={inviteLink} className="flex-1 min-w-0 bg-transparent text-xl outline-none text-muted-foreground" />
            <button onClick={copiarLink} className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-2xl font-semibold text-primary-foreground transition hover:opacity-90">
              {copied ? "✓ Copiado!" : "Copiar"}
            </button>
          </div>
        )}
      </div>

            <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
        <h3 className="font-display text-2xl font-semibold">Lista de presença</h3>
        <p className="mt-1 text-2xl text-muted-foreground">
          Gere a lista de presença em PDF com os adultos e as crianças confirmados, pronta para imprimir no dia da festa.
        </p>
        <Button className="mt-3" onClick={gerarListaPresenca}>
          <Printer className="h-4 w-4" /> Gerar lista de presença (PDF)
        </Button>
        <p className="mt-2 text-xl text-muted-foreground">Abre a impressão do navegador — escolha “Salvar como PDF”.</p>
        <ListaPresencaPrint eventId={eventId} />
      </div>
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
        <h3 className="font-display text-2xl font-semibold text-destructive">Zona perigosa</h3>
        <p className="mt-1 text-2xl text-muted-foreground">Excluir a festa remove convidados e crianças vinculados.</p>
        <Button variant="danger" className="mt-3" onClick={remove}><Trash2 className="h-4 w-4" /> Excluir festa</Button>
      </div>
    </div>
  );
}
