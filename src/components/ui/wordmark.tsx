import { site } from "@/content/site";
import { cn } from "@/lib/cn";

const sizes = {
  sm: "text-[1.125rem]",
  md: "text-[1.5rem]",
  lg: "text-[3rem]",
  xl: "text-[clamp(3rem,1.25rem+6.5vw,8rem)]",
} as const;

type WordmarkProps = {
  /** full: "QALVIO■Labs" · compact: "QALVIO■" */
  variant?: "full" | "compact";
  size?: keyof typeof sizes;
  className?: string;
};

/**
 * Wordmark tipografico provvisorio (in attesa del logo SVG definitivo).
 * QALVIO in Space Grotesk semibold, quadrato d'accento sulla linea di base, Labs in regular.
 * Nessun simbolo ® o ™. Su sfondo chiaro il quadrato diventa Graphite (token accent).
 */
export function Wordmark({ variant = "full", size = "md", className }: WordmarkProps) {
  return (
    <span
      role="img"
      aria-label={site.name}
      className={cn(
        "inline-flex items-baseline font-display leading-none whitespace-nowrap text-ink select-none",
        sizes[size],
        className,
      )}
    >
      <span aria-hidden="true" className="shrink-0 font-semibold tracking-[-0.03em]">
        QALVIO
      </span>
      <span
        aria-hidden="true"
        className="ml-[0.1em] inline-block size-[0.2em] shrink-0 bg-accent"
      />
      {variant === "full" ? (
        <span
          aria-hidden="true"
          className="ml-[0.16em] shrink-0 font-normal tracking-[-0.02em] text-ink-muted"
        >
          Labs
        </span>
      ) : null}
    </span>
  );
}
