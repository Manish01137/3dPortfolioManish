"use client";
import Link from "next/link";
import { Magnetic } from "./Magnetic";
import { cn } from "@/lib/utils";

type Props = {
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  children: React.ReactNode;
  variant?: "outline" | "solid";
  magnetic?: boolean;
  external?: boolean;
  download?: boolean;
  className?: string;
  "aria-label"?: string;
};

/** The home page's pill: glass, or white when it is the main action. */
export function Button({ href, onClick, type = "button", disabled, children, variant = "outline", magnetic = true, external, download, className, ...rest }: Props) {
  const cls = cn("nt-pill disabled:opacity-60", variant === "solid" && "nt-solid", className);
  const inner = children;
  const el = href ? (
    external || download || href.startsWith("mailto:") || href.startsWith("tel:") ? (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} download={download} {...rest}>
        {inner}
      </a>
    ) : (
      <Link href={href} className={cls} {...rest}>
        {inner}
      </Link>
    )
  ) : (
    <button type={type} onClick={onClick} disabled={disabled} className={cls} {...rest}>
      {inner}
    </button>
  );
  return magnetic ? <Magnetic strength={0.25}>{el}</Magnetic> : el;
}
