// src/routes/confirm.$token.tsx
//
// Página PÚBLICA — sem AuthGuard.
// ✅ v11: além de confirmar presença, o convidado agora PREENCHE os dados da
// família (nome, telefone, crianças) direto por aqui — não precisa que o
// owner tenha cadastrado ninguém antes. Reenvio/edição continuam liberados
// até o link expirar.

import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "../lib/supabase";

// ── Tipos ────────────────────────────────────────────────────

type Role = "pai" | "mae" | "outro";

type EventInfo = {
  title: string;
  date: string;
  locationName: string;
};

// Estado local de cada slot de adulto (sempre 3: pai / mãe / outro)
type AdultSlot = {
  id: string | null; // null = ainda não existe no banco
  role: Role;
  name: string;
  phone: string;
  confirmed: boolean;
};

// Estado local de cada slot de criança (sempre 3, como no formulário do owner)
type ChildSlot = {
  id: string | null;
  name: string;
  age: string;
  confirmed: boolean;
};

// ── Rota ─────────────────────────────────────────────────────

export const Route = createFileRoute("/confirm/$token")({
  component: ConfirmPage,
});

// ── Labels ───────────────────────────────────────────────────

const ROLE_LABEL: Record<Role, string> = {
  pai: "Pai",
  mae: "Mãe",
  outro: "Outro responsável",
};

const ROLE_COLOR: Record<Role, string> = {
  pai: "bg-blue-100 text-blue-700",
  mae: "bg-purple-100 text-purple-700",
  outro: "bg-gray-100 text-gray-600",
};

const EMPTY_ADULTS: AdultSlot[] = [
  { id: null, role: "pai", name: "", phone: "", confirmed: true },
  { id: null, role: "mae", name: "", phone: "", confirmed: true },
  { id: null, role: "outro", name: "", phone: "", confirmed: true },
];

const EMPTY_CHILDREN: ChildSlot[] = [
  { id: null, name: "", age: "", confirmed: true },
  { id: null, name: "", age: "", confirmed: true },
  { id: null, name: "", age: "", confirmed: true },
];

// ── Helpers ──────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr.includes("T") ? dateStr : dateStr + "T12:00:00");
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function extractErrorCode(message?: string | null): "token_expired" | "invalid_token" | "unknown" {
  if (!message) return "unknown";
  if (message.includes("token_expired")) return "token_expired";
  if (message.includes("invalid_token")) return "invalid_token";
  return "unknown";
}

// ── Componente Principal ─────────────────────────────────────

