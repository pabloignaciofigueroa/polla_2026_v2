/**
 * Predicciones motion — entrada del wizard + feedback al editar marcadores
 * + entrada en stagger de las filas de partido cuando cambia el grupo.
 *
 * No toca lógica del wizard: solo observa el DOM y agrega motion encima.
 */

import { gsap } from "gsap";
import { reducedMotion } from "@scripts/commonMotion";

let cleanups: Array<() => void> = [];

function cleanup() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

function animateMatchRows(container: HTMLElement, stagger = 0.04): void {
  if (reducedMotion()) return;
  const rows = container.querySelectorAll<HTMLElement>(".match-row, .match-selector__item");
  if (!rows.length) return;
  gsap.fromTo(
    rows,
    { opacity: 0, y: 14, filter: "blur(6px)" },
    {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      duration: 0.42,
      stagger,
      ease: "power3.out",
      overwrite: "auto",
    },
  );
}

function pulseScore(input: HTMLInputElement): void {
  if (reducedMotion()) return;
  const row = input.closest<HTMLElement>(".match-row");
  if (row) {
    gsap.fromTo(
      row,
      { boxShadow: "0 0 0 0 rgba(255, 209, 102, 0.0)" },
      {
        boxShadow: "0 0 0 6px rgba(255, 209, 102, 0.18)",
        duration: 0.22,
        ease: "power2.out",
        yoyo: true,
        repeat: 1,
        overwrite: "auto",
      },
    );
  }
  gsap.fromTo(
    input,
    { scale: 1.18 },
    { scale: 1, duration: 0.32, ease: "back.out(2.4)", overwrite: "auto" },
  );
}

function attachScoreFeedback(root: HTMLElement): void {
  const onInput = (e: Event) => {
    const t = e.target as HTMLElement | null;
    if (!t) return;
    if (t.matches(".match-row__score, .prediction-panel__inputs input")) {
      pulseScore(t as HTMLInputElement);
    }
  };
  root.addEventListener("input", onInput);
  cleanups.push(() => root.removeEventListener("input", onInput));
}

function attachGroupChangeObserver(root: HTMLElement): void {
  // Cuando React re-renderiza el contenedor de partidos al cambiar de grupo,
  // los hijos cambian. Detectamos esos cambios y animamos la nueva tanda.
  const candidates = root.querySelectorAll<HTMLElement>(
    ".cabin__matches, .match-selector, .wizard__matches, .prediction-grid, .wizard__cockpit-body",
  );
  if (!candidates.length) {
    // Fallback: observar todo el wizard/cabin una sola vez.
    const wizard = root.querySelector<HTMLElement>(".view-predicciones__cabin, .wizard");
    if (wizard) observe(wizard);
    return;
  }
  candidates.forEach(observe);

  function observe(container: HTMLElement) {
    let lastAnim = 0;
    const obs = new MutationObserver(() => {
      const now = performance.now();
      if (now - lastAnim < 200) return;
      lastAnim = now;
      requestAnimationFrame(() => animateMatchRows(container));
    });
    obs.observe(container, { childList: true, subtree: true });
    cleanups.push(() => obs.disconnect());
  }
}

function runEntry(root: HTMLElement): void {
  const title = root.querySelector<HTMLElement>(".view-predicciones__title");
  const subtitle = root.querySelector<HTMLElement>(".view-predicciones__subtitle");
  const topbar = root.querySelector<HTMLElement>(".cabin__topbar");
  const qualified = root.querySelector<HTMLElement>(".cabin__qualified");
  const footer = root.querySelector<HTMLElement>(".cabin__footer");

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (title) {
    tl.fromTo(
      title,
      { opacity: 0, y: -20, scale: 0.9 },
      { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.6)" },
    );
  }

  if (subtitle) {
    tl.fromTo(subtitle, { opacity: 0 }, { opacity: 1, duration: 0.5 }, "<0.1");
  }

  if (topbar && !reducedMotion()) {
    tl.fromTo(topbar, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.5 }, "<0.1");
  }

  if (qualified && !reducedMotion()) {
    tl.fromTo(qualified, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.55 }, "<0.05");
  }

  if (footer && !reducedMotion()) {
    tl.fromTo(footer, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, "<");
  }

  // Tras montar el wizard React, animar la primera tanda de filas.
  const tryRows = (attempt = 0) => {
    const container = root.querySelector<HTMLElement>(
      ".cabin__matches, .match-selector, .wizard__matches, .wizard",
    );
    if (container?.querySelector(".match-row, .match-selector__item")) {
      animateMatchRows(container, 0.05);
      return;
    }
    if (attempt < 30) requestAnimationFrame(() => tryRows(attempt + 1));
  };
  tryRows();
}

export function initPrediccionesMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-predicciones");
  if (!root) return;
  const pendingIsland = root.querySelector<HTMLElement>("astro-island[ssr]");
  if (pendingIsland) {
    pendingIsland.addEventListener("astro:hydrate", () => initPrediccionesMotion(), { once: true });
    return;
  }
  cleanup();

  runEntry(root);
  attachScoreFeedback(root);
  attachGroupChangeObserver(root);
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initPrediccionesMotion());
}
