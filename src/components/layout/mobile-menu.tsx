"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type MouseEvent } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SmartLink } from "@/components/ui/smart-link";
import { TextLink } from "@/components/ui/text-link";
import { Wordmark } from "@/components/ui/wordmark";
import { contactCtaLabel, contactNav, primaryNav } from "@/content/navigation";
import { getPublicContactEmail, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { mailtoHref } from "@/lib/href";
import { duration, ease, stagger } from "@/lib/motion";
import { isActivePath } from "@/lib/navigation";

type MenuState = "closed" | "open" | "closing";

const desktopQuery = "(min-width: 48rem)";

function menuVariants(reduceMotion: boolean) {
  const time = (seconds: number) => (reduceMotion ? 0 : seconds);

  const panel: Variants = {
    closed: {
      clipPath: "inset(0% 0% 100% 0%)",
      transition: { duration: time(duration.base + 0.1), ease: ease.inOutQuart },
    },
    open: {
      clipPath: "inset(0% 0% 0% 0%)",
      transition: {
        duration: time(duration.slow),
        ease: ease.inOutQuart,
        delayChildren: time(0.25),
        staggerChildren: time(stagger.base * 0.75),
      },
    },
  };

  const item: Variants = {
    closed: { opacity: 0, y: reduceMotion ? 0 : 24, transition: { duration: time(duration.fast) } },
    open: { opacity: 1, y: 0, transition: { duration: time(duration.slow), ease: ease.outExpo } },
  };

  return { panel, item };
}

/**
 * Menu mobile a schermo intero, basato su <dialog> modale nativo:
 * il resto della pagina diventa inerte e il focus resta nel menu.
 * Si chiude con Esc, con il pulsante "Chiudi", con un clic sulle aree vuote o scegliendo una voce.
 * Alla chiusura il focus torna al pulsante "Menu". Con movimento ridotto non ci sono animazioni.
 */
export function MobileMenu({ pathname, className }: { pathname: string; className?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<MenuState>("closed");
  const reduceMotion = useReducedMotion() ?? false;
  const variants = useMemo(() => menuVariants(reduceMotion), [reduceMotion]);
  const email = getPublicContactEmail();

  const baseId = useId();
  const dialogId = `${baseId}-menu`;
  const triggerId = `${baseId}-apri`;
  const closeId = `${baseId}-chiudi`;

  const finishClose = useCallback(
    (restoreFocus: boolean) => {
      const dialog = dialogRef.current;
      if (dialog?.open) dialog.close();
      document.documentElement.style.removeProperty("overflow");
      setState("closed");
      if (restoreFocus) document.getElementById(triggerId)?.focus();
    },
    [triggerId],
  );

  const requestClose = useCallback(() => {
    if (reduceMotion) finishClose(true);
    else setState("closing");
  }, [reduceMotion, finishClose]);

  function openMenu() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    setState("open");
    document.getElementById(closeId)?.focus();
  }

  // Se lo schermo diventa desktop con il menu aperto, il menu si chiude.
  useEffect(() => {
    const query = window.matchMedia(desktopQuery);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches && dialogRef.current?.open) finishClose(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [finishClose]);

  // Sblocca lo scroll se il componente viene smontato a menu aperto.
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty("overflow");
    },
    [],
  );

  /** Clic "esterno": sul fondo del menu, fuori da link e pulsanti. */
  function onDialogClick(event: MouseEvent<HTMLDialogElement>) {
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target === event.currentTarget || target.dataset.menuBackdrop !== undefined)
    ) {
      requestClose();
    }
  }

  return (
    <>
      <Button
        id={triggerId}
        variant="ghost"
        icon="menu"
        aria-haspopup="dialog"
        aria-expanded={state === "open"}
        aria-controls={dialogId}
        onClick={openMenu}
        className={cn("-mr-3 px-3", className)}
      >
        Menu
      </Button>

      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-label="Menu di navigazione"
        onCancel={(event) => {
          event.preventDefault();
          requestClose();
        }}
        onClick={onDialogClick}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-transparent p-0 text-ink backdrop:bg-transparent"
      >
        <motion.div
          data-menu-backdrop
          variants={variants.panel}
          initial="closed"
          animate={state === "open" ? "open" : "closed"}
          onAnimationComplete={(definition) => {
            if (definition === "closed" && state === "closing") finishClose(true);
          }}
          className="flex min-h-full flex-col bg-canvas"
        >
          <Container className="flex h-16 shrink-0 items-center justify-between gap-6 border-b border-line">
            <SmartLink
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              onClick={() => finishClose(false)}
              className="-m-2 rounded-xs p-2"
            >
              <Wordmark size="sm" />
            </SmartLink>
            <Button
              id={closeId}
              variant="ghost"
              icon="close"
              onClick={requestClose}
              className="-mr-3 px-3"
            >
              Chiudi
            </Button>
          </Container>

          <Container
            as="nav"
            aria-label="Principale"
            data-menu-backdrop
            className="flex-1 pt-10 pb-12"
          >
            <ul data-menu-backdrop className="border-b border-line">
              {primaryNav.map((item, index) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <motion.li
                    key={item.href}
                    variants={variants.item}
                    className="border-t border-line"
                  >
                    <SmartLink
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => finishClose(false)}
                      className="flex items-baseline gap-5 py-5"
                    >
                      <span
                        className={cn(
                          "w-6 shrink-0 font-display text-small tabular-nums",
                          active ? "text-accent" : "text-ink-muted",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-h2">{item.label}</span>
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="ml-auto size-2 shrink-0 self-center bg-accent"
                        />
                      ) : null}
                    </SmartLink>
                  </motion.li>
                );
              })}
            </ul>
          </Container>

          <Container data-menu-backdrop className="pb-10">
            <motion.div variants={variants.item} className="flex flex-col gap-8">
              <ButtonLink
                href={contactNav.href}
                size="lg"
                aria-current={isActivePath(pathname, contactNav.href) ? "page" : undefined}
                onClick={() => finishClose(false)}
                className="w-full justify-between"
              >
                {contactCtaLabel}
              </ButtonLink>
              <div className="flex flex-wrap items-center justify-between gap-4">
                {email ? (
                  <TextLink variant="standalone" href={mailtoHref(email)}>
                    {email}
                  </TextLink>
                ) : null}
                <p className="font-display text-small text-ink-muted">{site.payoff}</p>
              </div>
            </motion.div>
          </Container>
        </motion.div>
      </dialog>
    </>
  );
}
