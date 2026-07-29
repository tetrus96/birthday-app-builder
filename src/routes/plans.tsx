import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useSession } from "../hooks/useSession";
import { AppShell } from "../components/niver/AppShell";

export const Route = createFileRoute("/plans")({
  component: PlansPage,
});

const PLANS = [
  {
    id: "free",
    name: "Gratuito",
    price: "R$ 0",
    period: "",
    description: "Para experimentar o Niver",
    features: [
      "1 evento",
      "Até 20 convidados",
      "Lista de presença",
      "Cálculo de lembranças",
    ],
    cta: "Começar grátis",
    highlight: false,
  },
  {
    id: "single",
    name: "Evento Único",
    price: "R$ 29",
    period: "por festa",
    description: "Para quem tem uma festa especial",
    features: [
      "1 evento ilimitado",
      "Convidados ilimitados",
      "Todas as funções",
      "Modelo colaborativo",
      "Boleto ou cartão",
    ],
    cta: "Comprar agora",
    highlight: true,
  },
  {
    id: "annual",
    name: "Buffet Anual",
    price: "R$ 299",
    period: "por ano",
    description: "Para buffets e espaços de festa",
    features: [
      "Eventos ilimitados",
      "Convidados ilimitados",
      "Todas as funções",
      "Modelo colaborativo",
      "Suporte prioritário",
    ],
    cta: "Assinar agora",
    highlight: false,
  },
];

function PlansPage() {
  const session = useSession();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Lê ?canceled=true vindo do Stripe
  const canceled = new URLSearchParams(window.location.search).get("canceled");

  async function handleSelect(planId: string) {
    if (!session) {
      navigate({ to: "/auth" });
      return;
    }

    // Gratuito: vai direto criar evento
    if (planId === "free") {
      navigate({ to: "/event/new", search: { plan: "free" } });
      return;
    }

    setLoading(planId);
    setError(null);

    try {
      const res = await fetch("/api/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: planId,
          userId: session.user.id,
          userEmail: session.user.email,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Erro ao iniciar pagamento");

      // Redireciona para o Stripe Checkout
      window.location.href = data.url;
    } catch (err: any) {
      setError(err.message);
      setLoading(null);
    }
  }

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Escolha seu plano
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Sem mensalidade surpresa. Pague só quando precisar.
          </p>
        </div>

        {/* Banner de cancelamento */}
        {canceled && (
          <div className="mb-8 p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 text-yellow-800 dark:text-yellow-300 text-sm text-center">
            Pagamento cancelado. Escolha um plano para continuar.
          </div>
        )}

        {/* Erro */}
        {error && (
          <div className="mb-8 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 text-sm text-center">
            {error}
          </div>
        )}

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl border p-6 flex flex-col gap-5 transition-shadow
                ${plan.highlight
                  ? "border-pink-500 shadow-lg shadow-pink-100 dark:shadow-pink-900/20 bg-white dark:bg-gray-900"
                  : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
                }`}
            >
              {/* Badge destaque */}
              {plan.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-pink-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  Mais popular
                </span>
              )}

              {/* Nome e descrição */}
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {plan.name}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {plan.description}
                </p>
              </div>

              {/* Preço */}
              <div className="flex items-end gap-1">
                <span className="text-4xl font-extrabold text-gray-900 dark:text-white">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-sm text-gray-400 mb-1">
                    /{plan.period}
                  </span>
                )}
              </div>

              {/* Features */}
              <ul className="flex flex-col gap-2 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <span className="text-pink-500 font-bold">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              {/* Botão */}
              <button
                onClick={() => handleSelect(plan.id)}
                disabled={loading === plan.id}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all
                  ${plan.highlight
                    ? "bg-pink-500 hover:bg-pink-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading === plan.id ? "Aguarde..." : plan.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Rodapé */}
        <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-10">
          Pagamentos processados com segurança pelo Stripe.
          Cancele a assinatura anual a qualquer momento.
        </p>
      </div>
    </AppShell>
  );
}