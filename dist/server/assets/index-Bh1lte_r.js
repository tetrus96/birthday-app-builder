import { jsx, jsxs } from "react/jsx-runtime";
import { Link, useNavigate } from "@tanstack/react-router";
import { useRef, useEffect, useState, useCallback } from "react";
import { u as useNiverStore } from "./niver-store-BT-TRCEH.js";
import { u as useSession } from "./useSession-3Nsmlub8.js";
import { s as supabase } from "./supabase-Rz7pTfiC.js";
import { A as AuthGuard } from "./AuthGuard-CXV0sAZy.js";
import { A as AppShell } from "./AppShell-D01VUNvw.js";
import { Sparkles, Plus, PartyPopper, Calendar, MapPin, Users, Baby, Gift } from "lucide-react";
import { isValid, parseISO, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import "zustand";
import "@supabase/supabase-js";
function useCreateFestaBtnHandler() {
  const session = useSession();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);
  const handleClick = useCallback(async () => {
    if (session.status !== "authenticated" || !session.user?.id) {
      navigate({
        to: "/auth"
      });
      return;
    }
    setChecking(true);
    try {
      const {
        data,
        error
      } = await supabase.from("subscriptions").select("plan, events_remaining, valid_until").eq("user_id", session.user.id).single();
      if (error || !data) {
        navigate({
          to: "/plans"
        });
        return;
      }
      if (data.plan === "annual") {
        const valid = data.valid_until && new Date(data.valid_until) > /* @__PURE__ */ new Date();
        navigate({
          to: valid ? "/event/new" : "/plans"
        });
        return;
      }
      const hasCredit = typeof data.events_remaining === "number" && data.events_remaining > 0;
      navigate({
        to: hasCredit ? "/event/new" : "/plans"
      });
    } finally {
      setChecking(false);
    }
  }, [session, navigate]);
  return {
    handleClick,
    checking
  };
}
function useEventsSummary(enabled) {
  const [summaries, setSummaries] = useState({});
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    async function load() {
      const {
        data,
        error
      } = await supabase.rpc("get_my_events_summary");
      if (!active) return;
      if (error) {
        console.error("Erro ao carregar resumo das festas:", error);
        setLoaded(true);
        return;
      }
      const map = {};
      for (const row of data ?? []) {
        map[row.event_id] = {
          confirmed_adults: row.confirmed_adults,
          confirmed_children: row.confirmed_children,
          total_gifts: row.total_gifts
        };
      }
      setSummaries(map);
      setLoaded(true);
    }
    load();
    return () => {
      active = false;
    };
  }, [enabled]);
  return {
    summaries,
    loaded
  };
}
function Index() {
  const session = useSession();
  const loadAll = useNiverStore((s) => s.loadAll);
  const events = useNiverStore((s) => s.events);
  const {
    handleClick,
    checking
  } = useCreateFestaBtnHandler();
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
  }, [session.status]);
  const {
    summaries,
    loaded: summariesLoaded
  } = useEventsSummary(isAuthed);
  return /* @__PURE__ */ jsx(AppShell, { children: events.length === 0 ? /* @__PURE__ */ jsxs("section", { className: "relative overflow-hidden rounded-3xl bg-gradient-festive p-8 text-primary-foreground shadow-glow sm:p-12", children: [
    /* @__PURE__ */ jsx("div", { className: "absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" }),
    /* @__PURE__ */ jsx("div", { className: "absolute -bottom-12 -left-8 h-48 w-48 rounded-full bg-white/10 blur-2xl" }),
    /* @__PURE__ */ jsxs("div", { className: "relative", children: [
      /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur", children: [
        /* @__PURE__ */ jsx(Sparkles, { className: "h-3.5 w-3.5" }),
        " Bem-vindo ao Niver"
      ] }),
      /* @__PURE__ */ jsxs("h1", { className: "mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl", children: [
        "Planeje aniversários",
        /* @__PURE__ */ jsx("br", {}),
        "sem planilhas, sem estresse 🎉"
      ] }),
      /* @__PURE__ */ jsx("p", { className: "mt-3 max-w-md text-sm text-primary-foreground/90 sm:text-base", children: "Convidados, crianças, limites e lembranças — tudo calculado automaticamente em um lugar bonito de usar." }),
      /* @__PURE__ */ jsxs("button", { onClick: handleClick, disabled: checking, className: "mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary shadow-soft hover:scale-[1.02] transition-transform disabled:opacity-70", children: [
        /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
        checking ? "Verificando…" : "Criar minha primeira festa"
      ] })
    ] })
  ] }) : /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-end justify-between", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold sm:text-3xl", children: "Suas festas" }),
        /* @__PURE__ */ jsxs("p", { className: "text-sm text-muted-foreground", children: [
          events.length,
          " ",
          events.length === 1 ? "festa planejada" : "festas planejadas"
        ] })
      ] }),
      /* @__PURE__ */ jsxs("button", { onClick: handleClick, disabled: checking, className: "hidden sm:inline-flex items-center gap-2 rounded-full bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft hover:shadow-glow transition-shadow disabled:opacity-70", children: [
        /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
        checking ? "Verificando…" : "Nova festa"
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "grid gap-4 sm:grid-cols-2", children: events.map((e) => {
      const s = summaries[e.id];
      const dt = e.date && isValid(parseISO(e.date)) ? format(parseISO(e.date), "dd 'de' MMM", {
        locale: ptBR
      }) : "Sem data";
      return /* @__PURE__ */ jsxs(Link, { to: "/event/$eventId", params: {
        eventId: e.id
      }, className: "group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-soft", children: [
        /* @__PURE__ */ jsx("div", { className: "absolute right-0 top-0 h-24 w-24 -translate-y-8 translate-x-8 rounded-full bg-gradient-primary opacity-10 blur-2xl group-hover:opacity-20" }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { className: "font-display text-lg font-semibold leading-tight", children: e.title || "Festa sem nome" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: e.birthdayPerson })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground shadow-soft", children: /* @__PURE__ */ jsx(PartyPopper, { className: "h-5 w-5" }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1", children: [
            /* @__PURE__ */ jsx(Calendar, { className: "h-3.5 w-3.5" }),
            " ",
            dt,
            e.time ? ` • ${e.time}` : ""
          ] }),
          e.locationName && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1", children: [
            /* @__PURE__ */ jsx(MapPin, { className: "h-3.5 w-3.5" }),
            " ",
            e.locationName
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-4 grid grid-cols-3 gap-2 text-center", children: [
          /* @__PURE__ */ jsx(Mini, { icon: /* @__PURE__ */ jsx(Users, { className: "h-3.5 w-3.5" }), value: s?.confirmed_adults ?? 0, loading: !summariesLoaded, label: "adultos" }),
          /* @__PURE__ */ jsx(Mini, { icon: /* @__PURE__ */ jsx(Baby, { className: "h-3.5 w-3.5" }), value: s?.confirmed_children ?? 0, loading: !summariesLoaded, label: "crianças" }),
          /* @__PURE__ */ jsx(Mini, { icon: /* @__PURE__ */ jsx(Gift, { className: "h-3.5 w-3.5" }), value: s?.total_gifts ?? 0, loading: !summariesLoaded, label: "lembranças" })
        ] })
      ] }, e.id);
    }) }),
    /* @__PURE__ */ jsx("div", { className: "sm:hidden flex justify-center", children: /* @__PURE__ */ jsxs("button", { onClick: handleClick, disabled: checking, className: "inline-flex items-center gap-2 rounded-full bg-gradient-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-soft disabled:opacity-70", children: [
      /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
      checking ? "Verificando…" : "Nova festa"
    ] }) })
  ] }) });
}
function Mini({
  icon,
  value,
  label,
  loading
}) {
  return /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-muted/60 px-2 py-2", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1 text-primary", children: [
      icon,
      /* @__PURE__ */ jsx("span", { className: "font-display text-sm font-bold text-foreground", children: loading ? "…" : value })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground", children: label })
  ] });
}
const SplitComponent = () => /* @__PURE__ */ jsx(AuthGuard, { children: /* @__PURE__ */ jsx(Index, {}) });
export {
  SplitComponent as component
};
