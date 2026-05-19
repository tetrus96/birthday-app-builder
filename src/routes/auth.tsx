// src/routes/auth.tsx
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { signIn, signUp } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";
import type { AcceptInviteResult } from "@/lib/supabase";
import { z } from "zod";

const searchSchema = z.object({
    redirect: z.string().optional(),
    invite: z.string().optional(),
}).catch({});

export const Route = createFileRoute("/auth")({
    validateSearch: searchSchema,
    component: AuthPage,
});

type Mode = "login" | "signup" | "forgot";

function AuthPage() {
    const navigate = useNavigate();
    const search = useSearch({ from: "/auth" }) as { redirect?: string; invite?: string };

    const [mode, setMode] = useState<Mode>("login");
    const [email, setEmail] = useState("");
    const [password, setPass] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // Aguarda sessão estar disponível antes de navegar.
    // Tenta getSession() primeiro; se não tiver, escuta onAuthStateChange
    // com timeout de 3s para não travar caso o evento não dispare.
    async function waitForSession(): Promise<void> {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) return;

        await new Promise<void>((resolve) => {
            const timeout = setTimeout(resolve, 3000); // fallback após 3s

            const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
                if (event === "SIGNED_IN" || session) {
                    clearTimeout(timeout);
                    subscription.unsubscribe();
                    resolve();
                }
            });
        });
    }

    // Aceita o convite e navega direto pro evento, evitando dupla chamada
    // caso o redirect aponte para /invite/:token novamente.
    async function acceptInviteAndNavigate(fallback: string) {
        await waitForSession();

        if (search.invite) {
            const { data: inv } = await supabase.rpc("accept_invite", { p_token: search.invite }) as
                { data: AcceptInviteResult | null; error: unknown };

            if (inv?.ok && inv?.event_id) {
                navigate({ to: "/event/$eventId", params: { eventId: inv.event_id } });
                return;
            }
        }

        navigate({ to: fallback as any });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setInfo(null);
        setLoading(true);

        try {
            if (mode === "forgot") {
                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/auth/reset`,
                });
                if (error) throw error;
                setInfo("E-mail de recuperação enviado! Verifique sua caixa de entrada.");
                setLoading(false);
                return;
            }

            if (mode === "signup") {
                const redirectTo = search.redirect
                    ? `${window.location.origin}${search.redirect}`
                    : `${window.location.origin}/`;

                const { data, error } = await signUp(email, password, name, redirectTo);
                if (error) throw error;

                if (data?.session) {
                    await acceptInviteAndNavigate(search.redirect ?? "/");
                    return;
                }

                setInfo("Conta criada! Verifique seu e-mail para confirmar o cadastro.");
                setLoading(false);
                return;
            }

            // Login
            const { data, error } = await signIn(email, password);
            if (error) throw error;

            // Se signIn já retornou sessão, navega direto sem esperar evento
            if (data?.session) {
                if (search.invite) {
                    const { data: inv } = await supabase.rpc("accept_invite", { p_token: search.invite }) as
                        { data: AcceptInviteResult | null; error: unknown };
                    if (inv?.ok && inv?.event_id) {
                        navigate({ to: "/event/$eventId", params: { eventId: inv.event_id } });
                        return;
                    }
                }
                navigate({ to: (search.redirect ?? "/") as any });
                return;
            }

            // Fallback: espera sessão via evento
            await acceptInviteAndNavigate(search.redirect ?? "/");

        } catch (err: any) {
            setError(translateError(err.message));
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
            <div className="w-full max-w-sm">
                <div className="mb-8 text-center">
                    <img
                       src="/logo-niver.png"
                       alt="Niver"
                       className="h-24 w-auto mx-auto"
                    />
                    <p className="mt-1 text-sm text-muted-foreground">
                        {mode === "login" && "Entre na sua conta"}
                        {mode === "signup" && "Crie sua conta gratuita"}
                        {mode === "forgot" && "Recuperar senha"}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="rounded-3xl border border-border/60 bg-card p-6 shadow-card space-y-4">
                    {mode === "signup" && (
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Seu nome</label>
                            <input
                                required
                                placeholder="Maria Silva"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring"
                            />
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">E-mail</label>
                        <input
                            required
                            type="email"
                            placeholder="voce@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring"
                        />
                    </div>

                    {mode !== "forgot" && (
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Senha</label>
                                {mode === "login" && (
                                    <button type="button" onClick={() => setMode("forgot")} className="text-xs text-primary hover:underline">
                                        Esqueceu?
                                    </button>
                                )}
                            </div>
                            <input
                                required
                                type="password"
                                placeholder="••••••••"
                                minLength={6}
                                value={password}
                                onChange={(e) => setPass(e.target.value)}
                                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring"
                            />
                        </div>
                    )}

                    {error && (
                        <div className="rounded-xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>
                    )}
                    {info && (
                        <div className="rounded-xl bg-success/10 px-4 py-2.5 text-sm text-success">{info}</div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-gradient-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition hover:opacity-90 disabled:opacity-60"
                    >
                        {loading ? "Aguarde…" : mode === "login" ? "Entrar" : mode === "signup" ? "Criar conta" : "Enviar e-mail"}
                    </button>
                </form>

                <p className="mt-4 text-center text-sm text-muted-foreground">
                    {mode === "login" ? (
                        <>Não tem conta?{" "}
                            <button onClick={() => { setMode("signup"); setError(null); }} className="font-medium text-primary hover:underline">Cadastre-se</button>
                        </>
                    ) : (
                        <>Já tem conta?{" "}
                            <button onClick={() => { setMode("login"); setError(null); }} className="font-medium text-primary hover:underline">Entrar</button>
                        </>
                    )}
                </p>
            </div>
        </div>
    );
}

function translateError(msg: string): string {
    if (msg.includes("Invalid login credentials")) return "E-mail ou senha incorretos.";
    if (msg.includes("User already registered")) return "Este e-mail já está cadastrado.";
    if (msg.includes("Password should be at least")) return "A senha precisa ter pelo menos 6 caracteres.";
    if (msg.includes("Unable to validate email")) return "E-mail inválido.";
    if (msg.includes("Email not confirmed")) return "Confirme seu e-mail antes de entrar.";
    return msg;
}