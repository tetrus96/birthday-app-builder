import { jsxs, jsx } from "react/jsx-runtime";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { A as AppShell } from "./AppShell-D01VUNvw.js";
import { B as Button, F as Field, T as TextInput, a as TextArea } from "./Field-DYTZ3m0K.js";
import { A as AuthGuard } from "./AuthGuard-CXV0sAZy.js";
import { u as useNiverStore, g as getEventMetrics } from "./niver-store-BT-TRCEH.js";
import { s as supabase } from "./supabase-Rz7pTfiC.js";
import { ArrowLeft, Calendar, MapPin, BarChart3, Users, Baby, Gift, ClipboardList, Settings, CheckCircle2, Clock, XCircle, DollarSign, Search, Plus, ChevronUp, ChevronDown, Trash2, CircleCheck } from "lucide-react";
import { isValid, parseISO, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { a as Route } from "./router-DQ6js2-7.js";
import "./useSession-3Nsmlub8.js";
import "zustand";
import "@supabase/supabase-js";
import "@tanstack/react-query";
import "zod";
function StatCard({
  label,
  value,
  icon,
  hint,
  tone = "default"
}) {
  const tones = {
    default: "bg-card",
    primary: "bg-gradient-primary text-primary-foreground border-transparent",
    success: "bg-card border-l-4 border-l-success",
    warning: "bg-card border-l-4 border-l-warning",
    danger: "bg-card border-l-4 border-l-destructive"
  };
  return /* @__PURE__ */ jsxs("div", { className: `rounded-2xl border border-border/60 p-4 shadow-card ${tones[tone]}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: `text-xs font-medium uppercase tracking-wider ${tone === "primary" ? "text-primary-foreground/80" : "text-muted-foreground"}`, children: label }),
      icon && /* @__PURE__ */ jsx("span", { className: tone === "primary" ? "text-primary-foreground/90" : "text-primary", children: icon })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mt-2 font-display text-2xl font-bold leading-none sm:text-3xl", children: value }),
    hint && /* @__PURE__ */ jsx("div", { className: `mt-1.5 text-xs ${tone === "primary" ? "text-primary-foreground/80" : "text-muted-foreground"}`, children: hint })
  ] });
}
function LimitBar({ label, used, limit }) {
  const pct = limit ? Math.min(100, used / limit * 100) : 0;
  const over = limit > 0 && used > limit;
  const tone = !limit ? "muted" : over ? "danger" : pct >= 80 ? "warning" : "success";
  const colors = {
    muted: "bg-muted-foreground/30",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-destructive"
  };
  const labels = {
    muted: "Sem limite definido",
    success: "Dentro do limite",
    warning: "Atenção: próximo do limite",
    danger: `Excedido em ${used - limit}`
  };
  return /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-4 shadow-card", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between", children: [
      /* @__PURE__ */ jsx("h4", { className: "font-display font-semibold", children: label }),
      /* @__PURE__ */ jsxs("span", { className: "text-sm tabular-nums text-muted-foreground", children: [
        /* @__PURE__ */ jsx("strong", { className: "text-foreground", children: used }),
        " / ",
        limit || "∞"
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mt-3 h-2.5 w-full overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ jsx("div", { className: `h-full rounded-full transition-all ${colors[tone]}`, style: { width: `${limit ? pct : 0}%` } }) }),
    /* @__PURE__ */ jsx("p", { className: `mt-2 text-xs ${tone === "danger" ? "text-destructive font-medium" : tone === "warning" ? "text-warning font-medium" : "text-muted-foreground"}`, children: labels[tone] })
  ] });
}
function EventPage() {
  const {
    eventId
  } = Route.useParams();
  const state = useNiverStore();
  const loadEvent = useNiverStore((s) => s.loadEvent);
  const event = state.events.find((e) => e.id === eventId);
  const [tab, setTab] = useState("resumo");
  useEffect(() => {
    loadEvent(eventId);
  }, [eventId, loadEvent]);
  if (!event) {
    return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-8 text-center shadow-card", children: [
      /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-semibold", children: "Festa não encontrada" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "Talvez ela tenha sido excluída." }),
      /* @__PURE__ */ jsx(Link, { to: "/app", className: "mt-4 inline-flex rounded-full bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft", children: "Voltar" })
    ] }) });
  }
  const metrics = getEventMetrics(eventId, state);
  const dt = event.date && isValid(parseISO(event.date)) ? format(parseISO(event.date), "dd 'de' MMMM 'de' yyyy", {
    locale: ptBR
  }) : "Sem data";
  const isOwner = !event.myRole || event.myRole === "owner" || event.myRole === "editor";
  const allTabs = [{
    id: "resumo",
    label: "Resumo",
    icon: /* @__PURE__ */ jsx(BarChart3, { className: "h-4 w-4" })
  }, {
    id: "convidados",
    label: "Convidados",
    icon: /* @__PURE__ */ jsx(Users, { className: "h-4 w-4" })
  }, {
    id: "criancas",
    label: "Crianças",
    icon: /* @__PURE__ */ jsx(Baby, { className: "h-4 w-4" })
  }, {
    id: "lembrancas",
    label: "Lembranças",
    icon: /* @__PURE__ */ jsx(Gift, { className: "h-4 w-4" })
  }, {
    id: "presenca",
    label: "Presença",
    icon: /* @__PURE__ */ jsx(ClipboardList, { className: "h-4 w-4" })
  }, {
    id: "config",
    label: "Ajustes",
    icon: /* @__PURE__ */ jsx(Settings, { className: "h-4 w-4" }),
    ownerOnly: true
  }];
  const tabs = allTabs.filter((t) => !t.ownerOnly || isOwner);
  return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxs(Link, { to: "/app", className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground", children: [
      /* @__PURE__ */ jsx(ArrowLeft, { className: "h-4 w-4" }),
      " Minhas festas"
    ] }),
    /* @__PURE__ */ jsxs("header", { className: "relative overflow-hidden rounded-3xl bg-gradient-festive p-6 text-primary-foreground shadow-glow sm:p-8", children: [
      /* @__PURE__ */ jsx("div", { className: "absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold leading-tight sm:text-4xl", children: event.title }),
          /* @__PURE__ */ jsxs("p", { className: "mt-1 text-primary-foreground/90", children: [
            "🎂 ",
            event.birthdayPerson
          ] })
        ] }),
        event.myRole === "viewer" && /* @__PURE__ */ jsx("span", { className: "shrink-0 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur", children: "👁 Convidado" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-primary-foreground/90", children: [
        /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsx(Calendar, { className: "h-4 w-4" }),
          dt,
          event.time ? ` • ${event.time}` : ""
        ] }),
        event.locationName && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsx(MapPin, { className: "h-4 w-4" }),
          event.locationName
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("nav", { className: "-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0", children: /* @__PURE__ */ jsx("div", { className: "flex w-max min-w-full gap-1.5 rounded-full bg-card/70 p-1.5 shadow-card backdrop-blur sm:w-full sm:justify-center", children: tabs.map((t) => /* @__PURE__ */ jsxs("button", { onClick: () => setTab(t.id), className: `inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${tab === t.id ? "bg-gradient-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`, children: [
      t.icon,
      t.label
    ] }, t.id)) }) }),
    /* @__PURE__ */ jsxs("div", { className: "animate-in fade-in-50 duration-300", children: [
      tab === "resumo" && /* @__PURE__ */ jsx(Resumo, { metrics }),
      tab === "convidados" && /* @__PURE__ */ jsx(ConvidadosTab, { eventId }),
      tab === "criancas" && /* @__PURE__ */ jsx(CriancasTab, { eventId }),
      tab === "lembrancas" && /* @__PURE__ */ jsx(LembrancasTab, { eventId }),
      tab === "presenca" && /* @__PURE__ */ jsx(PresencaTab, { eventId }),
      tab === "config" && isOwner && /* @__PURE__ */ jsx(ConfigTab, { eventId })
    ] })
  ] }) });
}
function Resumo({
  metrics
}) {
  const totalConfirmed = metrics.totalConfirmedAdults + metrics.totalConfirmedChildren;
  const totalAttended = metrics.attendedAdults + metrics.attendedChildren;
  const attendancePct = totalConfirmed > 0 ? Math.round(totalAttended / totalConfirmed * 100) : 0;
  return /* @__PURE__ */ jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-4", children: [
      /* @__PURE__ */ jsx(StatCard, { label: "Total", value: metrics.totalPeople, icon: /* @__PURE__ */ jsx(Users, { className: "h-4 w-4" }), hint: `${metrics.totalConfirmedAdults} adultos + ${metrics.totalConfirmedChildren} crianças`, tone: "primary" }),
      /* @__PURE__ */ jsx(StatCard, { label: "Confirmados", value: metrics.confirmed, icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "h-4 w-4" }), tone: "success" }),
      /* @__PURE__ */ jsx(StatCard, { label: "Pendentes", value: metrics.pending, icon: /* @__PURE__ */ jsx(Clock, { className: "h-4 w-4" }), tone: "warning" }),
      /* @__PURE__ */ jsx(StatCard, { label: "Não vão", value: metrics.declined, icon: /* @__PURE__ */ jsx(XCircle, { className: "h-4 w-4" }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsx(LimitBar, { label: "Adultos não pagantes", used: metrics.totalConfirmedAdults, limit: metrics.adultLimit }),
      /* @__PURE__ */ jsx(LimitBar, { label: "Crianças não pagantes", used: metrics.totalConfirmedChildren, limit: metrics.childLimit })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-muted/40 px-4 py-3 text-xs text-muted-foreground", children: [
      "🧒 Crianças pagantes consideradas a partir de ",
      /* @__PURE__ */ jsxs("strong", { className: "text-foreground", children: [
        metrics.childPayingAge,
        " anos"
      ] }),
      ". Crianças abaixo dessa idade ou sem idade informada não entram no cálculo de excedente."
    ] }),
    metrics.totalOverageCost > 0 && /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-3", children: [
      /* @__PURE__ */ jsx(StatCard, { label: "Adultos excedentes", value: metrics.adultOverage, hint: `R$ ${metrics.adultOveragePrice.toFixed(2)} cada → R$ ${metrics.adultOverageTotal.toFixed(2)}`, tone: "warning", icon: /* @__PURE__ */ jsx(Users, { className: "h-4 w-4" }) }),
      /* @__PURE__ */ jsx(StatCard, { label: "Crianças excedentes", value: metrics.childOverage, hint: `R$ ${metrics.childOveragePrice.toFixed(2)} cada → R$ ${metrics.childOverageTotal.toFixed(2)} (≥${metrics.childPayingAge} anos)`, tone: "warning", icon: /* @__PURE__ */ jsx(Baby, { className: "h-4 w-4" }) }),
      /* @__PURE__ */ jsx(StatCard, { label: "Total excedente", value: `R$ ${metrics.totalOverageCost.toFixed(2)}`, hint: "Adultos + crianças", tone: "primary", icon: /* @__PURE__ */ jsx(DollarSign, { className: "h-4 w-4" }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-5 shadow-card", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(ClipboardList, { className: "h-5 w-5 text-primary" }),
          /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold text-foreground", children: "Presença no dia" })
        ] }),
        totalConfirmed > 0 && /* @__PURE__ */ jsxs("span", { className: "rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary", children: [
          attendancePct,
          "% presentes"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 grid grid-cols-2 gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-muted/50 p-4 text-center", children: [
          /* @__PURE__ */ jsx("div", { className: "font-display text-3xl font-bold text-foreground", children: metrics.attendedAdults }),
          /* @__PURE__ */ jsx("div", { className: "mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground", children: "Adultos" }),
          /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-xs text-muted-foreground", children: [
            "de ",
            metrics.totalConfirmedAdults,
            " confirmados"
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-muted/50 p-4 text-center", children: [
          /* @__PURE__ */ jsx("div", { className: "font-display text-3xl font-bold text-foreground", children: metrics.attendedChildren }),
          /* @__PURE__ */ jsx("div", { className: "mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground", children: "Crianças" }),
          /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-xs text-muted-foreground", children: [
            "de ",
            metrics.totalConfirmedChildren,
            " confirmadas"
          ] })
        ] })
      ] }),
      totalAttended === 0 && /* @__PURE__ */ jsxs("p", { className: "mt-3 text-center text-xs text-muted-foreground", children: [
        "Nenhuma presença marcada ainda. Use a aba ",
        /* @__PURE__ */ jsx("strong", { className: "text-foreground", children: "Presença" }),
        " no dia da festa."
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-5 shadow-card", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-primary", children: [
          /* @__PURE__ */ jsx(Gift, { className: "h-5 w-5" }),
          /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold text-foreground", children: "Lembranças" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-end gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "font-display text-4xl font-bold", children: metrics.totalGifts }),
          /* @__PURE__ */ jsx("span", { className: "pb-1 text-sm text-muted-foreground", children: "unidades" })
        ] }),
        /* @__PURE__ */ jsxs("p", { className: "mt-1 text-xs text-muted-foreground", children: [
          "Base ",
          metrics.baseGifts,
          " + ",
          metrics.extraGifts,
          " extras"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-5 shadow-card", children: [
        /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold", children: "Crianças por faixa etária" }),
        /* @__PURE__ */ jsx("div", { className: "mt-3 grid grid-cols-5 gap-2 text-center", children: Object.entries(metrics.ageBuckets).map(([k, v]) => /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-muted/60 p-2", children: [
          /* @__PURE__ */ jsx("div", { className: "font-display text-lg font-bold", children: v }),
          /* @__PURE__ */ jsx("div", { className: "text-[10px] uppercase tracking-wider text-muted-foreground", children: k })
        ] }, k)) })
      ] })
    ] })
  ] });
}
function StatusPill({
  status
}) {
  const map = {
    confirmed: {
      label: "Confirmado",
      cls: "bg-success/15 text-success"
    },
    pending: {
      label: "Pendente",
      cls: "bg-warning/15 text-warning"
    },
    declined: {
      label: "Não vai",
      cls: "bg-destructive/15 text-destructive"
    }
  };
  const v = map[status];
  return /* @__PURE__ */ jsx("span", { className: `rounded-full px-2 py-0.5 text-xs font-medium ${v.cls}`, children: v.label });
}
function ConvidadosTab({
  eventId
}) {
  const state = useNiverStore();
  const {
    addGuest,
    updateGuest,
    deleteGuest,
    addChild
  } = state;
  const event = state.events.find((e) => e.id === eventId);
  const isOwner = event ? !event.myRole || event.myRole === "owner" || event.myRole === "editor" : false;
  const guests = state.guests.filter((g) => g.eventId === eventId);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showForm, setShowForm] = useState(guests.length === 0);
  const [expanded, setExpanded] = useState(null);
  const emptyForm = {
    pai: {
      name: "",
      phone: "",
      status: "pending",
      notes: ""
    },
    mae: {
      name: "",
      phone: "",
      status: "pending",
      notes: ""
    },
    outro: {
      name: "",
      phone: "",
      status: "pending",
      notes: ""
    },
    children: [{
      slot: "crianca1",
      name: "",
      age: ""
    }, {
      slot: "crianca2",
      name: "",
      age: ""
    }, {
      slot: "crianca3",
      name: "",
      age: ""
    }]
  };
  const [form, setForm] = useState(emptyForm);
  const filtered = useMemo(() => {
    return guests.filter((g) => statusFilter === "all" ? true : g.status === statusFilter).filter((g) => g.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  }, [guests, q, statusFilter]);
  async function submitNew(e) {
    e.preventDefault();
    const hasPai = form.pai.name.trim();
    const hasMae = form.mae.name.trim();
    const hasOutro = form.outro.name.trim();
    if (!hasPai && !hasMae && !hasOutro) return;
    const familyId = crypto.randomUUID();
    let firstGuestId = null;
    if (hasPai) {
      const id = await addGuest({
        eventId,
        role: "pai",
        name: form.pai.name.trim(),
        phone: form.pai.phone,
        status: form.pai.status,
        notes: form.pai.notes,
        familyId,
        attended: false
      });
      if (!firstGuestId) firstGuestId = id;
    }
    if (hasMae) {
      const id = await addGuest({
        eventId,
        role: "mae",
        name: form.mae.name.trim(),
        phone: form.mae.phone,
        status: form.mae.status,
        notes: form.mae.notes,
        familyId,
        attended: false
      });
      if (!firstGuestId) firstGuestId = id;
    }
    if (hasOutro) {
      const id = await addGuest({
        eventId,
        role: "outro",
        name: form.outro.name.trim(),
        phone: form.outro.phone,
        status: form.outro.status,
        notes: form.outro.notes,
        familyId,
        attended: false
      });
      if (!firstGuestId) firstGuestId = id;
    }
    if (firstGuestId) {
      for (const c of form.children) {
        if (c.name.trim()) {
          await addChild({
            guestId: firstGuestId,
            familyId,
            name: c.name.trim(),
            age: c.age ? Number(c.age) : null,
            gender: "",
            needsGift: true,
            slot: c.slot
          });
        }
      }
    }
    setForm(emptyForm);
    setShowForm(false);
  }
  function updateFormChild(i, field, value) {
    const updated = [...form.children];
    updated[i] = {
      ...updated[i],
      [field]: value
    };
    setForm({
      ...form,
      children: updated
    });
  }
  const roleBg = {
    pai: "bg-blue-100 text-blue-800",
    mae: "bg-purple-100 text-purple-800",
    outro: "bg-muted text-muted-foreground"
  };
  const roleLabel = {
    pai: "PAI",
    mae: "MÃE",
    outro: "OUTRO"
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 sm:flex-row sm:items-center", children: [
      /* @__PURE__ */ jsxs("div", { className: "relative flex-1", children: [
        /* @__PURE__ */ jsx(Search, { className: "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }),
        /* @__PURE__ */ jsx("input", { value: q, onChange: (e) => setQ(e.target.value), placeholder: "Buscar convidado...", className: "w-full rounded-full border border-input bg-card py-2.5 pl-10 pr-4 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring" })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "flex gap-1.5 overflow-x-auto", children: ["all", "confirmed", "pending", "declined"].map((s) => /* @__PURE__ */ jsx("button", { onClick: () => setStatusFilter(s), className: `shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${statusFilter === s ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"}`, children: s === "all" ? "Todos" : s === "confirmed" ? "Confirmados" : s === "pending" ? "Pendentes" : "Não vão" }, s)) }),
      /* @__PURE__ */ jsxs(Button, { onClick: () => setShowForm((v) => !v), children: [
        /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
        " Convidado"
      ] })
    ] }),
    showForm && /* @__PURE__ */ jsxs("form", { onSubmit: submitNew, className: "rounded-2xl border border-border/60 bg-card p-4 shadow-card space-y-5", children: [
      ["pai", "mae", "outro"].map((papel) => /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: papel === "pai" ? "Pai" : papel === "mae" ? "Mãe" : "Outro responsável" }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsx(Field, { label: "Nome", children: /* @__PURE__ */ jsx(TextInput, { placeholder: `Nome ${papel === "pai" ? "do pai" : papel === "mae" ? "da mãe" : ""}`, value: form[papel].name, onChange: (e) => setForm({
            ...form,
            [papel]: {
              ...form[papel],
              name: e.target.value
            }
          }) }) }),
          /* @__PURE__ */ jsx(Field, { label: "Telefone", children: /* @__PURE__ */ jsx(TextInput, { value: form[papel].phone, onChange: (e) => setForm({
            ...form,
            [papel]: {
              ...form[papel],
              phone: e.target.value
            }
          }) }) }),
          /* @__PURE__ */ jsx(Field, { label: "Status", children: /* @__PURE__ */ jsxs("select", { value: form[papel].status, onChange: (e) => setForm({
            ...form,
            [papel]: {
              ...form[papel],
              status: e.target.value
            }
          }), className: "w-full rounded-xl border border-input bg-card px-4 py-2.5 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-ring", children: [
            /* @__PURE__ */ jsx("option", { value: "pending", children: "Pendente" }),
            /* @__PURE__ */ jsx("option", { value: "confirmed", children: "Confirmado" }),
            /* @__PURE__ */ jsx("option", { value: "declined", children: "Não vai" })
          ] }) }),
          /* @__PURE__ */ jsx(Field, { label: "Observações", children: /* @__PURE__ */ jsx(TextInput, { value: form[papel].notes, onChange: (e) => setForm({
            ...form,
            [papel]: {
              ...form[papel],
              notes: e.target.value
            }
          }) }) })
        ] }),
        papel !== "outro" && /* @__PURE__ */ jsx("div", { className: "mt-4 border-t border-border/40" })
      ] }, papel)),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: "Crianças (opcional)" }),
        /* @__PURE__ */ jsx("div", { className: "space-y-2", children: form.children.map((c, i) => /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[1fr_80px] gap-2 items-end", children: [
          /* @__PURE__ */ jsx(Field, { label: `Criança ${i + 1}`, children: /* @__PURE__ */ jsx(TextInput, { placeholder: `Nome da criança ${i + 1}`, value: c.name, onChange: (e) => updateFormChild(i, "name", e.target.value) }) }),
          /* @__PURE__ */ jsx(Field, { label: "Idade", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, max: 18, placeholder: "—", value: c.age, onChange: (e) => updateFormChild(i, "age", e.target.value) }) })
        ] }, c.slot)) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-2", children: [
        /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", onClick: () => {
          setForm(emptyForm);
          setShowForm(false);
        }, children: "Cancelar" }),
        /* @__PURE__ */ jsx(Button, { type: "submit", children: "Adicionar" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
      filtered.length === 0 && /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground", children: "Nenhum convidado por aqui ainda." }),
      filtered.map((g) => {
        const childCount = g.familyId ? state.children.filter((c) => c.familyId === g.familyId).length : state.children.filter((c) => c.guestId === g.id).length;
        const open = expanded === g.id;
        const role = g.role;
        return /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card shadow-card", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 p-4", children: [
            /* @__PURE__ */ jsx("div", { className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground font-display font-bold", children: g.name.charAt(0).toUpperCase() }),
            /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                /* @__PURE__ */ jsx("span", { className: "font-medium truncate", children: g.name }),
                role && /* @__PURE__ */ jsx("span", { className: `shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleBg[role] ?? "bg-muted text-muted-foreground"}`, children: roleLabel[role] ?? role }),
                /* @__PURE__ */ jsx(StatusPill, { status: g.status })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-0.5 text-xs text-muted-foreground", children: [
                g.phone || "—",
                childCount > 0 && ` • ${childCount} ${childCount === 1 ? "criança" : "crianças"}`
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
              g.familyId && isOwner && /* @__PURE__ */ jsx(ConfirmLinkBtn, { familyId: g.familyId, eventId, eventDate: event?.date }),
              /* @__PURE__ */ jsx("button", { onClick: () => setExpanded(open ? null : g.id), className: "rounded-full p-2 text-muted-foreground hover:bg-muted", children: open ? /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" }) })
            ] })
          ] }),
          open && /* @__PURE__ */ jsxs("div", { className: "border-t border-border/60 p-4 space-y-4", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: "Editar informações" }),
            /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-2", children: [
              /* @__PURE__ */ jsx(Field, { label: "Nome", children: /* @__PURE__ */ jsx(TextInput, { value: g.name, onChange: (e) => updateGuest(g.id, {
                name: e.target.value
              }) }) }),
              /* @__PURE__ */ jsx(Field, { label: "Papel", children: /* @__PURE__ */ jsxs("select", { value: g.role ?? "outro", onChange: (e) => updateGuest(g.id, {
                role: e.target.value
              }), className: "w-full rounded-xl border border-input bg-card px-4 py-2.5 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-ring", children: [
                /* @__PURE__ */ jsx("option", { value: "pai", children: "Pai" }),
                /* @__PURE__ */ jsx("option", { value: "mae", children: "Mãe" }),
                /* @__PURE__ */ jsx("option", { value: "outro", children: "Outro" })
              ] }) }),
              /* @__PURE__ */ jsx(Field, { label: "Telefone", children: /* @__PURE__ */ jsx(TextInput, { value: g.phone ?? "", onChange: (e) => updateGuest(g.id, {
                phone: e.target.value
              }) }) }),
              /* @__PURE__ */ jsx(Field, { label: "Status", children: /* @__PURE__ */ jsxs("select", { value: g.status, onChange: (e) => updateGuest(g.id, {
                status: e.target.value
              }), className: "w-full rounded-xl border border-input bg-card px-4 py-2.5 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-ring", children: [
                /* @__PURE__ */ jsx("option", { value: "pending", children: "Pendente" }),
                /* @__PURE__ */ jsx("option", { value: "confirmed", children: "Confirmado" }),
                /* @__PURE__ */ jsx("option", { value: "declined", children: "Não vai" })
              ] }) }),
              /* @__PURE__ */ jsx(Field, { label: "Observações", children: /* @__PURE__ */ jsx(TextInput, { value: g.notes ?? "", onChange: (e) => updateGuest(g.id, {
                notes: e.target.value
              }) }) })
            ] }),
            /* @__PURE__ */ jsx(ChildrenSubList, { guestId: g.id, familyId: g.familyId }),
            /* @__PURE__ */ jsx("div", { className: "flex justify-end", children: /* @__PURE__ */ jsxs(Button, { variant: "danger", onClick: () => {
              if (confirm(`Excluir ${g.name}?`)) deleteGuest(g.id);
            }, children: [
              /* @__PURE__ */ jsx(Trash2, { className: "h-4 w-4" }),
              " Remover convidado"
            ] }) })
          ] })
        ] }, g.id);
      })
    ] })
  ] });
}
function ChildrenSubList({
  guestId,
  familyId
}) {
  const state = useNiverStore();
  const children = familyId ? state.children.filter((c) => c.familyId === familyId) : state.children.filter((c) => c.guestId === guestId);
  const [adding, setAdding] = useState(false);
  const [n, setN] = useState({
    name: "",
    age: 0,
    gender: "",
    needsGift: true
  });
  async function add(e) {
    e.preventDefault();
    if (!n.name.trim()) return;
    await state.addChild({
      guestId,
      familyId,
      name: n.name,
      age: n.age,
      gender: n.gender,
      needsGift: n.needsGift
    });
    setN({
      name: "",
      age: 0,
      gender: "",
      needsGift: true
    });
    setAdding(false);
  }
  return /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-muted/40 p-3", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsx("h5", { className: "font-display text-sm font-semibold", children: "Crianças vinculadas" }),
      /* @__PURE__ */ jsxs("button", { onClick: () => setAdding((v) => !v), className: "inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-primary shadow-sm hover:shadow", children: [
        /* @__PURE__ */ jsx(Plus, { className: "h-3 w-3" }),
        " Criança"
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-2 space-y-1.5", children: [
      children.length === 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "Sem crianças vinculadas." }),
      children.map((c) => /* @__PURE__ */ jsx(ChildRow, { child: c }, c.id)),
      adding && /* @__PURE__ */ jsxs("form", { onSubmit: add, className: "grid grid-cols-2 gap-2 rounded-lg bg-card p-2 sm:grid-cols-5", children: [
        /* @__PURE__ */ jsx("input", { required: true, placeholder: "Nome", value: n.name, onChange: (e) => setN({
          ...n,
          name: e.target.value
        }), className: "col-span-2 rounded-lg border border-input bg-background px-2 py-1.5 text-sm" }),
        /* @__PURE__ */ jsx("input", { type: "number", min: 0, max: 18, placeholder: "Idade", value: n.age, onChange: (e) => setN({
          ...n,
          age: Number(e.target.value)
        }), className: "rounded-lg border border-input bg-background px-2 py-1.5 text-sm" }),
        /* @__PURE__ */ jsxs("select", { value: n.gender, onChange: (e) => setN({
          ...n,
          gender: e.target.value
        }), className: "rounded-lg border border-input bg-background px-2 py-1.5 text-sm", children: [
          /* @__PURE__ */ jsx("option", { value: "", children: "—" }),
          /* @__PURE__ */ jsx("option", { value: "F", children: "F" }),
          /* @__PURE__ */ jsx("option", { value: "M", children: "M" })
        ] }),
        /* @__PURE__ */ jsx("button", { className: "rounded-lg bg-primary px-2 py-1.5 text-xs font-medium text-primary-foreground", children: "Add" })
      ] })
    ] })
  ] });
}
function ChildRow({
  child
}) {
  const {
    updateChild,
    deleteChild
  } = useNiverStore();
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-sm", children: [
    /* @__PURE__ */ jsx("input", { value: child.name, onChange: (e) => updateChild(child.id, {
      name: e.target.value
    }), className: "flex-1 min-w-0 bg-transparent outline-none" }),
    /* @__PURE__ */ jsx("input", { type: "number", min: 0, max: 18, value: child.age ?? 0, onChange: (e) => updateChild(child.id, {
      age: Number(e.target.value)
    }), className: "w-14 rounded bg-muted px-1.5 py-0.5 text-xs" }),
    /* @__PURE__ */ jsxs("label", { className: "inline-flex items-center gap-1 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx("input", { type: "checkbox", checked: child.needsGift, onChange: (e) => updateChild(child.id, {
        needsGift: e.target.checked
      }), className: "accent-primary" }),
      "lembrança"
    ] }),
    /* @__PURE__ */ jsx("button", { onClick: () => deleteChild(child.id), className: "rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive", children: /* @__PURE__ */ jsx(Trash2, { className: "h-3.5 w-3.5" }) })
  ] });
}
function CriancasTab({
  eventId
}) {
  const state = useNiverStore();
  const guests = state.guests.filter((g) => g.eventId === eventId);
  const guestById = new Map(guests.map((g) => [g.id, g]));
  const familyMembers = /* @__PURE__ */ new Map();
  for (const g of guests) {
    if (!g.familyId) continue;
    if (!familyMembers.has(g.familyId)) familyMembers.set(g.familyId, []);
    familyMembers.get(g.familyId).push(g.name);
  }
  const allFamilyIds = new Set(guests.map((g) => g.familyId).filter(Boolean));
  const declinedFamilies = /* @__PURE__ */ new Set();
  for (const fid of allFamilyIds) {
    const familyGuests = guests.filter((g) => g.familyId === fid);
    if (familyGuests.every((g) => g.status === "declined")) {
      declinedFamilies.add(fid);
    }
  }
  const children = state.children.filter((c) => guestById.has(c.guestId)).filter((c) => !c.familyId || !declinedFamilies.has(c.familyId)).sort((a, b) => (a.age ?? 0) - (b.age ?? 0));
  return /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-4 text-sm text-muted-foreground shadow-card", children: [
      "Visão geral de todas as crianças. Para adicionar, vá até a aba ",
      /* @__PURE__ */ jsx("strong", { className: "text-foreground", children: "Convidados" }),
      " e expanda o adulto responsável."
    ] }),
    children.length === 0 ? /* @__PURE__ */ jsx("div", { className: "rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground", children: "Nenhuma criança cadastrada." }) : /* @__PURE__ */ jsx("div", { className: "overflow-hidden rounded-2xl border border-border/60 bg-card shadow-card", children: children.map((c, i) => {
      const parentNames = c.familyId ? familyMembers.get(c.familyId) ?? [] : [guestById.get(c.guestId)?.name].filter(Boolean);
      const parentLabel = parentNames.length === 0 ? "" : parentNames.length === 1 ? `filho(a) de ${parentNames[0]}` : `filho(a) de ${parentNames.slice(0, -1).join(", ")} e ${parentNames[parentNames.length - 1]}`;
      return /* @__PURE__ */ jsxs("div", { className: `flex items-center gap-3 p-3 sm:p-4 ${i > 0 ? "border-t border-border/60" : ""}`, children: [
        /* @__PURE__ */ jsx("div", { className: "flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground", children: /* @__PURE__ */ jsx(Baby, { className: "h-4 w-4" }) }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsx("div", { className: "font-medium truncate", children: c.name }),
          /* @__PURE__ */ jsxs("div", { className: "text-xs text-muted-foreground", children: [
            c.age ?? "?",
            " anos",
            parentLabel ? ` • ${parentLabel}` : ""
          ] })
        ] }),
        c.needsGift && /* @__PURE__ */ jsxs("span", { className: "rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary", children: [
          /* @__PURE__ */ jsx(Gift, { className: "inline h-3 w-3" }),
          " lembrança"
        ] })
      ] }, c.id);
    }) })
  ] });
}
function LembrancasTab({
  eventId
}) {
  const state = useNiverStore();
  const m = getEventMetrics(eventId, state);
  const event = m.event;
  const [override, setOverride] = useState(event.giftManualOverride != null ? event.giftManualOverride.toString() : "");
  const [pct, setPct] = useState(event.giftExtraPercentage);
  function save() {
    state.updateEvent(eventId, {
      giftExtraPercentage: pct,
      giftManualOverride: override.trim() === "" ? null : Number(override)
    });
  }
  return /* @__PURE__ */ jsxs("div", { className: "space-y-5", children: [
    /* @__PURE__ */ jsxs("div", { className: "grid gap-3 sm:grid-cols-3", children: [
      /* @__PURE__ */ jsx(StatCard, { label: "Lembranças totais", value: m.totalGifts, icon: /* @__PURE__ */ jsx(Gift, { className: "h-4 w-4" }), tone: "primary" }),
      /* @__PURE__ */ jsx(StatCard, { label: "Base (1 por criança)", value: m.baseGifts, hint: "Confirmadas e que precisam" }),
      /* @__PURE__ */ jsx(StatCard, { label: "Extras", value: m.extraGifts, hint: `${event.giftExtraPercentage}% margem` })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-5 shadow-card", children: [
      /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold", children: "Configurar lembranças" }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsx(Field, { label: "% extra de lembranças", hint: "Para garantir que sobrem", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, max: 100, value: pct, onChange: (e) => setPct(Number(e.target.value)) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Quantidade manual (opcional)", hint: "Substitui o cálculo automático", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, value: override, onChange: (e) => setOverride(e.target.value), placeholder: "Ex: 50" }) })
      ] }),
      override.trim() !== "" && /* @__PURE__ */ jsxs("p", { className: "mt-2 text-xs text-warning", children: [
        "⚠️ Quantidade manual ativa (",
        override,
        "). Apague o valor para voltar ao cálculo automático (",
        m.baseGifts + m.extraGifts,
        ")."
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-4 flex justify-end", children: /* @__PURE__ */ jsx(Button, { onClick: save, children: "Salvar" }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-5 shadow-card", children: [
      /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold", children: "Por faixa etária" }),
      /* @__PURE__ */ jsx("div", { className: "mt-3 grid grid-cols-5 gap-2 text-center", children: Object.entries(m.ageBuckets).map(([k, v]) => /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-muted/60 p-3", children: [
        /* @__PURE__ */ jsx("div", { className: "font-display text-2xl font-bold", children: v }),
        /* @__PURE__ */ jsxs("div", { className: "mt-1 text-xs text-muted-foreground", children: [
          k,
          " anos"
        ] })
      ] }, k)) })
    ] })
  ] });
}
function PresencaTab({
  eventId
}) {
  const state = useNiverStore();
  const {
    updateGuest,
    updateChild
  } = state;
  const allGuests = state.guests.filter((g) => g.eventId === eventId);
  const guests = allGuests.filter((g) => g.status === "confirmed").sort((a, b) => a.name.localeCompare(b.name));
  const confirmedGuestIds = new Set(guests.map((g) => g.id));
  const confirmedFamilyIds = new Set(guests.map((g) => g.familyId).filter(Boolean));
  const children = state.children.filter((c) => {
    if (c.familyId) return confirmedFamilyIds.has(c.familyId);
    return confirmedGuestIds.has(c.guestId);
  }).sort((a, b) => a.name.localeCompare(b.name));
  const [lista, setLista] = useState("adultos");
  const adultosPresentes = guests.filter((g) => g.attended).length;
  const criancasPresentes = children.filter((c) => c.attended).length;
  const roleBg = {
    pai: "bg-blue-100 text-blue-800",
    mae: "bg-purple-100 text-purple-800",
    outro: "bg-muted text-muted-foreground"
  };
  const roleLabel = {
    pai: "PAI",
    mae: "MÃE",
    outro: "OUTRO"
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-4 shadow-card text-center", children: [
        /* @__PURE__ */ jsx("div", { className: "font-display text-3xl font-bold text-primary", children: adultosPresentes }),
        /* @__PURE__ */ jsx("div", { className: "mt-1 text-xs text-muted-foreground uppercase tracking-wider", children: "Adultos presentes" }),
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-muted-foreground", children: [
          "de ",
          guests.length,
          " confirmados"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-4 shadow-card text-center", children: [
        /* @__PURE__ */ jsx("div", { className: "font-display text-3xl font-bold text-accent-foreground", children: criancasPresentes }),
        /* @__PURE__ */ jsx("div", { className: "mt-1 text-xs text-muted-foreground uppercase tracking-wider", children: "Crianças presentes" }),
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-muted-foreground", children: [
          "de ",
          children.length,
          " confirmadas"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex gap-2 rounded-full bg-card/70 p-1.5 shadow-card w-fit", children: [
      /* @__PURE__ */ jsxs("button", { onClick: () => setLista("adultos"), className: `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${lista === "adultos" ? "bg-gradient-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:bg-muted"}`, children: [
        /* @__PURE__ */ jsx(Users, { className: "h-4 w-4" }),
        " Adultos"
      ] }),
      /* @__PURE__ */ jsxs("button", { onClick: () => setLista("criancas"), className: `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${lista === "criancas" ? "bg-gradient-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:bg-muted"}`, children: [
        /* @__PURE__ */ jsx(Baby, { className: "h-4 w-4" }),
        " Crianças"
      ] })
    ] }),
    lista === "adultos" && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card shadow-card overflow-hidden", children: [
      /* @__PURE__ */ jsxs("div", { className: "border-b border-border/60 px-4 py-3 flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs("h3", { className: "font-display font-semibold flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(Users, { className: "h-4 w-4 text-primary" }),
          " Lista de Adultos"
        ] }),
        /* @__PURE__ */ jsxs("span", { className: "text-xs text-muted-foreground", children: [
          adultosPresentes,
          "/",
          guests.length,
          " presentes"
        ] })
      ] }),
      guests.length === 0 && /* @__PURE__ */ jsx("p", { className: "p-6 text-center text-sm text-muted-foreground", children: "Nenhum adulto confirmado ainda." }),
      guests.map((g, i) => /* @__PURE__ */ jsxs("div", { className: `flex items-center gap-3 px-4 py-3 ${i > 0 ? "border-t border-border/40" : ""} ${g.attended ? "bg-success/5" : ""} transition-colors`, children: [
        /* @__PURE__ */ jsx("button", { onClick: () => updateGuest(g.id, {
          attended: !g.attended
        }), className: `flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 transition-all ${g.attended ? "border-success bg-success text-white" : "border-border bg-card hover:border-primary"}`, children: g.attended && /* @__PURE__ */ jsx(CircleCheck, { className: "h-5 w-5" }) }),
        /* @__PURE__ */ jsx("div", { className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display font-bold text-sm ${g.attended ? "bg-success/20 text-success" : "bg-gradient-primary text-primary-foreground"}`, children: g.name.charAt(0).toUpperCase() }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsx("div", { className: `font-medium truncate ${g.attended ? "line-through text-muted-foreground" : ""}`, children: g.name }),
          g.phone && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground", children: g.phone })
        ] }),
        g.role && /* @__PURE__ */ jsx("span", { className: `shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleBg[g.role] ?? "bg-muted text-muted-foreground"}`, children: roleLabel[g.role] ?? g.role }),
        g.attended && /* @__PURE__ */ jsx("span", { className: "shrink-0 rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success uppercase tracking-wide", children: "✓ Presente" })
      ] }, g.id))
    ] }),
    lista === "criancas" && /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card shadow-card overflow-hidden", children: [
      /* @__PURE__ */ jsxs("div", { className: "border-b border-border/60 px-4 py-3 flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs("h3", { className: "font-display font-semibold flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(Baby, { className: "h-4 w-4 text-primary" }),
          " Lista de Crianças"
        ] }),
        /* @__PURE__ */ jsxs("span", { className: "text-xs text-muted-foreground", children: [
          criancasPresentes,
          "/",
          children.length,
          " presentes"
        ] })
      ] }),
      children.length === 0 && /* @__PURE__ */ jsx("p", { className: "p-6 text-center text-sm text-muted-foreground", children: "Nenhuma criança confirmada ainda." }),
      children.map((c, i) => {
        const parent = guests.find((g) => c.familyId ? g.familyId === c.familyId : g.id === c.guestId);
        return /* @__PURE__ */ jsxs("div", { className: `flex items-center gap-3 px-4 py-3 ${i > 0 ? "border-t border-border/40" : ""} ${c.attended ? "bg-success/5" : ""} transition-colors`, children: [
          /* @__PURE__ */ jsx("button", { onClick: () => updateChild(c.id, {
            attended: !c.attended
          }), className: `flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 transition-all ${c.attended ? "border-success bg-success text-white" : "border-border bg-card hover:border-primary"}`, children: c.attended && /* @__PURE__ */ jsx(CircleCheck, { className: "h-5 w-5" }) }),
          /* @__PURE__ */ jsx("div", { className: `flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display font-bold text-sm ${c.attended ? "bg-success/20 text-success" : "bg-accent text-accent-foreground"}`, children: c.name.charAt(0).toUpperCase() }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx("div", { className: `font-medium truncate ${c.attended ? "line-through text-muted-foreground" : ""}`, children: c.name }),
            /* @__PURE__ */ jsxs("div", { className: "text-xs text-muted-foreground", children: [
              c.age != null ? `${c.age} anos` : "Idade não informada",
              parent ? ` • filho(a) de ${parent.name}` : ""
            ] })
          ] }),
          c.attended && /* @__PURE__ */ jsx("span", { className: "shrink-0 rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-semibold text-success uppercase tracking-wide", children: "✓ Presente" })
        ] }, c.id);
      })
    ] })
  ] });
}
function ConfirmLinkBtn({
  familyId,
  eventId,
  eventDate
}) {
  const [status, setStatus] = useState("idle");
  async function handle() {
    setStatus("loading");
    const expiresAt = eventDate ? (/* @__PURE__ */ new Date(eventDate + "T23:59:59-03:00")).toISOString() : null;
    try {
      const {
        data: existing,
        error: existingError
      } = await supabase.from("confirm_tokens").select("token").eq("event_id", eventId).eq("family_id", familyId).maybeSingle();
      if (existingError) throw existingError;
      let token = existing?.token;
      if (!token) {
        const {
          data: userData,
          error: userError
        } = await supabase.auth.getUser();
        if (userError) throw userError;
        const user = userData?.user;
        const generatedToken = crypto.randomUUID();
        const {
          data: inserted,
          error: insertError
        } = await supabase.from("confirm_tokens").insert({
          event_id: eventId,
          family_id: familyId,
          created_by: user?.id,
          expires_at: expiresAt,
          token: generatedToken
        }).select("token").single();
        if (insertError && !/duplicate|already exists|23505/i.test(insertError.message || insertError.details || "")) {
          throw insertError;
        }
        token = inserted?.token;
        if (!token) {
          const {
            data: reloaded,
            error: reloadError
          } = await supabase.from("confirm_tokens").select("token").eq("event_id", eventId).eq("family_id", familyId).maybeSingle();
          if (reloadError) throw reloadError;
          token = reloaded?.token;
        }
        if (!token) {
          throw new Error("Não foi possível carregar o token de confirmação.");
        }
      }
      if (!token) throw new Error("Não foi possível gerar o token de confirmação.");
      const encodedToken = encodeURIComponent(token);
      const url = `${window.location.origin}/confirm/${encodedToken}`;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        window.prompt("Copie o link:", url);
      }
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2500);
    } catch (error) {
      console.error("Falha ao gerar link de confirmação:", error);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2500);
    }
  }
  const label = {
    idle: "📲 Copiar link",
    loading: "Gerando...",
    copied: "✓ Copiado!",
    error: "Erro"
  };
  return /* @__PURE__ */ jsx("button", { type: "button", onClick: handle, className: "rounded-full border border-input bg-gradient-to-r from-violet-500 to-blue-500 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:brightness-110", children: label[status] });
}
function ConfigTab({
  eventId
}) {
  const state = useNiverStore();
  const navigate = useNavigate();
  const event = state.events.find((e) => e.id === eventId);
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
    childPayingAge: event.childPayingAge ?? 5
    // ✅ NOVO v9
  });
  const [inviteLink, setInviteLink] = useState(null);
  const [inviteRole, setInviteRole] = useState("viewer");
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
    setTimeout(() => setCopied(false), 2e3);
  }
  function save() {
    state.updateEvent(eventId, f);
  }
  async function remove() {
    if (confirm("Excluir esta festa? Essa ação não pode ser desfeita.")) {
      await state.deleteEvent(eventId);
      navigate({
        to: "/"
      });
    }
  }
  return /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-5 shadow-card", children: [
      /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold", children: "Dados da festa" }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsx(Field, { label: "Nome", children: /* @__PURE__ */ jsx(TextInput, { value: f.title, onChange: (e) => setF({
          ...f,
          title: e.target.value
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Aniversariante", children: /* @__PURE__ */ jsx(TextInput, { value: f.birthdayPerson, onChange: (e) => setF({
          ...f,
          birthdayPerson: e.target.value
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Data", children: /* @__PURE__ */ jsx(TextInput, { type: "date", value: f.date, onChange: (e) => setF({
          ...f,
          date: e.target.value
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Horário", children: /* @__PURE__ */ jsx(TextInput, { type: "time", value: f.time, onChange: (e) => setF({
          ...f,
          time: e.target.value
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Local", children: /* @__PURE__ */ jsx(TextInput, { value: f.locationName, onChange: (e) => setF({
          ...f,
          locationName: e.target.value
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Endereço", children: /* @__PURE__ */ jsx(TextInput, { value: f.address, onChange: (e) => setF({
          ...f,
          address: e.target.value
        }) }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsx(Field, { label: "Limite adultos não pagantes", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, value: f.adultFreeLimit, onChange: (e) => setF({
          ...f,
          adultFreeLimit: Number(e.target.value)
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Limite crianças não pagantes", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, value: f.childFreeLimit, onChange: (e) => setF({
          ...f,
          childFreeLimit: Number(e.target.value)
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Valor por adulto excedente (R$)", hint: "Cobrado quando passa do limite", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, step: 0.01, placeholder: "Ex: 50,00", value: f.adultOveragePrice, onChange: (e) => setF({
          ...f,
          adultOveragePrice: Number(e.target.value)
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Valor por criança excedente (R$)", hint: "Cobrado quando passa do limite", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, step: 0.01, placeholder: "Ex: 30,00", value: f.childOveragePrice, onChange: (e) => setF({
          ...f,
          childOveragePrice: Number(e.target.value)
        }) }) }),
        /* @__PURE__ */ jsx(Field, { label: "Crianças pagam a partir de (anos)", hint: "Abaixo dessa idade não entram no excedente", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, max: 18, value: f.childPayingAge, onChange: (e) => setF({
          ...f,
          childPayingAge: Number(e.target.value)
        }) }) })
      ] }),
      /* @__PURE__ */ jsx(Field, { label: "Observações", children: /* @__PURE__ */ jsx(TextArea, { rows: 3, value: f.notes, onChange: (e) => setF({
        ...f,
        notes: e.target.value
      }) }) }),
      /* @__PURE__ */ jsx("div", { className: "mt-4 flex justify-end", children: /* @__PURE__ */ jsx(Button, { onClick: save, children: "Salvar alterações" }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-border/60 bg-card p-5 shadow-card", children: [
      /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold", children: "Compartilhar com a família" }),
      /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: "Gere um link para que a família possa acompanhar a festa." }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 flex items-center gap-3", children: [
        /* @__PURE__ */ jsxs("select", { value: inviteRole, onChange: (e) => {
          setInviteLink(null);
          setInviteRole(e.target.value);
        }, className: "rounded-xl border border-input bg-card px-3 py-2 text-sm shadow-sm focus:border-primary focus:ring-2 focus:ring-ring", children: [
          /* @__PURE__ */ jsx("option", { value: "viewer", children: "Visualizar" }),
          /* @__PURE__ */ jsx("option", { value: "editor", children: "Editar" })
        ] }),
        /* @__PURE__ */ jsx(Button, { onClick: gerarConvite, disabled: generatingInvite, children: generatingInvite ? "Gerando…" : "Gerar link" })
      ] }),
      inviteLink && /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-center gap-2 rounded-xl bg-muted/60 px-4 py-3", children: [
        /* @__PURE__ */ jsx("input", { readOnly: true, value: inviteLink, className: "flex-1 min-w-0 bg-transparent text-sm outline-none text-muted-foreground" }),
        /* @__PURE__ */ jsx("button", { onClick: copiarLink, className: "shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90", children: copied ? "✓ Copiado!" : "Copiar" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "rounded-2xl border border-destructive/30 bg-destructive/5 p-5", children: [
      /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold text-destructive", children: "Zona perigosa" }),
      /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: "Excluir a festa remove convidados e crianças vinculados." }),
      /* @__PURE__ */ jsxs(Button, { variant: "danger", className: "mt-3", onClick: remove, children: [
        /* @__PURE__ */ jsx(Trash2, { className: "h-4 w-4" }),
        " Excluir festa"
      ] })
    ] })
  ] });
}
const SplitComponent = () => /* @__PURE__ */ jsx(AuthGuard, { children: /* @__PURE__ */ jsx(EventPage, {}) });
export {
  SplitComponent as component
};
