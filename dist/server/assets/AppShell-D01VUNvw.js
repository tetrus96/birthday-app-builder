import { jsxs, jsx } from "react/jsx-runtime";
import { useRouterState, useNavigate, Link } from "@tanstack/react-router";
import { Home, Plus, Sun, Moon, LogOut } from "lucide-react";
import { b as signOut } from "./useSession-3Nsmlub8.js";
import { useState, useEffect } from "react";
function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem("niver-theme");
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("niver-theme", theme);
  }, [theme]);
  function toggle() {
    setTheme((t) => t === "dark" ? "light" : "dark");
  }
  return { theme, toggle };
}
function AppShell({ children }) {
  const { location } = useRouterState();
  const navigate = useNavigate();
  const isHome = location.pathname === "/app";
  const { theme, toggle } = useTheme();
  async function handleSignOut() {
    await signOut();
    navigate({ to: "/auth" });
  }
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-gradient-soft", children: [
    /* @__PURE__ */ jsx("header", { className: "sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6", children: [
      /* @__PURE__ */ jsx(Link, { to: "/app", className: "flex items-center group", children: /* @__PURE__ */ jsx(
        "img",
        {
          src: "/logo-niver.png",
          alt: "Niver",
          className: "h-10 w-auto transition-transform group-hover:scale-105"
        }
      ) }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        !isHome ? /* @__PURE__ */ jsxs(Link, { to: "/app", className: "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors", children: [
          /* @__PURE__ */ jsx(Home, { className: "h-4 w-4" }),
          " Festas"
        ] }) : /* @__PURE__ */ jsxs(Link, { to: "/event/new", className: "inline-flex items-center gap-1.5 rounded-full bg-gradient-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground shadow-soft hover:shadow-glow transition-shadow", children: [
          /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" }),
          " Nova"
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: toggle,
            title: theme === "dark" ? "Modo claro" : "Modo escuro",
            className: "inline-flex items-center justify-center rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
            children: theme === "dark" ? /* @__PURE__ */ jsx(Sun, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(Moon, { className: "h-4 w-4" })
          }
        ),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: handleSignOut,
            title: "Sair",
            className: "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors",
            children: [
              /* @__PURE__ */ jsx(LogOut, { className: "h-4 w-4" }),
              /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "Sair" })
            ]
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("main", { className: "mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6", children })
  ] });
}
export {
  AppShell as A
};
