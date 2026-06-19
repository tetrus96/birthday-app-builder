import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect, useCallback } from "react";
import { s as supabase } from "./supabase-Rz7pTfiC.js";
import { b as Route } from "./router-DQ6js2-7.js";
import "@supabase/supabase-js";
import "@tanstack/react-query";
import "@tanstack/react-router";
import "zod";
const ROLE_LABEL = {
  pai: "Pai",
  mae: "Mãe",
  outro: "Responsável"
};
const ROLE_COLOR = {
  pai: "bg-blue-100 text-blue-700",
  mae: "bg-purple-100 text-purple-700",
  outro: "bg-gray-100 text-gray-600"
};
function toggle(set, item) {
  const next = new Set(set);
  next.has(item) ? next.delete(item) : next.add(item);
  return next;
}
function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr.includes("T") ? dateStr : dateStr + "T12:00:00");
  return d.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}
function ConfirmPage() {
  const {
    token
  } = Route.useParams();
  const decodedToken = token ? decodeURIComponent(token) : token;
  const [family, setFamily] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedAdults, setSelectedAdults] = useState(/* @__PURE__ */ new Set());
  const [selectedChildren, setSelectedChildren] = useState(/* @__PURE__ */ new Set());
  useEffect(() => {
    async function load() {
      setLoading(true);
      const decodedToken2 = token ? decodeURIComponent(token) : token;
      const {
        data,
        error: rpcError
      } = await supabase.rpc("get_family_by_token", {
        p_token: decodedToken2
      });
      let familyData = null;
      let currentError = null;
      if (!rpcError && data?.ok) {
        familyData = data;
      } else {
        console.warn("RPC get_family_by_token failed, falling back to direct query", rpcError, data);
        const {
          data: tokenRow,
          error: tokenError
        } = await supabase.from("confirm_tokens").select("event_id, family_id, expires_at").eq("token", decodedToken2).maybeSingle();
        if (tokenError || !tokenRow) {
          console.warn("confirm_tokens lookup failed", tokenError);
          currentError = "token_invalid";
        } else if (tokenRow.expires_at && new Date(tokenRow.expires_at) < /* @__PURE__ */ new Date()) {
          currentError = "token_expired";
        } else {
          const [eventRes, guestsRes, childrenRes] = await Promise.all([supabase.from("events").select("title, date, location_name").eq("id", tokenRow.event_id).single(), supabase.from("guests").select("id, name, role, status").eq("event_id", tokenRow.event_id).eq("family_id", tokenRow.family_id), supabase.from("children").select("id, name, age, needs_gift").eq("family_id", tokenRow.family_id)]);
          if (eventRes.error || !eventRes.data) {
            console.warn("Event lookup failed", eventRes.error);
            currentError = "token_invalid";
          } else if (guestsRes.error || !guestsRes.data) {
            console.warn("Guests lookup failed", guestsRes.error);
            currentError = "token_invalid";
          } else if (childrenRes.error || !childrenRes.data) {
            console.warn("Children lookup failed", childrenRes.error);
            currentError = "token_invalid";
          } else {
            familyData = {
              eventName: eventRes.data.title,
              eventDate: eventRes.data.date ?? "",
              eventLocation: eventRes.data.location_name ?? "",
              adults: guestsRes.data,
              children: childrenRes.data
            };
          }
        }
      }
      if (!familyData) {
        setError(currentError ?? "token_invalid");
        setLoading(false);
        return;
      }
      setFamily(familyData);
      setSelectedAdults(new Set(familyData.adults.filter((a) => a.status === "confirmed").map((a) => a.id)));
      setSelectedChildren(new Set(familyData.children.filter((c) => c.needs_gift).map((c) => c.id)));
      setLoading(false);
    }
    load();
  }, [token]);
  const handleConfirm = useCallback(async () => {
    if (!family) return;
    console.log("handleConfirm", {
      decodedToken,
      selectedAdults: [...selectedAdults],
      selectedChildren: [...selectedChildren]
    });
    setSaving(true);
    try {
      const {
        data,
        error: rpcError
      } = await supabase.rpc("confirm_family_presence", {
        p_token: decodedToken,
        p_adult_ids: [...selectedAdults],
        p_child_ids: [...selectedChildren]
      });
      console.log("confirm_family_presence result", {
        data,
        rpcError
      });
      if (rpcError || !data?.ok) {
        alert(`Erro ao salvar. ${rpcError?.message ?? data?.error ?? ""}`);
        setSaving(false);
        return;
      }
      setSubmitted(true);
    } catch (error2) {
      console.error("confirm_family_presence exception", error2);
      alert(`Erro ao salvar. ${error2}`);
    } finally {
      setSaving(false);
    }
  }, [family, token, selectedAdults, selectedChildren]);
  const handleDecline = useCallback(async () => {
    if (!family) return;
    if (!confirm("Deseja confirmar que nenhum membro da família vai comparecer?")) return;
    console.log("handleDecline", {
      decodedToken
    });
    setSaving(true);
    try {
      const {
        data,
        error: rpcError
      } = await supabase.rpc("confirm_family_presence", {
        p_token: decodedToken,
        p_adult_ids: [],
        // array vazio → todos declined
        p_child_ids: []
      });
      console.log("confirm_family_presence decline result", {
        data,
        rpcError
      });
      if (rpcError || !data?.ok) {
        alert(`Erro ao salvar. ${rpcError?.message ?? data?.error ?? ""}`);
        setSaving(false);
        return;
      }
      setSubmitted(true);
    } catch (error2) {
      console.error("confirm_family_presence decline exception", error2);
      alert(`Erro ao salvar. ${error2}`);
    } finally {
      setSaving(false);
    }
  }, [family, token]);
  if (loading) {
    return /* @__PURE__ */ jsx(Screen, { children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-3 py-16 text-gray-400", children: [
      /* @__PURE__ */ jsx("span", { className: "text-4xl animate-bounce", children: "🎂" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm", children: "Carregando..." })
    ] }) });
  }
  if (error === "token_expired") {
    return /* @__PURE__ */ jsx(Screen, { children: /* @__PURE__ */ jsx(StatusCard, { emoji: "⏰", title: "Link expirado", description: "O prazo para confirmação encerrou. Entre em contato com quem organizou a festa.", muted: true }) });
  }
  if (error || !family) {
    return /* @__PURE__ */ jsx(Screen, { children: /* @__PURE__ */ jsx(StatusCard, { emoji: "🔗", title: "Link inválido", description: "Este link não existe ou já foi removido.", muted: true }) });
  }
  if (submitted) {
    const ninguemVai = selectedAdults.size === 0;
    return /* @__PURE__ */ jsxs(Screen, { children: [
      /* @__PURE__ */ jsx(StatusCard, { emoji: ninguemVai ? "😢" : "🎉", title: ninguemVai ? "Resposta salva!" : "Presença confirmada!", description: ninguemVai ? "Avisamos aos organizadores que vocês não poderão ir. Até a próxima!" : `Nos vemos em ${formatDate(family.eventDate)} na festa de ${family.eventName}! 🥳` }),
      /* @__PURE__ */ jsx("button", { onClick: () => setSubmitted(false), className: "mt-4 text-sm text-violet-600 underline underline-offset-2", children: "Alterar resposta" })
    ] });
  }
  const noOneSelected = selectedAdults.size === 0;
  return /* @__PURE__ */ jsxs(Screen, { children: [
    /* @__PURE__ */ jsxs("div", { className: "text-center mb-6", children: [
      /* @__PURE__ */ jsx("p", { className: "text-3xl mb-2", children: "🎈" }),
      /* @__PURE__ */ jsx("h1", { className: "text-xl font-bold text-gray-800 dark:text-gray-100", children: family.eventName }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400 mt-1 capitalize", children: formatDate(family.eventDate) }),
      family.eventLocation && /* @__PURE__ */ jsxs("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: [
        "📍 ",
        family.eventLocation
      ] })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-600 dark:text-gray-300 mb-4 text-center", children: "Marque quem vai comparecer à festa:" }),
    /* @__PURE__ */ jsxs("section", { className: "mb-5", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2", children: "Adultos" }),
      /* @__PURE__ */ jsx("ul", { className: "space-y-2", children: family.adults.map((adult) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 cursor-pointer select-none hover:border-violet-400 transition-colors", children: [
        /* @__PURE__ */ jsx("input", { type: "checkbox", className: "w-5 h-5 accent-violet-600 rounded", checked: selectedAdults.has(adult.id), onChange: () => setSelectedAdults((prev) => toggle(prev, adult.id)) }),
        /* @__PURE__ */ jsx("span", { className: "flex-1 font-medium text-gray-800 dark:text-gray-100", children: adult.name }),
        /* @__PURE__ */ jsx("span", { className: `text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_COLOR[adult.role]}`, children: ROLE_LABEL[adult.role] })
      ] }) }, adult.id)) })
    ] }),
    family.children.length > 0 && /* @__PURE__ */ jsxs("section", { className: "mb-6", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2", children: "Crianças" }),
      /* @__PURE__ */ jsx("ul", { className: "space-y-2", children: family.children.map((child) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 cursor-pointer select-none hover:border-violet-400 transition-colors", children: [
        /* @__PURE__ */ jsx("input", { type: "checkbox", className: "w-5 h-5 accent-violet-600 rounded", checked: selectedChildren.has(child.id), onChange: () => setSelectedChildren((prev) => toggle(prev, child.id)) }),
        /* @__PURE__ */ jsxs("span", { className: "flex-1 font-medium text-gray-800 dark:text-gray-100", children: [
          child.name,
          child.age != null && /* @__PURE__ */ jsxs("span", { className: "ml-1 text-sm text-gray-400 font-normal", children: [
            "(",
            child.age,
            " ",
            child.age === 1 ? "ano" : "anos",
            ")"
          ] })
        ] })
      ] }) }, child.id)) })
    ] }),
    noOneSelected && /* @__PURE__ */ jsx("p", { className: "text-xs text-amber-600 dark:text-amber-400 text-center mb-3", children: "Nenhum adulto selecionado — isso confirmará que a família não vai." }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-2", children: [
      /* @__PURE__ */ jsx("button", { onClick: handleConfirm, disabled: saving, className: "w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-colors disabled:opacity-60", children: saving ? "Salvando..." : noOneSelected ? "Confirmar que não vou" : "Confirmar presença ✓" }),
      !noOneSelected && /* @__PURE__ */ jsx("button", { onClick: handleDecline, disabled: saving, className: "w-full py-2 text-sm text-gray-400 hover:text-red-500 transition-colors", children: "Não vou conseguir ir 😔" })
    ] })
  ] });
}
function Screen({
  children
}) {
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen bg-gray-50 dark:bg-gray-900 flex items-start justify-center px-4 py-10", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md", children: [
    /* @__PURE__ */ jsx("div", { className: "flex justify-center mb-6", children: /* @__PURE__ */ jsx("img", { src: "/logo-niver.png", alt: "Niver", className: "h-8 opacity-80" }) }),
    children,
    /* @__PURE__ */ jsx("p", { className: "text-center text-xs text-gray-300 dark:text-gray-600 mt-8", children: "Powered by Niver · niverfest.netlify.app" })
  ] }) });
}
function StatusCard({
  emoji,
  title,
  description,
  muted = false
}) {
  return /* @__PURE__ */ jsxs("div", { className: `rounded-2xl p-8 text-center border ${muted ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700" : "bg-violet-50 dark:bg-violet-950 border-violet-200 dark:border-violet-800"}`, children: [
    /* @__PURE__ */ jsx("p", { className: "text-5xl mb-4", children: emoji }),
    /* @__PURE__ */ jsx("h2", { className: "text-lg font-bold text-gray-800 dark:text-gray-100 mb-2", children: title }),
    /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400", children: description })
  ] });
}
export {
  ConfirmPage as component
};
