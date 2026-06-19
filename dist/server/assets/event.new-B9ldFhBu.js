import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate } from "@tanstack/react-router";
import { A as AppShell } from "./AppShell-B_XMGh8A.js";
import { B as Button, F as Field, T as TextInput, a as TextArea } from "./Field-DYTZ3m0K.js";
import { u as useNiverStore } from "./niver-store-BT-TRCEH.js";
import { u as useSession } from "./useSession-3Nsmlub8.js";
import { s as supabase } from "./supabase-Rz7pTfiC.js";
import { useState, useEffect } from "react";
import { AlertCircle, PartyPopper } from "lucide-react";
import "zustand";
import "@supabase/supabase-js";
function usePlanParam() {
  const [plan, setPlan] = useState(null);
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
    title: "",
    birthdayPerson: "",
    date: "",
    time: "",
    locationName: "",
    address: "",
    notes: "",
    adultFreeLimit: 20,
    childFreeLimit: 15,
    giftExtraPercentage: 10,
    childPayingAge: 5
    // ✅ NOVO v9
  });
  const [saving, setSaving] = useState(false);
  const [creditStatus, setCreditStatus] = useState("checking");
  useEffect(() => {
    console.log("[event.new] session status:", session.status, "user:", session.user?.id);
    if (session.status !== "authenticated" || !session.user?.id) return;
    async function checkCredit() {
      console.log("[event.new] consultando get_my_subscription para:", session.user.id);
      const {
        data,
        error
      } = await supabase.rpc("get_my_subscription");
      console.log("[event.new] get_my_subscription →", {
        data,
        error
      });
      if (error || !data || data.length === 0) {
        console.log("[event.new] bloqueado — sem dados ou erro:", error);
        setCreditStatus("blocked");
        return;
      }
      const sub = data[0];
      if (sub.plan === "annual") {
        const valid = sub.valid_until && new Date(sub.valid_until) > /* @__PURE__ */ new Date();
        console.log("[event.new] annual → valid_until:", sub.valid_until, "valid:", valid);
        setCreditStatus(valid ? "ok" : "blocked");
        return;
      }
      const hasCredit = typeof sub.events_remaining === "number" && sub.events_remaining > 0;
      console.log("[event.new] free/single → hasCredit:", hasCredit, "events_remaining:", sub.events_remaining);
      setCreditStatus(hasCredit ? "ok" : "blocked");
    }
    checkCredit();
  }, [session.status, session.user?.id]);
  console.log("[event.new] render → creditStatus:", creditStatus, "session:", session.status);
  const onChange = (k) => (e) => {
    const v = e.target.type === "number" ? Number(e.target.value) : e.target.value;
    setForm((f) => ({
      ...f,
      [k]: v
    }));
  };
  async function onSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.birthdayPerson.trim()) return;
    if (creditStatus !== "ok") return;
    setSaving(true);
    try {
      const {
        data: credited,
        error: rpcError
      } = await supabase.rpc("consume_event_credit", {
        p_user_id: session.user.id
      });
      if (rpcError || !credited) {
        setCreditStatus("blocked");
        setSaving(false);
        return;
      }
      const id = await createEvent({
        ...form,
        giftManualOverride: null,
        maxGuests: null
      });
      navigate({
        to: "/event/$eventId",
        params: {
          eventId: id
        }
      });
    } finally {
      setSaving(false);
    }
  }
  if (session.status === "unauthenticated") {
    navigate({
      to: "/auth"
    });
    return null;
  }
  if (creditStatus === "checking") {
    return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center py-24 text-muted-foreground text-sm", children: "Verificando seu plano…" }) });
  }
  if (creditStatus === "blocked") {
    return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-md text-center py-20 space-y-4", children: [
      /* @__PURE__ */ jsx("div", { className: "flex justify-center", children: /* @__PURE__ */ jsx("div", { className: "flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive", children: /* @__PURE__ */ jsx(AlertCircle, { className: "h-7 w-7" }) }) }),
      /* @__PURE__ */ jsx("h2", { className: "font-display text-xl font-bold", children: "Sem créditos disponíveis" }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: "Você usou todos os seus eventos disponíveis. Escolha um plano para criar mais festas." }),
      /* @__PURE__ */ jsx(Button, { onClick: () => navigate({
        to: "/plans"
      }), children: "Ver planos" })
    ] }) });
  }
  return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-2xl", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-6 flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("div", { className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow", children: /* @__PURE__ */ jsx(PartyPopper, { className: "h-6 w-6" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold sm:text-3xl", children: "Nova festa" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: "Em poucos campos você já começa a planejar." })
      ] })
    ] }),
    planParam && planParam !== "free" && /* @__PURE__ */ jsxs("div", { className: "mb-5 rounded-2xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 px-4 py-3 text-sm text-green-700 dark:text-green-300 flex items-center gap-2", children: [
      /* @__PURE__ */ jsx("span", { children: "🎉" }),
      /* @__PURE__ */ jsx("span", { children: "Pagamento confirmado! Crie sua festa agora." })
    ] }),
    /* @__PURE__ */ jsxs("form", { onSubmit, className: "space-y-5 rounded-3xl border border-border/60 bg-card p-5 shadow-card sm:p-7", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
        /* @__PURE__ */ jsx(Field, { label: "Nome da festa", children: /* @__PURE__ */ jsx(TextInput, { required: true, placeholder: "Ex: Festa do Pedro 5 anos", value: form.title, onChange: onChange("title") }) }),
        /* @__PURE__ */ jsx(Field, { label: "Aniversariante", children: /* @__PURE__ */ jsx(TextInput, { required: true, placeholder: "Pedro", value: form.birthdayPerson, onChange: onChange("birthdayPerson") }) }),
        /* @__PURE__ */ jsx(Field, { label: "Data", children: /* @__PURE__ */ jsx(TextInput, { type: "date", value: form.date, onChange: onChange("date") }) }),
        /* @__PURE__ */ jsx(Field, { label: "Horário", children: /* @__PURE__ */ jsx(TextInput, { type: "time", value: form.time, onChange: onChange("time") }) }),
        /* @__PURE__ */ jsx(Field, { label: "Local", children: /* @__PURE__ */ jsx(TextInput, { placeholder: "Buffet, salão, casa...", value: form.locationName, onChange: onChange("locationName") }) }),
        /* @__PURE__ */ jsx(Field, { label: "Endereço", children: /* @__PURE__ */ jsx(TextInput, { placeholder: "Rua, número, cidade", value: form.address, onChange: onChange("address") }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl bg-muted/50 p-4", children: [
        /* @__PURE__ */ jsx("h3", { className: "font-display font-semibold", children: "Limites de não pagantes" }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground", children: "Te avisamos antes de estourar." }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 grid gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsx(Field, { label: "Adultos grátis", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, value: form.adultFreeLimit, onChange: onChange("adultFreeLimit") }) }),
          /* @__PURE__ */ jsx(Field, { label: "Crianças grátis", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, value: form.childFreeLimit, onChange: onChange("childFreeLimit") }) }),
          /* @__PURE__ */ jsx(Field, { label: "% extra de lembranças", hint: "Margem de segurança", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, max: 100, value: form.giftExtraPercentage, onChange: onChange("giftExtraPercentage") }) }),
          /* @__PURE__ */ jsx(Field, { label: "Crianças pagam a partir de (anos)", hint: "Abaixo dessa idade não entram no excedente", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, max: 18, value: form.childPayingAge, onChange: onChange("childPayingAge") }) })
        ] })
      ] }),
      /* @__PURE__ */ jsx(Field, { label: "Observações", children: /* @__PURE__ */ jsx(TextArea, { rows: 3, placeholder: "Tema, dress code, recados...", value: form.notes, onChange: onChange("notes") }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-end gap-2 pt-2", children: [
        /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", onClick: () => history.back(), children: "Cancelar" }),
        /* @__PURE__ */ jsx(Button, { type: "submit", disabled: saving, children: saving ? "Criando…" : "Criar festa 🎉" })
      ] })
    ] })
  ] }) });
}
export {
  NewEvent as component
};
