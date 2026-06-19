import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { u as useSession } from "./useSession-3Nsmlub8.js";
import { s as supabase } from "./supabase-Rz7pTfiC.js";
import { R as Route } from "./router-C4DRTBrF.js";
import "@supabase/supabase-js";
import "@tanstack/react-query";
import "zod";
function InvitePage() {
  const {
    token
  } = Route.useParams();
  const navigate = useNavigate();
  const session = useSession();
  const [status, setStatus] = useState("loading");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (session.status === "loading") return;
    if (session.status === "unauthenticated") {
      navigate({
        to: "/auth",
        search: {
          invite: token,
          redirect: `/invite/${token}`
        }
      });
      return;
    }
    supabase.rpc("accept_invite", {
      p_token: token
    }).then(({
      data,
      error
    }) => {
      if (error || !data?.ok) {
        setStatus("error");
        setMsg(data?.error ?? error?.message ?? "Convite inválido.");
      } else {
        setStatus("success");
        setTimeout(() => navigate({
          to: "/event/$eventId",
          params: {
            eventId: data.event_id
          }
        }), 1500);
      }
    });
  }, [session.status, token, navigate]);
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-sm rounded-3xl border border-border/60 bg-card p-8 text-center shadow-card space-y-4", children: [
    /* @__PURE__ */ jsx("div", { className: "text-4xl", children: status === "error" ? "😕" : "🎉" }),
    /* @__PURE__ */ jsxs("h2", { className: "font-display text-xl font-bold", children: [
      status === "loading" && "Verificando convite…",
      status === "success" && "Convite aceito!",
      status === "error" && "Ops!"
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "text-sm text-muted-foreground", children: [
      status === "loading" && "Aguarde um momento…",
      status === "success" && "Redirecionando para a festa…",
      status === "error" && msg
    ] }),
    status === "loading" && /* @__PURE__ */ jsx("div", { className: "flex justify-center", children: /* @__PURE__ */ jsx("div", { className: "h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" }) })
  ] }) });
}
export {
  InvitePage as component
};
