import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/cn";
import { isExternalHref, opensInNewTab } from "@/lib/href";

import { Icon, type IconName } from "./icon";
import { SmartLink, type SmartLinkProps } from "./smart-link";

const variants = {
  /** Azione principale: una per schermata. Lime su scuro, Graphite su chiaro. */
  primary: "bg-action text-on-action hover:bg-action-hover",
  /** Azione secondaria: contorno a contrasto ≥ 3:1. */
  secondary: "border border-line-strong text-ink hover:border-ink",
  /** Azione discreta, senza contorno. */
  ghost: "text-ink hover:bg-surface",
} as const;

const sizes = {
  /** 44px: area minima di tocco. */
  md: "h-11 px-5 text-small",
  lg: "h-14 px-7 text-body",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

type StyleProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icona finale. Le frecce si animano al passaggio del mouse. */
  icon?: IconName | null;
  className?: string;
  children: ReactNode;
};

type StyleOptions = Pick<StyleProps, "variant" | "size" | "className">;

function buttonClasses({ variant = "primary", size = "md", className }: StyleOptions) {
  return cn(
    "group/button inline-flex shrink-0 items-center justify-center gap-3 rounded-xs font-sans font-medium whitespace-nowrap select-none",
    "transition-[background-color,border-color,color] duration-200 ease-out-expo",
    "disabled:pointer-events-none disabled:border-transparent disabled:bg-surface disabled:text-ink-muted",
    variants[variant],
    sizes[size],
    className,
  );
}

/** Freccia doppia: la prima esce, la seconda entra. Altre icone restano ferme. */
function ButtonIcon({ name }: { name: IconName }) {
  const motionClasses = "absolute inset-0 transition-transform duration-500 ease-out-expo";

  if (name === "arrow-right" || name === "arrow-up-right") {
    const diagonal = name === "arrow-up-right";
    return (
      <span aria-hidden="true" className="relative inline-flex size-[1.125rem] overflow-hidden">
        <Icon
          name={name}
          size={18}
          className={cn(
            motionClasses,
            "group-hover/button:translate-x-full group-focus-visible/button:translate-x-full",
            diagonal &&
              "group-hover/button:-translate-y-full group-focus-visible/button:-translate-y-full",
          )}
        />
        <Icon
          name={name}
          size={18}
          className={cn(
            motionClasses,
            "-translate-x-full group-hover/button:translate-x-0 group-focus-visible/button:translate-x-0",
            diagonal &&
              "translate-y-full group-hover/button:translate-y-0 group-focus-visible/button:translate-y-0",
          )}
        />
      </span>
    );
  }

  return <Icon name={name} size={18} />;
}

type ButtonProps = StyleProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof StyleProps>;

/** Pulsante per azioni nella pagina (apre, invia, riproduce). Per navigare usare ButtonLink. */
export function Button({
  variant,
  size,
  icon = null,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...props}>
      <span>{children}</span>
      {icon ? <ButtonIcon name={icon} /> : null}
    </button>
  );
}

type ButtonLinkProps = StyleProps & Omit<SmartLinkProps, keyof StyleProps>;

/**
 * Link con l'aspetto di un pulsante (call to action).
 * Freccia → per le pagine interne, freccia ↗ per i siti esterni.
 */
export function ButtonLink({
  variant,
  size,
  icon,
  className,
  children,
  href,
  ...props
}: ButtonLinkProps) {
  const defaultIcon: IconName =
    isExternalHref(href) && opensInNewTab(href) ? "arrow-up-right" : "arrow-right";
  const finalIcon = icon === undefined ? defaultIcon : icon;

  return (
    <SmartLink href={href} className={buttonClasses({ variant, size, className })} {...props}>
      <span>{children}</span>
      {finalIcon ? <ButtonIcon name={finalIcon} /> : null}
    </SmartLink>
  );
}
