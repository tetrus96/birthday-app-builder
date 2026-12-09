import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSession } from "../hooks/useSession";
import { AppShell } from "../components/niver/AppShell";
import { supabase } from "../lib/supabase";
import type { TrialCodeRow } from "../lib/supabase";

export const Route = createFileRoute("/plans")({
  component: PlansPage,
});

const PLANS = [
  {
    id: "basic",
    name: "Básico",
    price: "R$ 9,90",
    period: "mês",
    description: "Para testar numa festa pequena",
    features: [
      "1 evento",
      "Até 20 convidados",
      "Lista de presença",
      "Cálculo de lembranças",
    ],
    cta: "Assinar Básico",
    highlight: false,
    kiwify: "https://pay.kiwify.com.br/8mUkDVf",
  },
  {
    id: "single",
    name: "Plus",
    price: "R$ 19,90",
    period: "por festa",
    description: "Para quem tem uma festa especial",
    features: [
      "1 evento ilimitado",
      "Convidados ilimitados",
      "Todas as funções",
      "Modelo colaborativo",
    ],
    cta: "Comprar Plus",
    highlight: true,
    kiwify: "https://pay.kiwify.com.br/Jk2E9vV",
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
    cta: "Assinar Buffet Anual",
    highlight: false,
    kiwify: "https://pay.kiwify.com.br/kNXHB67",
  },
];

function PlansPage() {
  const session = useSession();
  const navigate = useNavigate();

  const isAngelo =
    session.status === "authenticated" && session.user?.email === "tetrus96@gmail.com";

  function handleSelect(plan: (typeof PLANS)[number]) {
    if (session.status !== "authenticated") {
      navigate({ to: "/auth" });
      return;
    }

    // Pagamento pela Kiwify (Pix Automático e cartão).
    window.open(plan.kiwify, "_blank", "noopener,noreferrer");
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
                onClick={() => handleSelect(plan)}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all
                  ${plan.highlight
                    ? "bg-pink-500 hover:bg-pink-600 text-white"
                    : "bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
                  }
                `}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Rodapé */}
        <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-10">
          Pagamentos processados com segurança pela Kiwify — Pix e cartão.
          Garantia de 30 dias.
        </p>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
          No checkout, use o mesmo e-mail da sua conta Niver para o plano liberar automaticamente.
        </p>

        {/* Área do teste de 1 dia — só o Angelo vê */}
        {isAngelo && <TrialAdmin />}
      </div>
    </AppShell>
  );
}

// ── Teste de 1 dia: gerar links e gerenciar códigos (só Angelo) ─────────────
function TrialAdmin() {
  const [note, setNote] = useState("");
  const [codes, setCodes] = useState<TrialCodeRow[]>([]);
  const [newLink, setNewLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  async function loadCodes() {
    const { data, error } = await supabase.rpc("list_trial_codes");
    if (!error && data) setCodes(data);
  }

  useEffect(() => {
    loadCodes();
  }, []);

  async function handleGenerate() {
    setAdminError(null);
    setCopied(false);
    setGenerating(true);
    try {
      const { data, error } = await supabase.rpc("create_trial_code", { p_note: note.trim() });
      if (error || !data) {
        setAdminError("Não foi possível gerar o link. Tente de novo.");
        return;
      }
      setNewLink(`https://niverfest.netlify.app/teste/${data}`);
      setNote("");
      await loadCodes();
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy() {
    if (!newLink) return;
    try {
      await navigator.clipboard.writeText(newLink);
      setCopied(true);
    } catch {
      setAdminError("Não consegui copiar automaticamente — copie o link acima.");
    }
  }

  async function handleDeactivate(code: string) {
    const { error } = await supabase.rpc("deactivate_trial_code", { p_code: code });
    if (!error) await loadCodes();
  }

  return (
    <div className="mt-12 rounded-2xl border border-primary/30 bg-card p-6 shadow-card">
      <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">
        Teste de 1 dia (só para você, Angelo)
      </h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Gere um link e mande para o buffet ou pai que vai testar. Quem abrir o link
        cria a conta e ganha 24 horas com todas as funções. Cada conta só testa uma vez.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Para quem é este teste? (ex.: Faz de Conta)"
          className="w-full flex-1 rounded-xl border border-input bg-background px-4 py-3 text-base shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring lg:py-2.5 lg:text-sm"
        />
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="rounded-xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition hover:opacity-90 disabled:opacity-60"
        >
          {generating ? "Gerando…" : "Gerar link de teste"}
        </button>
      </div>

      {adminError && (
        <div className="mt-3 rounded-xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
          {adminError}
        </div>
      )}

      {newLink && (
        <div className="mt-4 rounded-xl bg-muted/60 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Link gerado — envie para quem vai testar
          </p>
          <p className="mt-1 break-all text-base font-medium text-primary">{newLink}</p>
          <button
            onClick={handleCopy}
            className="mt-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-soft hover:opacity-90"
          >
            {copied ? "Copiado!" : "Copiar link"}
          </button>
        </div>
      )}

      {codes.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Links gerados
          </h3>
          <ul className="mt-2 space-y-2">
            {codes.map((c) => (
              <li
                key={c.code}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <span className="font-mono font-bold">{c.code}</span>
                  {c.note && <span className="text-muted-foreground"> — {c.note}</span>}
                  <span className="block text-xs text-muted-foreground">
                    {c.uses} {c.uses === 1 ? "uso" : "usos"} • {c.active ? "ativo" : "desativado"}
                  </span>
                </div>
                {c.active && (
                  <button
                    onClick={() => handleDeactivate(c.code)}
                    className="rounded-full border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10"
                  >
                    Desativar
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
