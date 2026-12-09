// src/routes/auth.tsx
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { signIn, signUp, useSession } from "@/hooks/useSession";
import { supabase } from "@/lib/supabase";
import type { AcceptInviteResult } from "@/lib/supabase";
import { z } from "zod";

const searchSchema = z.object({
    redirect: z.string().optional(),
    invite: z.string().optional(),
    trial: z.string().optional(),
}).catch({});

export const Route = createFileRoute("/auth")({
    validateSearch: searchSchema,
    component: AuthPage,
});

type Mode = "login" | "signup" | "forgot";

function AuthPage() {
    const search = useSearch({ from: "/auth" }) as { redirect?: string; invite?: string; trial?: string };

    const [mode, setMode] = useState<Mode>("login");
    const [email, setEmail] = useState("");
    const [password, setPass] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const session = useSession();

    // Quem já está logado não precisa ver o formulário: tocar no ícone
    // do app (start_url /auth) leva direto para as festas. O convite
    // (?invite=) e o teste de 1 dia (?trial=) ficam fora daqui para o
    // acceptAndRedirect cuidar deles.
    useEffect(() => {
        if (session.status === "authenticated" && !search.invite && !search.trial) {
            const redirect = search.redirect && search.redirect !== "/" ? search.redirect : "/app";
            window.location.href = redirect;
        }
    }, [session.status, search.invite, search.trial, search.redirect]);

    // Após login/signup bem-sucedido, aceita o convite (se houver) e
    // redireciona via window.location para garantir reload limpo da sessão.
    async function acceptAndRedirect() {
        if (search.invite) {
            const { data: inv } = await supabase.rpc("accept_invite", { p_token: search.invite }) as
                { data: AcceptInviteResult | null; error: unknown };

            if (inv?.ok && inv?.event_id) {
                window.location.href = `/event/${inv.event_id}`;
                return;
            }
        }

        // Teste de 1 dia: o resgate do código acontece na rota /teste/$code.
        if (search.trial) {
            window.location.href = `/teste/${search.trial}`;
            return;
        }

        // "/" nunca pode ser destino de reload: o netlify.toml serve a
        // landing estática na raiz, então recarregar "/" volta para a
        // landing em vez do app. "/app" existe e redireciona (no cliente)
        // para a home do app.
        const redirect = search.redirect && search.redirect !== "/" ? search.redirect : "/app";
        window.location.href = redirect;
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
                // Mesmo motivo do acceptAndRedirect: "/" como destino
                // recarregaria a landing, não o app.
                const redirectPath = search.redirect && search.redirect !== "/" ? search.redirect : "/app";
                const redirectTo = `${window.location.origin}${redirectPath}`;

                const { data, error } = await signUp(email, password, name, redirectTo);
                if (error) throw error;

                if (data?.session) {
                    await acceptAndRedirect();
                    return;
                }

                setInfo("Conta criada! Verifique seu e-mail para confirmar o cadastro.");
                setLoading(false);
                return;
            }

            // Login
            const { error } = await signIn(email, password);
            if (error) throw error;

            await acceptAndRedirect();

        } catch (err: any) {
            setError(translateError(err.message));
            setLoading(false);
        }
    }

    // Enquanto a sessão carrega ou o redirecionamento acima acontece,
    // não mostra o formulário de login.
    if (session.status !== "unauthenticated") return null;

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
            <div className="w-full max-w-md">
                <div className="mb-8 text-center">
                    <img
                       src="/logo-niver.png"
                       alt="Niver"
                       className="h-24 w-auto mx-auto"
                    />
                    <p className="mt-1 text-base text-muted-foreground">
                        {mode === "login" && "Entre na sua conta"}
                        {mode === "signup" && (search.trial ? "Crie sua conta para liberar seu teste de 1 dia" : "Crie sua conta")}
                        {mode === "forgot" && "Recuperar senha"}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="rounded-3xl border border-border/60 bg-card p-6 shadow-card space-y-4">
                    {mode === "signup" && (
                        <div className="space-y-1.5">
                            <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Seu nome</label>
                            <input
                                required
                                placeholder="Maria Silva"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-lg shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring lg:py-2.5 lg:text-sm"
                            />
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">E-mail</label>
                        <input
                            required
                            type="email"
                            placeholder="voce@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-lg shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring lg:py-2.5 lg:text-sm"
                        />
                    </div>

                    {mode !== "forgot" && (
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Senha</label>
                                {mode === "login" && (
                                    <button type="button" onClick={() => setMode("forgot")} className="text-sm text-primary hover:underline">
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
                                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-lg shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring lg:py-2.5 lg:text-sm"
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
                        className="w-full rounded-xl bg-gradient-primary py-3 text-base font-semibold lg:py-2.5 lg:text-sm text-primary-foreground shadow-soft transition hover:opacity-90 disabled:opacity-60"
                    >
                        {loading ? "Aguarde…" : mode === "login" ? "Entrar" : mode === "signup" ? "Criar conta" : "Enviar e-mail"}
                    </button>
                </form>

                <p className="mt-4 text-center text-base text-muted-foreground">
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