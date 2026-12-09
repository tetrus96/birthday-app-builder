// src/routes/app.tsx
// Compatibilidade: o botão "Entrar" da landing page apontava para /app,
// que nunca foi uma rota do app (a home é "/"). Qualquer link antigo
// para /app (favoritos, mensagens, e-mails) cai aqui e é redirecionado
// para a home, que por sua vez leva ao login quando necessário.
import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/app")({
  component: () => <Navigate to="/" replace />,
});
