import { jsxs, jsx } from "react/jsx-runtime";
function Field({ label, hint, children }) {
  return /* @__PURE__ */ jsxs("label", { className: "block", children: [
    /* @__PURE__ */ jsx("span", { className: "mb-1.5 block text-sm font-medium text-foreground", children: label }),
    children,
    hint && /* @__PURE__ */ jsx("span", { className: "mt-1 block text-xs text-muted-foreground", children: hint })
  ] });
}
function TextInput(props) {
  return /* @__PURE__ */ jsx(
    "input",
    {
      ...props,
      className: `w-full rounded-xl border border-input bg-card px-4 py-2.5 text-sm shadow-sm outline-none ring-ring transition focus:border-primary focus:ring-2 ${props.className ?? ""}`
    }
  );
}
function TextArea(props) {
  return /* @__PURE__ */ jsx(
    "textarea",
    {
      ...props,
      className: `w-full rounded-xl border border-input bg-card px-4 py-2.5 text-sm shadow-sm outline-none ring-ring transition focus:border-primary focus:ring-2 ${props.className ?? ""}`
    }
  );
}
function Button({
  variant = "primary",
  className = "",
  ...rest
}) {
  const v = {
    primary: "bg-gradient-primary text-primary-foreground shadow-soft hover:shadow-glow",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    ghost: "bg-transparent text-foreground hover:bg-muted",
    danger: "bg-destructive text-destructive-foreground hover:opacity-90"
  };
  return /* @__PURE__ */ jsx(
    "button",
    {
      ...rest,
      className: `inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition active:scale-[0.98] disabled:opacity-50 ${v[variant]} ${className}`
    }
  );
}
export {
  Button as B,
  Field as F,
  TextInput as T,
  TextArea as a
};
