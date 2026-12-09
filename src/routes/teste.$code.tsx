// src/routes/teste.$code.tsx — Link direto do teste de 1 dia do Niver.
// Quem abre o link cria a conta (ou entra) e resgata 24h de acesso total.
// Espelha o fluxo de src/routes/invite.$token.tsx.
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";
import type { RedeemTrialResult } from "@/lib/supabase";
import { format, parseISO, isValid } from "date-fns";
import { ptBR } from "date-fns/locale";

export const Route = createFileRoute("/teste/$code")({
    component: TestePage,
});

function TestePage() {
    const { code } = Route.useParams();
    const navigate = useNavigate();
    const session = useSession();

    const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
    const [msg, setMsg] = useState("");
    const [validUntil, setValidUntil] = useState<string | null>(null);

    useEffect(() => {
        if (session.status === "loading") return;

        if (session.status === "unauthenticated") {
            navigate({ to: "/auth", search: { trial: code, redirect: `/teste/${code}` } });
            return;
        }

        supabase
            .rpc("redeem_trial_code", { p_code: code })
            .then(({ data, error }: { data: RedeemTrialResult | null; error: { message: string } | null }) => {
                if (error || !data?.ok) {
                    setStatus("error");
                    setMsg(data?.error ?? error?.message ?? "Não foi possível liberar o teste.");
                } else {
                    setStatus("success");
                    if (data.valid_until) setValidUntil(data.valid_until);
                }
            });
    }, [session.status, code, navigate]);

    const validUntilLabel =
        validUntil && isValid(parseISO(validUntil))
            ? format(parseISO(validUntil), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })
            : null;

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
            <div className="w-full max-w-sm rounded-3xl border border-border/60 bg-card p-8 text-center shadow-card space-y-4">
                <div className="text-4xl">{status === "error" ? "Ops!" : "Teste de 1 dia"}</div>
                <h2 className="font-display text-xl font-bold">
                    {status === "loading" && "Verificando seu link de teste…"}
                    {status === "success" && "Teste liberado!"}
                    {status === "error" && "Não deu para liberar o teste"}
                </h2>
                <p className="text-sm text-muted-foreground">
                    {status === "loading" && "Aguarde um momento…"}
                    {status === "success" && (
                        <>
                            Você tem 24 horas para testar o Niver com todas as funções.
                            {validUntilLabel && (
                                <> Seu teste vale até <strong>{validUntilLabel}</strong>.</>
                            )}
                        </>
                    )}
                    {status === "error" && msg}
                </p>
                {status === "loading" && (
                    <div className="flex justify-center">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    </div>
                )}
                {status === "success" && (
                    <button
                        onClick={() => navigate({ to: "/event/new" })}
                        className="w-full rounded-xl bg-gradient-primary py-3 text-base font-semibold text-primary-foreground shadow-soft transition hover:opacity-90"
                    >
                        Criar minha festa de teste
                    </button>
                )}
                {status === "error" && (
                    <button
                        onClick={() => navigate({ to: "/plans" })}
                        className="w-full rounded-xl bg-gradient-primary py-3 text-base font-semibold text-primary-foreground shadow-soft transition hover:opacity-90"
                    >
                        Ver planos
                    </button>
                )}
            </div>
        </div>
    );
}
