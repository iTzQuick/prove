import { cn } from "@/lib/cn";

type DividerProps = {
  /** Etichetta opzionale allineata a sinistra del filetto. */
  label?: string;
  strong?: boolean;
  className?: string;
};

/** Filetto orizzontale da 1px. */
export function Divider({ label, strong = false, className }: DividerProps) {
  const line = strong ? "bg-line-strong" : "bg-line";

  if (!label) {
    return <hr className={cn("h-px border-0", line, className)} />;
  }

  return (
    <div role="separator" className={cn("flex items-center gap-4", className)}>
      <span className="shrink-0 text-label text-ink-muted uppercase">{label}</span>
      <span aria-hidden="true" className={cn("h-px flex-1", line)} />
    </div>
  );
}
