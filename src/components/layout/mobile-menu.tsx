"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type TransitionEvent,
} from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SmartLink } from "@/components/ui/smart-link";
import { TextLink } from "@/components/ui/text-link";
import { Wordmark } from "@/components/ui/wordmark";
import { contactCtaLabel, contactNav, primaryNav } from "@/content/navigation";
import { getPublicContactEmail, site } from "@/content/site";
import { cn } from "@/lib/cn";
import { mailtoHref } from "@/lib/href";
import { stagger } from "@/lib/motion";
import { isActivePath } from "@/lib/navigation";

type MenuState = "closed" | "open" | "closing";

const desktopQuery = "(min-width: 48rem)";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** Tempo massimo della chiusura animata: oltre, il menu si chiude comunque. */
const CLOSE_FALLBACK_MS = 800;

/**
 * Animazioni in CSS (curve e durate del sistema di movimento):
 * il pannello si apre dall'alto con clip-path (700ms, in-out-quart) e si chiude in 500ms;
 * le voci compaiono in sequenza dopo 250ms (700ms, out-expo) e spariscono in 200ms.
 */
const panelClasses =
  "[clip-path:inset(0%_0%_100%_0%)] transition-[clip-path] duration-500 ease-in-out-quart data-[state=open]:[clip-path:inset(0%_0%_0%_0%)] data-[state=open]:duration-700";

const itemClasses =
  "translate-y-6 opacity-0 transition-[opacity,translate] duration-200 group-data-[state=open]/menu:translate-y-0 group-data-[state=open]/menu:opacity-100 group-data-[state=open]/menu:delay-(--item-delay) group-data-[state=open]/menu:duration-700 group-data-[state=open]/menu:ease-out-expo motion-reduce:translate-y-0";

function itemDelay(position: number) {
  return {
    "--item-delay": `${250 + Math.round(position * stagger.base * 0.75 * 1000)}ms`,
  } as CSSProperties;
}

/**
 * Menu mobile a schermo intero, basato su <dialog> modale nativo:
 * il resto della pagina diventa inerte e il focus resta nel menu.
 * Si chiude con Esc, con il pulsante "Chiudi", con un clic sulle aree vuote o scegliendo una voce.
 * Alla chiusura il focus torna al pulsante "Menu". Con movimento ridotto non ci sono animazioni.
 */
export function MobileMenu({ pathname, className }: { pathname: string; className?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const [state, setState] = useState<MenuState>("closed");
  const email = getPublicContactEmail();

  const baseId = useId();
  const dialogId = `${baseId}-menu`;
  const triggerId = `${baseId}-apri`;
  const closeId = `${baseId}-chiudi`;

  const finishClose = useCallback(
    (restoreFocus: boolean) => {
      window.clearTimeout(closeTimer.current);
      const dialog = dialogRef.current;
      if (dialog?.open) dialog.close();
      document.documentElement.style.removeProperty("overflow");
      setState("closed");
      if (restoreFocus) document.getElementById(triggerId)?.focus();
    },
    [triggerId],
  );

  const requestClose = useCallback(() => {
    if (window.matchMedia(reducedMotionQuery).matches) {
      finishClose(true);
      return;
    }
    setState("closing");
    // Se la transizione non termina (scheda in background, stili non caricati) si chiude comunque.
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => finishClose(true), CLOSE_FALLBACK_MS);
  }, [finishClose]);

  function openMenu() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // Calcola lo stato chiuso prima di aprire, così la transizione parte da lì.
    void panelRef.current?.getBoundingClientRect();
    document.documentElement.style.overflow = "hidden";
    setState("open");
    document.getElementById(closeId)?.focus();
  }

  function onPanelTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "clip-path") return;
    if (state === "closing") finishClose(true);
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
      window.clearTimeout(closeTimer.current);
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
        <div
          ref={panelRef}
          data-menu-backdrop
          data-state={state === "open" ? "open" : "closed"}
          onTransitionEnd={onPanelTransitionEnd}
          className={cn("group/menu flex min-h-full flex-col bg-canvas", panelClasses)}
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
                  <li
                    key={item.href}
                    style={itemDelay(index)}
                    className={cn("border-t border-line", itemClasses)}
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
                  </li>
                );
              })}
            </ul>
          </Container>

          <Container data-menu-backdrop className="pb-10">
            <div
              style={itemDelay(primaryNav.length)}
              className={cn("flex flex-col gap-8", itemClasses)}
            >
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
            </div>
          </Container>
        </div>
      </dialog>
    </>
  );
}
