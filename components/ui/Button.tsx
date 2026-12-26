import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type Variant = "signal" | "quiet";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-medium transition-colors duration-200";
const variants: Record<Variant, string> = {
  signal: "bg-signal text-signal-ink hover:bg-ink",
  quiet: "border border-rule text-ink hover:border-ink-dim hover:bg-panel",
};

export function ButtonLink({
  variant = "quiet",
  className = "",
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant }) {
  return <a className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Button({
  variant = "quiet",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
