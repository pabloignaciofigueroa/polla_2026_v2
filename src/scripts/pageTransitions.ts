/**
 * Sistema de transición entre páginas con GSAP sobre Astro ClientRouter.
 *
 * ClientRouter intercepta navegaciones SPA y dispara `astro:page-load`
 * tras montar la página nueva. Aprovechamos ese evento para reproducir
 * la timeline cinemática de entrada sin perder el feel arcade.
 *
 * El handler también corre en el primer load (Astro lo dispara una vez al
 * arrancar), así que sirve como replacement total de la interceptación
 * manual de clicks que había antes.
 */

import { gsap } from "gsap";

const ROOT_SELECTOR = "#page-transition";
const TRANSITION_ATTR = "data-page-transition";

function getRoot(): HTMLElement | null {
  return document.querySelector<HTMLElement>(ROOT_SELECTOR);
}

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function enterTimeline(root: HTMLElement): void {
  if (reducedMotion()) {
    gsap.set(root, { clearProps: "all", opacity: 1 });
    return;
  }
  const tl = gsap.timeline();
  tl.fromTo(
    root,
    { opacity: 0, y: 24, scale: 0.985, filter: "blur(14px)" },
    { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.72, ease: "power3.out" },
  );
  const activeLink = document.querySelector<HTMLElement>(".topbar__link--active");
  if (activeLink) {
    tl.fromTo(
      activeLink,
      { scale: 0.85, opacity: 0.6 },
      { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" },
      "<0.1",
    );
  }
}

let initialized = false;

function playEnter(): void {
  const root = getRoot();
  if (!root) return;
  root.setAttribute(TRANSITION_ATTR, "ready");
  enterTimeline(root);
}

export function initPageTransitions(): void {
  if (initialized) return;
  initialized = true;

  playEnter();
  document.addEventListener("astro:page-load", playEnter);
}
