import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate } from "@tanstack/react-router";
import { u as useNiverStore, A as AppShell } from "./AppShell-CvL1GhuE.js";
import { F as Field, T as TextInput, a as TextArea, B as Button } from "./Field-DDNv4z_v.js";
import { useState } from "react";
import { PartyPopper } from "lucide-react";
import "zustand";
import "./useSession-i_EK-wvR.js";
import "@supabase/supabase-js";
function NewEvent() {
  const createEvent = useNiverStore((s) => s.createEvent);
  const navigate = useNavigate();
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
    giftExtraPercentage: 10
  });
  const onChange = (k) => (e) => {
    const v = e.target.type === "number" ? Number(e.target.value) : e.target.value;
    setForm((f) => ({
      ...f,
      [k]: v
    }));
  };
  function onSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.birthdayPerson.trim()) return;
    const id = createEvent({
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
  }
  return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-2xl", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-6 flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("div", { className: "flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow", children: /* @__PURE__ */ jsx(PartyPopper, { className: "h-6 w-6" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h1", { className: "font-display text-2xl font-bold sm:text-3xl", children: "Nova festa" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: "Em poucos campos você já começa a planejar." })
      ] })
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
        /* @__PURE__ */ jsxs("div", { className: "mt-3 grid gap-4 sm:grid-cols-3", children: [
          /* @__PURE__ */ jsx(Field, { label: "Adultos grátis", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, value: form.adultFreeLimit, onChange: onChange("adultFreeLimit") }) }),
          /* @__PURE__ */ jsx(Field, { label: "Crianças grátis", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, value: form.childFreeLimit, onChange: onChange("childFreeLimit") }) }),
          /* @__PURE__ */ jsx(Field, { label: "% extra de lembranças", hint: "Margem de segurança", children: /* @__PURE__ */ jsx(TextInput, { type: "number", min: 0, max: 100, value: form.giftExtraPercentage, onChange: onChange("giftExtraPercentage") }) })
        ] })
      ] }),
      /* @__PURE__ */ jsx(Field, { label: "Observações", children: /* @__PURE__ */ jsx(TextArea, { rows: 3, placeholder: "Tema, dress code, recados...", value: form.notes, onChange: onChange("notes") }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-end gap-2 pt-2", children: [
        /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", onClick: () => history.back(), children: "Cancelar" }),
        /* @__PURE__ */ jsx(Button, { type: "submit", children: "Criar festa 🎉" })
      ] })
    ] })
  ] }) });
}
export {
  NewEvent as component
};
