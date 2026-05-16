// src/routes/invite.$token.tsx
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";
import type { AcceptInviteResult } from "@/lib/supabase";

export const Route = createFileRoute("/invite/$token")({
    component: InvitePage,
});

function InvitePage() {
    const { token } = Route.useParams();
    const navigate = useNavigate();
    const session = useSession();

    const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
    const [msg, setMsg] = useState("");

    useEffect(() => {
        if (session.status === "loading") return;

        if (session.status === "unauthenticated") {
            navigate({ to: "/auth", search: { invite: token, redirect: `/invite/${token}` } });
            return;
        }

        supabase
            .rpc("accept_invite", { p_token: token })
            .then(({ data, error }: { data: AcceptInviteResult | null; error: { message: string } | null }) => {
                if (error || !data?.ok) {
                    setStatus("error");
                    setMsg(data?.error ?? error?.message ?? "Convite inválido.");
                } else {
                    setStatus("success");
                    setTimeout(
                        () => navigate({ to: "/event/$eventId", params: { eventId: data.event_id! } }),
                        1500
                    );
                }
            });
    }, [session.status, token, navigate]);

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
            <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-card p-8 text-center shadow-card space-y-4">
                <div className="text-4xl">{status === "error" ? "😕" : "🎉"}</div>
                <h2 className="font-display text-xl font-bold">
                    {status === "loading" && "Verificando convite…"}
                    {status === "success" && "Convite aceito!"}
                    {status === "error" && "Ops!"}
                </h2>
                <p className="text-sm text-muted-foreground">
                    {status === "loading" && "Aguarde um momento…"}
                    {status === "success" && "Redirecionando para a festa…"}
                    {status === "error" && msg}
                </p>
                {status === "loading" && (
                    <div className="flex justify-center">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                )}
            </div>
        </div>
    );
}