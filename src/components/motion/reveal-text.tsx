"use client";

import { motion, type Variants } from "motion/react";
import { Fragment } from "react";

import { duration, ease, inViewport, stagger } from "@/lib/motion";

type RevealTextProps = {
  text: string;
  className?: string;
  /** Ritardo iniziale in secondi. */
  delay?: number;
  trigger?: "inView" | "mount";
};

/**
 * Titoli che emergono parola per parola da una maschera.
 * Da usare dentro un Heading. Gli screen reader leggono il testo intero una sola volta.
 * Con movimento ridotto le parole compaiono subito nella posizione finale.
 */
export function RevealText({ text, className, delay = 0, trigger = "inView" }: RevealTextProps) {
  const words = text.split(" ");

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger.tight, delayChildren: delay } },
  };

  const word: Variants = {
    hidden: { y: "110%" },
    visible: { y: "0%", transition: { duration: duration.slower, ease: ease.outExpo } },
  };

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        variants={container}
        initial="hidden"
        {...(trigger === "mount"
          ? { animate: "visible" }
          : { whileInView: "visible", viewport: inViewport })}
      >
        {words.map((value, index) => (
          <Fragment key={`${value}-${index}`}>
            <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top">
              <motion.span className="inline-block" variants={word}>
                {value}
              </motion.span>
            </span>
            {index < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </motion.span>
    </span>
  );
}
