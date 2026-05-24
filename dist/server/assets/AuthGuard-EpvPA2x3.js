import { jsx, Fragment } from "react/jsx-runtime";
import { useLocation, Navigate } from "@tanstack/react-router";
import { u as useSession } from "./useSession-DWaWgFr_.js";
function AuthGuard({ children }) {
  const session = useSession();
  const location = useLocation();
  if (session.status === "loading") {
    return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center", children: /* @__PURE__ */ jsx("div", { className: "h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" }) });
  }
  if (session.status === "unauthenticated") {
    if (location.pathname.startsWith("/auth")) {
      return /* @__PURE__ */ jsx(Fragment, { children });
    }
    const redirect = location.pathname + (location.searchStr ?? "");
    return /* @__PURE__ */ jsx(
      Navigate,
      {
        to: "/auth",
        search: { redirect }
      }
    );
  }
  return /* @__PURE__ */ jsx(Fragment, { children });
}
export {
  AuthGuard as A
};
