import { cn } from "@/lib/cn";
import { isExternalHref, opensInNewTab } from "@/lib/href";

import { Icon, type IconName } from "./icon";
import { SmartLink, type SmartLinkProps } from "./smart-link";

type TextLinkProps = SmartLinkProps & {
  /**
   * inline: dentro un paragrafo, sempre sottolineato.
   * standalone: link isolato con freccia e sottolineatura animata.
   */
  variant?: "inline" | "standalone";
  /** Solo per standalone. Default: → interno, ↗ esterno. */
  icon?: IconName | null;
};

export function TextLink({
  variant = "inline",
  icon,
  href,
  className,
  children,
  ...props
}: TextLinkProps) {
  if (variant === "inline") {
    return (
      <SmartLink
        href={href}
        className={cn(
          "text-ink underline decoration-line-strong decoration-1 underline-offset-[0.25em]",
          "transition-[text-decoration-color] duration-200 hover:decoration-accent",
          className,
        )}
        {...props}
      >
        {children}
      </SmartLink>
    );
  }

  const external = isExternalHref(href) && opensInNewTab(href);
  const finalIcon = icon === undefined ? (external ? "arrow-up-right" : "arrow-right") : icon;

  return (
    <SmartLink
      href={href}
      className={cn("group/link inline-flex items-center gap-2 font-medium text-ink", className)}
      {...props}
    >
      <span className="link-underline group-hover/link:link-underline-active group-focus-visible/link:link-underline-active">
        {children}
      </span>
      {finalIcon ? (
        <Icon
          name={finalIcon}
          size={18}
          className={cn(
            "shrink-0 transition-transform duration-500 ease-out-expo",
            external
              ? "group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              : "group-hover/link:translate-x-1",
          )}
        />
      ) : null}
    </SmartLink>
  );
}
