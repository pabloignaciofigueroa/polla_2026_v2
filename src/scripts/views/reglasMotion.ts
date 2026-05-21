import { gsap } from "gsap";
import { reducedMotion } from "@scripts/commonMotion";

export function initReglasMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-reglas");
  if (!root) return;

  const eyebrow = root.querySelector<HTMLElement>(".view-reglas__eyebrow");
  const title = root.querySelector<HTMLElement>(".view-reglas__title");
  if (eyebrow) gsap.fromTo(eyebrow, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
  if (title) {
    gsap.fromTo(title, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", delay: 0.05 });
  }

  // Tablero arcade: entrada con stagger sin tocar el transform final (el CSS controla el offset Y por nth-child via --card-offset).
  const boardCards = root.querySelectorAll<HTMLElement>("[data-rules-card]");
  if (boardCards.length && !reducedMotion()) {
    gsap.fromTo(
      boardCards,
      { opacity: 0, y: 40, scale: 0.88, rotateZ: -3 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        rotateZ: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "back.out(1.7)",
        delay: 0.2,
        clearProps: "transform,y,scale,rotateZ", // devuelve control al CSS (--card-offset).
      },
    );
  }

  const legacyCards = root.querySelectorAll<HTMLElement>(".rules-card:not(.rules-card--board)");
  if (legacyCards.length) {
    gsap.fromTo(
      legacyCards,
      { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", delay: 0.55 },
    );
  }

  const ctaRow = root.querySelector<HTMLElement>(".view-reglas__cta-row");
  if (ctaRow) {
    gsap.fromTo(ctaRow, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", delay: 1.1 });
  }
}

// Re-anima al regresar a /reglas tras navegación SPA con ClientRouter.
// after-swap solo dispara en SPA-nav (no en hard-load), evitando la doble entrada.
if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initReglasMotion());
}
