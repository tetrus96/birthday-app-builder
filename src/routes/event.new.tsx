async function checkCredit() {
  const { data, error } = await supabase
    .from("subscriptions")
    .select("plan, events_remaining, valid_until")
    .eq("user_id", session.user!.id)
    .single();

  console.log("checkCredit →", { data, error, userId: session.user!.id }); // ← adicione esta linha

  if (error || !data) {
    setCreditStatus("blocked");
    return;
  }
  // ...resto do código
// src/routes/event.new.tsx
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/niver/AppShell";
import { Field, TextInput, TextArea, Button } from "@/components/niver/Field";
import { useNiverStore } from "@/store/niver-store";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";
import { useState, useEffect, type FormEvent } from "react";
import { PartyPopper, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/event/new")({ component: NewEvent });

// ✅ Lê ?plan= apenas no cliente para evitar hydration mismatch SSR
function usePlanParam() {
  const [plan, setPlan] = useState<string | null>(null);
  useEffect(() => {
    setPlan(new URLSearchParams(window.location.search).get("plan"));
  }, []);
  return plan;
}

function NewEvent() {
  const createEvent = useNiverStore((s) => s.createEvent);
  const navigate = useNavigate();
  const session = useSession();
  const planParam = usePlanParam();

  const [form, setForm] = useState({
    title: "", birthdayPerson: "", date: "", time: "",
    locationName: "", address: "", notes: "",
    adultFreeLimit: 20, childFreeLimit: 15, giftExtraPercentage: 10,
  });
  const [saving, setSaving] = useState(false);

  // ── Guard de crédito ──────────────────────────────────────────
  const [creditStatus, setCreditStatus] = useState<
    "checking" | "ok" | "blocked"
  >("checking");

  useEffect(() => {
    if (session.status !== "authenticated" || !session.user?.id) return;

    async function checkCredit() {
      const { data, error } = await supabase
        .from("subscriptions")
        .select("plan, events_remaining, valid_until")
        .eq("user_id", session.user!.id)
        .single();

      if (error || !data) {
        setCreditStatus("blocked");
        return;
      }

      if (data.plan === "annual") {
        const valid = data.valid_until && new Date(data.valid_until) > new Date();
        setCreditStatus(valid ? "ok" : "blocked");
        return;
      }

      const hasCredit = typeof data.events_remaining === "number" && data.events_remaining > 0;
      setCreditStatus(hasCredit ? "ok" : "blocked");
    }

    checkCredit();
  }, [session.status, session.user?.id]);
  // ─────────────────────────────────────────────────────────────

  const onChange = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const v = e.target.type === "number" ? Number(e.target.value) : e.target.value;
      setForm((f) => ({ ...f, [k]: v }));
    };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.birthdayPerson.trim()) return;
    if (creditStatus !== "ok") return;

    setSaving(true);
    try {
      const { data: credited, error: rpcError } = await supabase
        .rpc("consume_event_credit", { p_user_id: session.user!.id });

      if (rpcError || !credited) {
        setCreditStatus("blocked");
        setSaving(false);
        return;
      }

      const id = await createEvent({ ...form, giftManualOverride: null, maxGuests: null });
      navigate({ to: "/event/$eventId", params: { eventId: id } });
    } finally {
      setSaving(false);
    }
  }

  // ── Estados de carregamento e bloqueio ────────────────────────
  if (session.status === "unauthenticated") {
    navigate({ to: "/auth" });
    return null;
  }

  if (creditStatus === "checking") {
    return (
      <AppShell>
        <div className="flex items-center justify-center py-24 text-muted-foreground text-sm">
          Verificando seu plano…
        </div>
      </AppShell>
    );
  }

  if (creditStatus === "blocked") {
    return (
      <AppShell>
        <div className="mx-auto max-w-md text-center py-20 space-y-4">
          <div className="flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="h-7 w-7" />
            </div>
          </div>
          <h2 className="font-display text-xl font-bold">Sem créditos disponíveis</h2>
          <p className="text-sm text-muted-foreground">
            Você usou todos os seus eventos disponíveis.
            Escolha um plano para criar mais festas.
          </p>
          <Button onClick={() => navigate({ to: "/plans" })}>
            Ver planos
          </Button>
        </div>
      </AppShell>
    );
  }
  // ─────────────────────────────────────────────────────────────

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
            <PartyPopper className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Nova festa</h1>
            <p className="text-sm text-muted-foreground">Em poucos campos você já começa a planejar.</p>
          </div>
        </div>

        {/* Banner de confirmação pós-Stripe */}
        {planParam && planParam !== "free" && (
          <div className="mb-5 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 px-4 py-3 text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
            <span>🎉</span>
            <span>Pagamento confirmado! Crie sua festa agora.</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5 rounded-3xl border border-border/60 bg-card p-5 shadow-card sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome da festa">
              <TextInput required placeholder="Ex: Festa do Pedro 5 anos" value={form.title} onChange={onChange("title")} />
            </Field>
            <Field label="Aniversariante">
              <TextInput required placeholder="Pedro" value={form.birthdayPerson} onChange={onChange("birthdayPerson")} />
            </Field>
            <Field label="Data">
              <TextInput type="date" value={form.date} onChange={onChange("date")} />
            </Field>
            <Field label="Horário">
              <TextInput type="time" value={form.time} onChange={onChange("time")} />
            </Field>
            <Field label="Local">
              <TextInput placeholder="Buffet, salão, casa..." value={form.locationName} onChange={onChange("locationName")} />
            </Field>
            <Field label="Endereço">
              <TextInput placeholder="Rua, número, cidade" value={form.address} onChange={onChange("address")} />
            </Field>
          </div>

          <div className="rounded-2xl bg-muted/50 p-4">
            <h3 className="font-display font-semibold">Limites de não pagantes</h3>
            <p className="text-xs text-muted-foreground">Te avisamos antes de estourar.</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <Field label="Adultos grátis">
                <TextInput type="number" min={0} value={form.adultFreeLimit} onChange={onChange("adultFreeLimit")} />
              </Field>
              <Field label="Crianças grátis">
                <TextInput type="number" min={0} value={form.childFreeLimit} onChange={onChange("childFreeLimit")} />
              </Field>
              <Field label="% extra de lembranças" hint="Margem de segurança">
                <TextInput type="number" min={0} max={100} value={form.giftExtraPercentage} onChange={onChange("giftExtraPercentage")} />
              </Field>
            </div>
          </div>

          <Field label="Observações">
            <TextArea rows={3} placeholder="Tema, dress code, recados..." value={form.notes} onChange={onChange("notes")} />
          </Field>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => history.back()}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? "Criando…" : "Criar festa 🎉"}</Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}