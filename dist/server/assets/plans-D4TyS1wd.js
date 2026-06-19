import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { u as useSession } from "./useSession-3Nsmlub8.js";
import { A as AppShell } from "./AppShell-D01VUNvw.js";
import "./supabase-Rz7pTfiC.js";
import "@supabase/supabase-js";
import "lucide-react";
const PLANS = [{
  id: "free",
  name: "Gratuito",
  price: "R$ 0",
  period: "",
  description: "Para experimentar o Niver",
  features: ["1 evento", "Até 20 convidados", "Lista de presença", "Cálculo de lembranças"],
  cta: "Começar grátis",
  highlight: false
}, {
  id: "single",
  name: "Evento Único",
  price: "R$ 29",
  period: "por festa",
  description: "Para quem tem uma festa especial",
  features: ["1 evento ilimitado", "Convidados ilimitados", "Todas as funções", "Modelo colaborativo", "Boleto ou cartão"],
  cta: "Comprar agora",
  highlight: true
}, {
  id: "annual",
  name: "Buffet Anual",
  price: "R$ 299",
  period: "por ano",
  description: "Para buffets e espaços de festa",
  features: ["Eventos ilimitados", "Convidados ilimitados", "Todas as funções", "Modelo colaborativo", "Suporte prioritário"],
  cta: "Assinar agora",
  highlight: false
}];
function PlansPage() {
  const session = useSession();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const canceled = new URLSearchParams(window.location.search).get("canceled");
  async function handleSelect(planId) {
    if (!session) {
      navigate({
        to: "/auth"
      });
      return;
    }
    if (planId === "free") {
      navigate({
        to: "/event/new",
        search: {
          plan: "free"
        }
      });
      return;
    }
    setLoading(planId);
    setError(null);
    try {
      const res = await fetch("/api/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plan: planId,
          userId: session.user.id,
          userEmail: session.user.email
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao iniciar pagamento");
      window.location.href = data.url;
    } catch (err) {
      setError(err.message);
      setLoading(null);
    }
  }
  return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("div", { className: "max-w-5xl mx-auto px-4 py-12", children: [
    /* @__PURE__ */ jsxs("div", { className: "text-center mb-10", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-3xl font-bold text-gray-900 dark:text-white mb-2", children: "Escolha seu plano" }),
      /* @__PURE__ */ jsx("p", { className: "text-gray-500 dark:text-gray-400", children: "Sem mensalidade surpresa. Pague só quando precisar." })
    ] }),
    canceled && /* @__PURE__ */ jsx("div", { className: "mb-8 p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 text-yellow-800 dark:text-yellow-300 text-sm text-center", children: "Pagamento cancelado. Escolha um plano para continuar." }),
    error && /* @__PURE__ */ jsx("div", { className: "mb-8 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 text-sm text-center", children: error }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: PLANS.map((plan) => /* @__PURE__ */ jsxs("div", { className: `relative rounded-2xl border p-6 flex flex-col gap-5 transition-shadow
                ${plan.highlight ? "border-pink-500 shadow-lg shadow-pink-100 dark:shadow-pink-900/20 bg-white dark:bg-gray-900" : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"}`, children: [
      plan.highlight && /* @__PURE__ */ jsx("span", { className: "absolute -top-3 left-1/2 -translate-x-1/2 bg-pink-500 text-white text-xs font-semibold px-3 py-1 rounded-full", children: "Mais popular" }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { className: "text-lg font-bold text-gray-900 dark:text-white", children: plan.name }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-500 dark:text-gray-400 mt-1", children: plan.description })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-end gap-1", children: [
        /* @__PURE__ */ jsx("span", { className: "text-4xl font-extrabold text-gray-900 dark:text-white", children: plan.price }),
        plan.period && /* @__PURE__ */ jsxs("span", { className: "text-sm text-gray-400 mb-1", children: [
          "/",
          plan.period
        ] })
      ] }),
      /* @__PURE__ */ jsx("ul", { className: "flex flex-col gap-2 flex-1", children: plan.features.map((f) => /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300", children: [
        /* @__PURE__ */ jsx("span", { className: "text-pink-500 font-bold", children: "✓" }),
        f
      ] }, f)) }),
      /* @__PURE__ */ jsx("button", { onClick: () => handleSelect(plan.id), disabled: loading === plan.id, className: `w-full py-3 rounded-xl font-semibold text-sm transition-all
                  ${plan.highlight ? "bg-pink-500 hover:bg-pink-600 text-white" : "bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white"}
                  disabled:opacity-50 disabled:cursor-not-allowed`, children: loading === plan.id ? "Aguarde..." : plan.cta })
    ] }, plan.id)) }),
    /* @__PURE__ */ jsx("p", { className: "text-center text-xs text-gray-400 dark:text-gray-600 mt-10", children: "Pagamentos processados com segurança pelo Stripe. Cancele a assinatura anual a qualquer momento." })
  ] }) });
}
export {
  PlansPage as component
};
