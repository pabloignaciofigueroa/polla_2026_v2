/**
 * Character motion — coreografía de la pantalla de selección de personaje.
 *
 *  1. Entrada en cascada de las 14 tarjetas (stagger).
 *  2. Entrada del hero (panel grande de la izquierda).
 *  3. Confetti corto cuando aparece la clase `.is-confirmed` en el hero
 *     (lo dispara el toggle del store de Zustand a través del componente
 *     React — escuchamos vía MutationObserver para no acoplar a la lógica).
 *  4. Cross-fade al cambiar el personaje previsualizado.
 *  5. Fade-in de la franja inferior `.character-bottom`.
 *
 *  No toca la lógica de predicciones ni de selección. Sólo motion + feedback.
 */

import { gsap } from "gsap";
import { reducedMotion } from "@scripts/commonMotion";

let activeObservers: MutationObserver[] = [];

async function fireConfetti() {
  if (reducedMotion()) return;
  try {
    const mod = await import("canvas-confetti");
    const confetti = mod.default;
    const colors = ["#ffd166", "#ff7a1a", "#00e5ff", "#7c3aed", "#fff"];
    confetti({
      particleCount: 90,
      spread: 70,
      startVelocity: 38,
      origin: { x: 0.32, y: 0.55 },
      colors,
      ticks: 220,
      scalar: 0.9,
    });
    confetti({
      particleCount: 60,
      spread: 100,
      startVelocity: 30,
      origin: { x: 0.32, y: 0.45 },
      colors,
      ticks: 180,
      scalar: 0.7,
    });
  } catch {
    /* ignorar si confetti no está disponible */
  }
}

function runEntry(root: HTMLElement): void {
  const hero = root.querySelector<HTMLElement>(".fighter-hero");
  const cards = root.querySelectorAll<HTMLElement>(".fighter-card");
  const bottom = root.querySelector<HTMLElement>(".character-bottom");

  if (reducedMotion()) return;

  if (hero) {
    gsap.fromTo(
      hero,
      { opacity: 0, x: -28, filter: "blur(10px)" },
      { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.7, ease: "power3.out" },
    );
  }

  if (cards.length) {
    gsap.fromTo(
      cards,
      { opacity: 0, y: 22, scale: 0.92 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.55,
        stagger: { each: 0.04, from: "random" },
        ease: "back.out(1.6)",
        delay: 0.2,
      },
    );
  }

  if (bottom) {
    gsap.fromTo(
      bottom,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", delay: 0.5 },
    );
  }
}

function attachConfirmObserver(root: HTMLElement): void {
  const hero = root.querySelector<HTMLElement>(".fighter-hero");
  if (!hero) return;
  let wasConfirmed = hero.classList.contains("is-confirmed");
  const obs = new MutationObserver(() => {
    const isConfirmed = hero.classList.contains("is-confirmed");
    if (isConfirmed && !wasConfirmed) {
      void fireConfetti();
      const portrait = hero.querySelector<HTMLElement>(".fighter-portrait");
      if (portrait && !reducedMotion()) {
        gsap.fromTo(
          portrait,
          { scale: 1 },
          { scale: 1.06, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 },
        );
      }
    }
    wasConfirmed = isConfirmed;
  });
  obs.observe(hero, { attributes: true, attributeFilter: ["class"] });
  activeObservers.push(obs);
}

function attachPortraitCrossFade(root: HTMLElement): void {
  // El componente React remonta `.fighter-hero__content` con un key={selected.id}.
  // Detectamos cuando aparece un nuevo content y lo animamos en cross-fade.
  const hero = root.querySelector<HTMLElement>(".fighter-hero");
  if (!hero) return;
  const obs = new MutationObserver((mutations) => {
    if (reducedMotion()) return;
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.classList.contains("fighter-hero__content")) {
          gsap.fromTo(
            node,
            { opacity: 0, scale: 0.96, filter: "blur(8px)" },
            { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.42, ease: "power3.out" },
          );
        }
      }
    }
  });
  obs.observe(hero, { childList: true, subtree: true });
  activeObservers.push(obs);
}

export function initCharacterMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-character-select");
  if (!root) return;
  const pendingIsland = root.querySelector<HTMLElement>("astro-island[ssr]");
  if (pendingIsland) {
    pendingIsland.addEventListener("astro:hydrate", () => window.setTimeout(() => initCharacterMotion(), 120), { once: true });
    return;
  }

  // Limpia observers de un mount anterior (SPA-nav).
  activeObservers.forEach((o) => o.disconnect());
  activeObservers = [];

  // Permitir que el island React monte antes de animar.
  const tryRun = (attempt = 0) => {
    if (root.querySelector(".fighter-card")) {
      runEntry(root);
      attachConfirmObserver(root);
      attachPortraitCrossFade(root);
      return;
    }
    if (attempt < 30) {
      requestAnimationFrame(() => tryRun(attempt + 1));
    }
  };

  window.setTimeout(() => tryRun(), 120);
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initCharacterMotion());
}
