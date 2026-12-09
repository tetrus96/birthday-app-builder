import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-soft px-4">
      <div className="max-w-md text-center">
        <div className="text-7xl">🎈</div>

        <h1 className="mt-4 font-display text-3xl font-bold">
          Página não encontrada
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Essa festa não existe por aqui.
        </p>

        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow"
        >
          Voltar para minhas festas
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  console.error(error);

  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-soft px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-semibold">
          Algo deu errado
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {error.message}
        </p>

        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 rounded-full bg-gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}

export const Route =
  createRootRouteWithContext<{
    queryClient: QueryClient;
  }>()({
    head: () => ({
      meta: [
        {
          charSet: "utf-8",
        },

        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, viewport-fit=cover",
        },

        {
          title: "Niver — Planeje aniversários sem estresse",
        },

        {
          name: "description",
          content:
            "Organize aniversários com controle de convidados, crianças, limites e cálculo automático de lembranças.",
        },

        {
          name: "theme-color",
          content: "#9b6df0",
        },

        {
          name: "apple-mobile-web-app-capable",
          content: "yes",
        },

        {
          name: "apple-mobile-web-app-status-bar-style",
          content: "default",
        },

        {
          name: "apple-mobile-web-app-title",
          content: "Niver",
        },
      ],

      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },

        {
          rel: "stylesheet",
          href: "/dark.css",
        },

        {
          rel: "manifest",
          href: "/site.webmanifest",
        },

        {
          rel: "apple-touch-icon",
          href: "/apple-touch-icon.png",
        },
      ],
    }),

    shellComponent: RootShell,

    component: RootComponent,

    notFoundComponent: NotFoundComponent,

    errorComponent: ErrorComponent,
  });

const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('niver-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch(e) {}
})();
`;

function RootShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />

        <script
          dangerouslySetInnerHTML={{
            __html: themeScript,
          }}
        />

        {/* Registra o service worker gerado no pós-build
            (scripts/generate-sw.mjs). O VitePWA emite este arquivo, mas
            o app é SSR e nada o carregava — sem isso o sw.js nunca ativa. */}
        <script src="/registerSW.js" defer />
      </head>

      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}