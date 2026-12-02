"use client";

import { motion, type Variants } from "motion/react";
import type { ReactNode } from "react";

import { distance, duration, ease, inViewport, stagger } from "@/lib/motion";

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: stagger.base } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: distance.md },
  visible: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.outExpo } },
};

const containers = { div: motion.div, ul: motion.ul, ol: motion.ol };
const items = { div: motion.div, li: motion.li, article: motion.article };

type StaggerProps = {
  as?: keyof typeof containers;
  children: ReactNode;
  className?: string;
  trigger?: "inView" | "mount";
};

/** Fa comparire in sequenza gli StaggerItem contenuti. */
export function Stagger({ as = "div", children, className, trigger = "inView" }: StaggerProps) {
  const Element = containers[as] as typeof motion.div;
  return (
    <Element
      className={className}
      variants={containerVariants}
      initial="hidden"
      {...(trigger === "mount"
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: inViewport })}
    >
      {children}
    </Element>
  );
}

type StaggerItemProps = {
  as?: keyof typeof items;
  children: ReactNode;
  className?: string;
};

export function StaggerItem({ as = "div", children, className }: StaggerItemProps) {
  const Element = items[as] as typeof motion.div;
  return (
    <Element className={className} variants={itemVariants}>
      {children}
    </Element>
  );
}
