import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Variant = "primary" | "glass" | "quiet";
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full text-[1.0625rem] font-medium tracking-[-0.015em] whitespace-nowrap transition-[transform,background-color,opacity] duration-200 ease-apple active:scale-[0.97]";
const variants: Record<Variant, string> = {
  primary: "px-5 bg-fg text-bg hover:opacity-85",
  glass: "px-5 glass text-fg hover:brightness-110",
  quiet: "text-fg underline decoration-line underline-offset-4 hover:decoration-current px-1",
};

type Common = { variant?: Variant; children: ReactNode; className?: string };

export function ButtonLink({ variant = "primary", className = "", children, ...rest }: Common & ComponentPropsWithoutRef<"a">) {
  return <a className={`${base} ${variants[variant]} ${className}`} {...rest}>{children}</a>;
}
export function Button({ variant = "primary", className = "", children, ...rest }: Common & ComponentPropsWithoutRef<"button">) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest}>{children}</button>;
}
