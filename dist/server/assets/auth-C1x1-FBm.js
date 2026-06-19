import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { s as signUp, a as signIn } from "./useSession-3Nsmlub8.js";
import { s as supabase } from "./supabase-Rz7pTfiC.js";
import "@supabase/supabase-js";
function AuthPage() {
  const search = useSearch({
    from: "/auth"
  });
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPass] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  async function acceptAndRedirect() {
    if (search.invite) {
      const {
        data: inv
      } = await supabase.rpc("accept_invite", {
        p_token: search.invite
      });
      if (inv?.ok && inv?.event_id) {
        window.location.href = `/event/${inv.event_id}`;
        return;
      }
    }
    window.location.href = search.redirect ?? "/app";
  }
  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === "forgot") {
        const {
          error: error3
        } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/reset`
        });
        if (error3) throw error3;
        setInfo("E-mail de recuperação enviado! Verifique sua caixa de entrada.");
        setLoading(false);
        return;
      }
      if (mode === "signup") {
        const redirectTo = search.redirect ? `${window.location.origin}${search.redirect}` : `${window.location.origin}/`;
        const {
          data,
          error: error3
        } = await signUp(email, password, name, redirectTo);
        if (error3) throw error3;
        if (data?.session) {
          await acceptAndRedirect();
          return;
        }
        setInfo("Conta criada! Verifique seu e-mail para confirmar o cadastro.");
        setLoading(false);
        return;
      }
      const {
        error: error2
      } = await signIn(email, password);
      if (error2) throw error2;
      await acceptAndRedirect();
    } catch (err) {
      setError(translateError(err.message));
      setLoading(false);
    }
  }
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-sm", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-8 text-center", children: [
      /* @__PURE__ */ jsx("img", { src: "/logo-niver.png", alt: "Niver", className: "h-24 w-auto mx-auto" }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1 text-sm text-muted-foreground", children: [
        mode === "login" && "Entre na sua conta",
        mode === "signup" && "Crie sua conta gratuita",
        mode === "forgot" && "Recuperar senha"
      ] })
    ] }),
    /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "rounded-3xl border border-border/60 bg-card p-6 shadow-card space-y-4", children: [
      mode === "signup" && /* @__PURE__ */ jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsx("label", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: "Seu nome" }),
        /* @__PURE__ */ jsx("input", { required: true, placeholder: "Maria Silva", value: name, onChange: (e) => setName(e.target.value), className: "w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsx("label", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: "E-mail" }),
        /* @__PURE__ */ jsx("input", { required: true, type: "email", placeholder: "voce@email.com", value: email, onChange: (e) => setEmail(e.target.value), className: "w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring" })
      ] }),
      mode !== "forgot" && /* @__PURE__ */ jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("label", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: "Senha" }),
          mode === "login" && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setMode("forgot"), className: "text-xs text-primary hover:underline", children: "Esqueceu?" })
        ] }),
        /* @__PURE__ */ jsx("input", { required: true, type: "password", placeholder: "••••••••", minLength: 6, value: password, onChange: (e) => setPass(e.target.value), className: "w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring" })
      ] }),
      error && /* @__PURE__ */ jsx("div", { className: "rounded-xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive", children: error }),
      info && /* @__PURE__ */ jsx("div", { className: "rounded-xl bg-success/10 px-4 py-2.5 text-sm text-success", children: info }),
      /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "w-full rounded-xl bg-gradient-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition hover:opacity-90 disabled:opacity-60", children: loading ? "Aguarde…" : mode === "login" ? "Entrar" : mode === "signup" ? "Criar conta" : "Enviar e-mail" })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "mt-4 text-center text-sm text-muted-foreground", children: mode === "login" ? /* @__PURE__ */ jsxs(Fragment, { children: [
      "Não tem conta?",
      " ",
      /* @__PURE__ */ jsx("button", { onClick: () => {
        setMode("signup");
        setError(null);
      }, className: "font-medium text-primary hover:underline", children: "Cadastre-se" })
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      "Já tem conta?",
      " ",
      /* @__PURE__ */ jsx("button", { onClick: () => {
        setMode("login");
        setError(null);
      }, className: "font-medium text-primary hover:underline", children: "Entrar" })
    ] }) })
  ] }) });
}
function translateError(msg) {
  if (msg.includes("Invalid login credentials")) return "E-mail ou senha incorretos.";
  if (msg.includes("User already registered")) return "Este e-mail já está cadastrado.";
  if (msg.includes("Password should be at least")) return "A senha precisa ter pelo menos 6 caracteres.";
  if (msg.includes("Unable to validate email")) return "E-mail inválido.";
  if (msg.includes("Email not confirmed")) return "Confirme seu e-mail antes de entrar.";
  return msg;
}
export {
  AuthPage as component
};
