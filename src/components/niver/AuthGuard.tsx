// src/components/niver/AuthGuard.tsx
import { Navigate } from "@tanstack/react-router";
import { useSession } from "@/hooks/useSession";

export function AuthGuard({ children }: { children: React.ReactNode }) {
    const session = useSession();

    if (session.status === "loading") {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
        );
    }

    if (session.status === "unauthenticated") {
        const redirect = encodeURIComponent(window.location.pathname + window.location.search);
        return (
            <Navigate
                to="/auth"
                search={{ redirect }}
            />
        );
    }

    return <>{children}</>;
}