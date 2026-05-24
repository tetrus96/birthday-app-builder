import { jsx, jsxs } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { useRef, useEffect } from "react";
import { u as useNiverStore, g as getEventMetrics } from "./niver-store-DqoV5Jl3.js";
import { u as useSession } from "./useSession-DCGF5kK3.js";
import { A as AuthGuard } from "./AuthGuard-vkVYdEss.js";
import { A as AppShell } from "./AppShell-C7Mod0pH.js";
import { Sparkles, Plus, PartyPopper, Calendar, MapPin, Users, Baby, Gift } from "lucide-react";
import { isValid, parseISO, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import "zustand";
import "@supabase/supabase-js";
function Index() {
  const session = useSession();
  const loadAll = useNiverStore((s) => s.loadAll);
  const events = useNiverStore((s) => s.events);
  const state = useNiverStore();
  const loaded = useRef(false);
  useEffect(() => {
    if (session.status === "authenticated" && !loaded.current) {
      loaded.current = true;
      loadAll();
    }
    if (session.status === "unauthenticated") {
      loaded.current = false;
    }
  }, [session.status]);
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
      /* @__PURE__ */ jsxs(Link, { to: "/plans", className: "mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary shadow-soft hover:scale-[1.02] transition-transform", children: [
        /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
        " Criar minha primeira festa"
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
      /* @__PURE__ */ jsxs(Link, { to: "/plans", className: "hidden sm:inline-flex items-center gap-2 rounded-full bg-gradient-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-soft hover:shadow-glow transition-shadow", children: [
        /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
        " Nova festa"
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "grid gap-4 sm:grid-cols-2", children: events.map((e) => {
      const m = getEventMetrics(e.id, state);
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
          /* @__PURE__ */ jsx(Mini, { icon: /* @__PURE__ */ jsx(Users, { className: "h-3.5 w-3.5" }), value: m.totalConfirmedAdults, label: "adultos" }),
          /* @__PURE__ */ jsx(Mini, { icon: /* @__PURE__ */ jsx(Baby, { className: "h-3.5 w-3.5" }), value: m.totalConfirmedChildren, label: "crianças" }),
          /* @__PURE__ */ jsx(Mini, { icon: /* @__PURE__ */ jsx(Gift, { className: "h-3.5 w-3.5" }), value: m.totalGifts, label: "lembranças" })
        ] })
      ] }, e.id);
    }) })
  ] }) });
}
function Mini({
  icon,
  value,
  label
}) {
  return /* @__PURE__ */ jsxs("div", { className: "rounded-xl bg-muted/60 px-2 py-2", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1 text-primary", children: [
      icon,
      /* @__PURE__ */ jsx("span", { className: "font-display text-sm font-bold text-foreground", children: value })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground", children: label })
  ] });
}
const SplitComponent = () => /* @__PURE__ */ jsx(AuthGuard, { children: /* @__PURE__ */ jsx(Index, {}) });
export {
  SplitComponent as component
};
