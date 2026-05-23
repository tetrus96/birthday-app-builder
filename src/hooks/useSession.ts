// src/hooks/useSession.ts
import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type SessionState =
    | { status: "loading"; session: null; user: null }
    | { status: "authenticated"; session: Session; user: User }
    | { status: "unauthenticated"; session: null; user: null };

// Tenta ler a sessão do localStorage de forma síncrona antes do primeiro render.
// O Supabase armazena a sessão em localStorage com a chave sb-*-auth-token.
// Isso evita o flash de "unauthenticated" durante a hidratação.
// Por isso — sempre "loading" no primeiro render para evitar SSR mismatch:
function getInitialState(): SessionState {
    return { status: "loading", session: null, user: null };

export function useSession(): SessionState {
    const [state, setState] = useState<SessionState>(getInitialState);

    useEffect(() => {
        // Confirma a sessão com o servidor
        supabase.auth.getSession().then(({ data }) => {
            if (data.session) {
                setState({ status: "authenticated", session: data.session, user: data.session.user });
            } else {
                setState({ status: "unauthenticated", session: null, user: null });
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                if (session) {
                    setState({ status: "authenticated", session, user: session.user });
                } else {
                    setState({ status: "unauthenticated", session: null, user: null });
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    return state;
}

// ── Helpers de auth ────────────────────────────────────────────────────────────

export async function signUp(email: string, password: string, name: string, redirectTo?: string) {
    return supabase.auth.signUp({
        email,
        password,
        options: {
            data: { name },
            ...(redirectTo ? { emailRedirectTo: redirectTo } : {}),
        },
    });
}

export async function signIn(email: string, password: string) {
    return supabase.auth.signInWithPassword({ email, password });
}

export async function signOut() {
    return supabase.auth.signOut();
}