import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, useRouter, Link, Outlet, HeadContent, Scripts, createFileRoute, lazyRouteComponent, createRouter } from "@tanstack/react-router";
import { jsx, jsxs } from "react/jsx-runtime";
import { z } from "zod";
const appCss = "/assets/styles-IvMVmAns.css";
function NotFoundComponent() {
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-gradient-soft px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsx("div", { className: "text-7xl", children: "🎈" }),
    /* @__PURE__ */ jsx("h1", { className: "mt-4 font-display text-3xl font-bold", children: "Página não encontrada" }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "Essa festa não existe por aqui." }),
    /* @__PURE__ */ jsx(
      Link,
      {
        to: "/",
        className: "mt-6 inline-flex rounded-full bg-gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow",
        children: "Voltar para minhas festas"
      }
    )
  ] }) });
}
function ErrorComponent({
  error,
  reset
}) {
  console.error(error);
  const router2 = useRouter();
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-gradient-soft px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "font-display text-xl font-semibold", children: "Algo deu errado" }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: error.message }),
    /* @__PURE__ */ jsx(
      "button",
      {
        onClick: () => {
          router2.invalidate();
          reset();
        },
        className: "mt-6 rounded-full bg-gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-glow",
        children: "Tentar novamente"
      }
    )
  ] }) });
}
const Route$7 = createRootRouteWithContext()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8"
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1"
      },
      {
        title: "Niver — Planeje aniversários sem estresse"
      },
      {
        name: "description",
        content: "Organize aniversários com controle de convidados, crianças, limites e cálculo automático de lembranças."
      },
      {
        name: "theme-color",
        content: "#9b6df0"
      },
      {
        name: "apple-mobile-web-app-capable",
        content: "yes"
      },
      {
        name: "apple-mobile-web-app-status-bar-style",
        content: "default"
      },
      {
        name: "apple-mobile-web-app-title",
        content: "Niver"
      }
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss
      },
      {
        rel: "stylesheet",
        href: "/dark.css"
      },
      {
        rel: "manifest",
        href: "/site.webmanifest"
      },
      {
        rel: "apple-touch-icon",
        href: "/apple-touch-icon.png"
      }
    ]
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent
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
  children
}) {
  return /* @__PURE__ */ jsxs("html", { lang: "pt-BR", children: [
    /* @__PURE__ */ jsxs("head", { children: [
      /* @__PURE__ */ jsx(HeadContent, {}),
      /* @__PURE__ */ jsx(
        "script",
        {
          dangerouslySetInnerHTML: {
            __html: themeScript
          }
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("body", { children: [
      children,
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
function RootComponent() {
  const { queryClient } = Route$7.useRouteContext();
  return /* @__PURE__ */ jsx(QueryClientProvider, { client: queryClient, children: /* @__PURE__ */ jsx(Outlet, {}) });
}
const $$splitComponentImporter$6 = () => import("./plans-DGmqpGsd.js");
const Route$6 = createFileRoute("/plans")({
  component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
const $$splitComponentImporter$5 = () => import("./auth-B4uK1JMV.js");
const searchSchema = z.object({
  redirect: z.string().optional(),
  invite: z.string().optional()
}).catch({});
const Route$5 = createFileRoute("/auth")({
  validateSearch: searchSchema,
  component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
const $$splitComponentImporter$4 = () => import("./index-B_rHMW-n.js");
const Route$4 = createFileRoute("/")({
  component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
const $$splitComponentImporter$3 = () => import("./invite._token-hvIUepGJ.js");
const Route$3 = createFileRoute("/invite/$token")({
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./event.new-B9ldFhBu.js");
const Route$2 = createFileRoute("/event/new")({
  component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
const $$splitComponentImporter$1 = () => import("./event._eventId-DdUK9_5h.js");
const Route$1 = createFileRoute("/event/$eventId")({
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const $$splitComponentImporter = () => import("./confirm._token-WeMqbPk-.js");
const Route = createFileRoute("/confirm/$token")({
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const PlansRoute = Route$6.update({
  id: "/plans",
  path: "/plans",
  getParentRoute: () => Route$7
});
const AuthRoute = Route$5.update({
  id: "/auth",
  path: "/auth",
  getParentRoute: () => Route$7
});
const IndexRoute = Route$4.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$7
});
const InviteTokenRoute = Route$3.update({
  id: "/invite/$token",
  path: "/invite/$token",
  getParentRoute: () => Route$7
});
const EventNewRoute = Route$2.update({
  id: "/event/new",
  path: "/event/new",
  getParentRoute: () => Route$7
});
const EventEventIdRoute = Route$1.update({
  id: "/event/$eventId",
  path: "/event/$eventId",
  getParentRoute: () => Route$7
});
const ConfirmTokenRoute = Route.update({
  id: "/confirm/$token",
  path: "/confirm/$token",
  getParentRoute: () => Route$7
});
const rootRouteChildren = {
  IndexRoute,
  AuthRoute,
  PlansRoute,
  ConfirmTokenRoute,
  EventEventIdRoute,
  EventNewRoute,
  InviteTokenRoute
};
const routeTree = Route$7._addFileChildren(rootRouteChildren)._addFileTypes();
const getRouter = () => {
  const queryClient = new QueryClient();
  const router2 = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0
  });
  return router2;
};
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  Route$3 as R,
  Route$1 as a,
  Route as b,
  router as r
};
