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
    childPayingAge: 5, // ✅ NOVO v9
  });
  const [saving, setSaving] = useState(false);
  const [creditStatus, setCreditStatus] = useState<"checking" | "ok" | "blocked">("checking");
  // Assinatura consultada, para a tela de bloqueado diferenciar teste vencido.
  const [sub, setSub] = useState<{ plan: string; valid_until: string | null } | null>(null);

  useEffect(() => {
    console.log("[event.new] session status:", session.status, "user:", session.user?.id);
    if (session.status !== "authenticated" || !session.user?.id) return;

    async function checkCredit() {
      console.log("[event.new] consultando get_my_subscription para:", session.user!.id);
      const { data, error } = await supabase.rpc("get_my_subscription");

      console.log("[event.new] get_my_subscription →", { data, error });

      if (error || !data || data.length === 0) {
        console.log("[event.new] bloqueado — sem dados ou erro:", error);
        setCreditStatus("blocked");
        return;
      }

      const sub = data[0];
      setSub({ plan: sub.plan, valid_until: sub.valid_until });

      if (sub.plan === "annual") {
        const valid = sub.valid_until && new Date(sub.valid_until) > new Date();
        console.log("[event.new] annual → valid_until:", sub.valid_until, "valid:", valid);
        setCreditStatus(valid ? "ok" : "blocked");
        return;
      }

      const hasCredit = typeof sub.events_remaining === "number" && sub.events_remaining > 0;
      // Teste de 1 dia: validade preenchida e vencida = sem acesso,
      // mesmo com crédito restante.
      const notExpired = !sub.valid_until || new Date(sub.valid_until) > new Date();
      console.log("[event.new] free/single → hasCredit:", hasCredit, "events_remaining:", sub.events_remaining, "notExpired:", notExpired);
      setCreditStatus(hasCredit && notExpired ? "ok" : "blocked");
    }

    checkCredit();
  }, [session.status, session.user?.id]);

  console.log("[event.new] render → creditStatus:", creditStatus, "session:", session.status);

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
    // Teste de 1 dia vencido: plano free com valid_until no passado.
    const trialExpired =
      sub?.plan === "free" && !!sub?.valid_until && new Date(sub.valid_until) <= new Date();

    return (
      <AppShell>
        <div className="mx-auto max-w-md text-center py-20 space-y-4">
          <div className="flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="h-7 w-7" />
            </div>
          </div>
          <h2 className="font-display text-xl font-bold">
            {trialExpired ? "Seu teste de 1 dia acabou" : "Sem acesso para criar festas"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {trialExpired
              ? "Suas 24 horas de teste terminaram. O que você criou continua salvo — assine um plano para criar novas festas."
              : "Peça o link de teste de 1 dia ao Angelo ou assine um plano para criar festas."}
          </p>
          <Button onClick={() => navigate({ to: "/plans" })}>
            Ver planos
          </Button>
        </div>
      </AppShell>
    );
  }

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

        {planParam && planParam !== "free" && (
          <div className="mb-5 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 px-4 py-3 text-sm text-green-700 dark:text-green-300 flex items-center gap-2">
            <span>🎉</span>
            <span>Pagamento confirmado! Crie sua festa agora.</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5 rounded-3xl border border-border/60 bg-card p-5 shadow-card sm:p-7">
          <div className="grid gap-4 lg:grid-cols-2">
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
            <div className="mt-3 grid gap-4 lg:grid-cols-2">
              <Field label="Adultos grátis">
                <TextInput type="number" min={0} value={form.adultFreeLimit} onChange={onChange("adultFreeLimit")} />
              </Field>
              <Field label="Crianças grátis">
                <TextInput type="number" min={0} value={form.childFreeLimit} onChange={onChange("childFreeLimit")} />
              </Field>
              <Field label="% extra de lembranças" hint="Margem de segurança">
                <TextInput type="number" min={0} max={100} value={form.giftExtraPercentage} onChange={onChange("giftExtraPercentage")} />
              </Field>
              {/* ✅ NOVO v9 */}
              <Field label="Crianças pagam a partir de (anos)" hint="Abaixo dessa idade não entram no excedente">
                <TextInput type="number" min={0} max={18} value={form.childPayingAge} onChange={onChange("childPayingAge")} />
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