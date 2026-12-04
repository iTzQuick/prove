import { Fragment } from "react";

import { stagger } from "@/lib/motion";

import { revealStyle, triggerAttributes, type RevealTrigger } from "./reveal-attributes";

type RevealTextProps = {
  text: string;
  className?: string;
  /** Ritardo iniziale in secondi. */
  delay?: number;
  trigger?: RevealTrigger;
};

/**
 * Titoli che emergono parola per parola da una maschera (1000ms, 40ms tra le parole).
 * Da usare dentro un Heading. Gli screen reader leggono il testo intero una sola volta.
 * Con movimento ridotto le parole compaiono subito nella posizione finale.
 */
export function RevealText({ text, className, delay = 0, trigger = "inView" }: RevealTextProps) {
  const words = text.split(" ");

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" data-reveal="words" {...triggerAttributes(trigger)}>
        {words.map((value, index) => (
          <Fragment key={`${value}-${index}`}>
            <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
              <span
                className="inline-block"
                data-reveal-word=""
                style={revealStyle({ delay: delay + index * stagger.tight })}
              >
                {value}
              </span>
            </span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