function ConfirmPage() {
  const { token } = Route.useParams();
  const decodedToken = token ? decodeURIComponent(token) : token;

  const [event, setEvent] = useState<EventInfo | null>(null);
  const [adults, setAdults] = useState<AdultSlot[]>(EMPTY_ADULTS);
  const [children, setChildren] = useState<ChildSlot[]>(EMPTY_CHILDREN);
  const [isNewFamily, setIsNewFamily] = useState(false); // ✅ v11 — família ainda vazia (autocadastro)
  const [activeToken, setActiveToken] = useState(decodedToken); // ✅ v11 — troca pro token pessoal após 1º envio via link de grupo
  const [personalLinkToShow, setPersonalLinkToShow] = useState<string | null>(null); // ✅ v11

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"token_invalid" | "token_expired" | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Pula o proximo load apos o envio para nao voltar ao formulario.
  const skipNextLoadRef = useRef(false);
  // ── Carrega família pelo token (reaproveitado também no "Alterar resposta") ──
  const load = useCallback(async () => {
    setLoading(true);

  
    setError(null);

    const { data, error: rpcError } = await supabase.rpc("get_family_by_token", {
      p_token: activeToken,
    });

    if (rpcError || !data) {
      const code = extractErrorCode(rpcError?.message);
      setError(code === "token_expired" ? "token_expired" : "token_invalid");
      setLoading(false);
      return;
    }

    setEvent({
      title: data.event.title,
      date: data.event.date,
      locationName: data.event.location_name,
    });

    const existingAdults = data.adults ?? [];
    const existingChildren = data.children ?? [];

    // link de grupo (is_event_link) sempre começa vazio — cada resposta é família nova
    setIsNewFamily(data.is_event_link || existingAdults.length === 0);

    // mapeia adultos existentes para os 3 slots fixos por papel
    setAdults(
      EMPTY_ADULTS.map((slot) => {
        const found = existingAdults.find((a) => a.role === slot.role);
        if (!found) return slot;
        return {
          id: found.id,
          role: slot.role,
          name: found.name,
          phone: found.phone ?? "",
          confirmed: found.status === "confirmed",
        };
      })
    );

    // mapeia crianças existentes para os 3 slots (crianca1/2/3), por ordem
    setChildren(
      EMPTY_CHILDREN.map((slot, i) => {
        const found = existingChildren[i];
        if (!found) return slot;
        return {
          id: found.id,
          name: found.name,
          age: found.age != null ? String(found.age) : "",
          confirmed: found.needs_gift,
        };
      })
    );

     
    setLoading(false);
  }, [activeToken]);

  useEffect(() => {
    if (skipNextLoadRef.current) { skipNextLoadRef.current = false; return; } load();
  }, [load]);

  // ── Monta o payload e envia ──────────────────────────────────
  const submit = useCallback(
    async (forceDeclineAll: boolean) => {
      setSaving(true);
      try {
        const adultsPayload = adults
          .filter((a) => a.name.trim())
          .map((a) => ({
            id: a.id,
            name: a.name.trim(),
            role: a.role,
            phone: a.phone.trim() || null,
            confirmed: forceDeclineAll ? false : a.confirmed,
          }));

        const childrenPayload = children
          .filter((c) => c.name.trim())
          .map((c) => ({
            id: c.id,
            name: c.name.trim(),
            age: c.age ? Number(c.age) : null,
            gender: "",
            confirmed: forceDeclineAll ? false : c.confirmed,
          }));

        if (adultsPayload.length === 0) {
          alert("Preencha o nome de ao menos um responsável.");
          setSaving(false);
          return;
        }

        const { data, error: rpcError } = await supabase.rpc("submit_family_registration", {
          p_token: activeToken,
          p_adults: adultsPayload,
          p_children: childrenPayload,
        });

        if (rpcError || !data?.ok) {
          alert(`Erro ao salvar. ${rpcError?.message ?? ""}`);
          setSaving(false);
          return;
        }

        // ✅ v11 — se veio de um link de grupo, passamos a usar o link pessoal
        // dessa família daqui pra frente (pra "Alterar resposta" editar, não duplicar)
        if (forceDeclineAll) { setAdults((prev) => prev.map((a) => ({ ...a, confirmed: false }))); setChildren((prev) => prev.map((c) => ({ ...c, confirmed: false }))); } if (data.personal_token) {
          if (data.personal_token !== activeToken) skipNextLoadRef.current = true; setActiveToken(data.personal_token);
          setPersonalLinkToShow(data.personal_token);
          window.history.replaceState(null, "", `/confirm/${encodeURIComponent(data.personal_token)}`);
        }

        setSubmitted(true);
      } catch (err) {
        console.error("submit_family_registration exception", err);
        alert(`Erro ao salvar. ${err}`);
      } finally {
        setSaving(false);
      }
    },
    [adults, children, activeToken]
  );

  function updateAdult(i: number, patch: Partial<AdultSlot>) {
    setAdults((prev) => prev.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));
  }

  function updateChild(i: number, patch: Partial<ChildSlot>) {
    setChildren((prev) => prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  }

  // ── Estados de carregamento / erro ───────────────────────────

  if (loading) {
    return (
      <Screen>
        <div className="flex flex-col items-center gap-3 py-16 text-gray-400">
          <span className="text-4xl animate-bounce">🎂</span>
          <p className="text-sm">Carregando...</p>
        </div>
      </Screen>
    );
  }

  if (error === "token_expired") {
    return (
      <Screen>
        <StatusCard
          emoji="⏰"
          title="Link expirado"
          description="O prazo para confirmação encerrou. Entre em contato com quem organizou a festa."
          muted
        />
      </Screen>
    );
  }

  if (error || !event) {
    return (
      <Screen>
        <StatusCard
          emoji="🔗"
          title="Link inválido"
          description="Este link não existe ou já foi removido."
          muted
        />
      </Screen>
    );
  }

  if (submitted) {
    const someoneGoing = adults.some((a) => a.name.trim() && a.confirmed);
    return (
      <Screen>
        <StatusCard
          emoji={someoneGoing ? "🎉" : "😢"}
          title={someoneGoing ? "Presença confirmada!" : "Resposta salva!"}
          description={
            someoneGoing
              ? `Nos vemos em ${formatDate(event.date)} na festa de ${event.title}! 🥳`
              : "Avisamos aos organizadores que vocês não poderão ir. Até a próxima!"
          }
        />

        {personalLinkToShow && (
          <div className="mt-4 rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-950 p-4">
            <p className="text-sm font-medium text-violet-900 dark:text-violet-200 mb-2">
              💾 Salve este link pra alterar sua resposta depois:
            </p>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={`${window.location.origin}/confirm/${encodeURIComponent(personalLinkToShow)}`}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 rounded-lg border border-violet-200 dark:border-violet-800 bg-white dark:bg-gray-900 px-2 py-1.5 text-xs text-gray-600 dark:text-gray-300"
              />
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(
                    `${window.location.origin}/confirm/${encodeURIComponent(personalLinkToShow)}`
                  );
                }}
                className="shrink-0 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
              >
                Copiar
              </button>
            </div>
          </div>
        )}

        <button onClick={() => { setSubmitted(false); load(); }} className="mt-4 w-full text-center text-sm text-violet-600 underline underline-offset-2">
          Alterar resposta
        </button>
      </Screen>
    );
  }

  const hasAnyName = adults.some((a) => a.name.trim());

  // ── Tela principal (formulário) ───────────────────────────────

  return (
    <Screen>
      {/* Cabeçalho */}
      <div className="text-center mb-6">
        <p className="text-3xl mb-2">🎈</p>
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">{event.title}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 capitalize">{formatDate(event.date)}</p>
        {event.locationName && <p className="text-sm text-gray-500 dark:text-gray-400">📍 {event.locationName}</p>}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 text-center">
        {isNewFamily
          ? "Preencha os dados da sua família e marque quem vai comparecer:"
          : "Confira os dados e marque quem vai comparecer:"}
      </p>

      {/* Adultos */}
      <section className="mb-5 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Responsáveis</h2>
        {adults.map((adult, i) => (
          <div
            key={adult.role}
            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 space-y-2"
          >
            <div className="flex items-center gap-2">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_COLOR[adult.role]}`}>
                {ROLE_LABEL[adult.role]}
              </span>
              {adult.name.trim() && (
                <label className="ml-auto flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-violet-600 rounded"
                    checked={adult.confirmed}
                    onChange={(e) => updateAdult(i, { confirmed: e.target.checked })}
                  />
                  Vai
                </label>
              )}
            </div>
            <input
              type="text"
              placeholder={`Nome ${adult.role === "outro" ? "do responsável" : ROLE_LABEL[adult.role].toLowerCase()}`}
              value={adult.name}
              onChange={(e) => updateAdult(i, { name: e.target.value })}
              className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2 text-sm outline-none focus:border-violet-400"
            />
            <input
              type="tel"
              placeholder="Telefone (opcional)"
              value={adult.phone}
              onChange={(e) => updateAdult(i, { phone: e.target.value })}
              className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2 text-sm outline-none focus:border-violet-400"
            />
          </div>
        ))}
      </section>

      {/* Crianças */}
      <section className="mb-6 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-400">Crianças (opcional)</h2>
        {children.map((child, i) => (
          <div
            key={i}
            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 space-y-2"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-400">Criança {i + 1}</span>
              {child.name.trim() && (
                <label className="ml-auto flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-violet-600 rounded"
                    checked={child.confirmed}
                    onChange={(e) => updateChild(i, { confirmed: e.target.checked })}
                  />
                  Vai
                </label>
              )}
            </div>
            <div className="grid grid-cols-[1fr_80px] gap-2">
              <input
                type="text"
                placeholder="Nome da criança"
                value={child.name}
                onChange={(e) => updateChild(i, { name: e.target.value })}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2 text-sm outline-none focus:border-violet-400"
              />
              <input
                type="number"
                min={0}
                max={18}
                placeholder="Idade"
                value={child.age}
                onChange={(e) => updateChild(i, { age: e.target.value })}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent px-3 py-2 text-sm outline-none focus:border-violet-400"
              />
            </div>
          </div>
        ))}
      </section>

      {!hasAnyName && (
        <p className="text-xs text-amber-600 dark:text-amber-400 text-center mb-3">
          Preencha o nome de ao menos um responsável para continuar.
        </p>
      )}

      {/* Botões */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => submit(false)}
          disabled={saving || !hasAnyName}
          className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition-colors disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Confirmar presença ✓"}
        </button>

        {hasAnyName && (
          <button
            onClick={() => {
              if (!confirm("Deseja confirmar que nenhum membro da família vai comparecer?")) return;
              submit(true);
            }}
            disabled={saving}
            className="w-full py-2 text-sm text-gray-400 hover:text-red-500 transition-colors"
          >
            Não vou conseguir ir 😔
          </button>
        )}
      </div>
    </Screen>
  );
}

// ── Sub-componentes ──────────────────────────────────────────

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-start justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6">
          <img src="/logo-niver.png" alt="Niver" className="h-8 opacity-80" />
        </div>
        {children}
        <p className="text-center text-xs text-gray-300 dark:text-gray-600 mt-8">
          Powered by Niver · niverfest.netlify.app
        </p>
      </div>
    </div>
  );
}

function StatusCard({
  emoji,
  title,
  description,
  muted = false,
}: {
  emoji: string;
  title: string;
  description: string;
  muted?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl p-8 text-center border ${
        muted
          ? "bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
          : "bg-violet-50 dark:bg-violet-950 border-violet-200 dark:border-violet-800"
      }`}
    >
      <p className="text-5xl mb-4">{emoji}</p>
      <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-2">{title}</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  );
}
