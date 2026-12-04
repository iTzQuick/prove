import { Children, cloneElement, isValidElement, type ReactNode } from "react";

import { stagger } from "@/lib/motion";

import { revealStyle, triggerAttributes, type RevealTrigger } from "./reveal-attributes";

type StaggerElement = "div" | "ul" | "ol";
type StaggerItemElement = "div" | "li" | "article";

type StaggerProps = {
  as?: StaggerElement;
  children: ReactNode;
  className?: string;
  trigger?: RevealTrigger;
};

/**
 * Fa comparire in sequenza (80ms di intervallo) gli StaggerItem figli diretti,
 * quando il contenitore entra nello schermo o subito (trigger "mount").
 */
export function Stagger({
  as: Tag = "div",
  children,
  className,
  trigger = "inView",
}: StaggerProps) {
  let position = 0;
  const sequenced = Children.map(children, (child) =>
    isValidElement<StaggerItemProps>(child) && child.type === StaggerItem
      ? cloneElement(child, { position: position++ })
      : child,
  );

  return (
    <Tag className={className} data-reveal="group" {...triggerAttributes(trigger)}>
      {sequenced}
    </Tag>
  );
}

type StaggerItemProps = {
  as?: StaggerItemElement;
  children: ReactNode;
  className?: string;
  /** Posizione nella sequenza: la assegna Stagger. */
  position?: number;
};

export function StaggerItem({
  as: Tag = "div",
  children,
  className,
  position = 0,
}: StaggerItemProps) {
  return (
    <Tag
      className={className}
      data-reveal-item=""
      style={revealStyle({ delay: position * stagger.base })}
    >
      {children}
    </Tag>
  );
}
