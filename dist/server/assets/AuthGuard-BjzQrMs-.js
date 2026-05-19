import { jsx, Fragment } from "react/jsx-runtime";
import { Navigate } from "@tanstack/react-router";
import { u as useSession } from "./useSession-i_EK-wvR.js";
function AuthGuard({ children }) {
  const session = useSession();
  if (session.status === "loading") {
    return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center", children: /* @__PURE__ */ jsx("div", { className: "h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" }) });
  }
  if (session.status === "unauthenticated") {
    const redirect = encodeURIComponent(window.location.pathname + window.location.search);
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
