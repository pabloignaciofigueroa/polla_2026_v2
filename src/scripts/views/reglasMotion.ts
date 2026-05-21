import { gsap } from "gsap";

export function initReglasMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-reglas");
  if (!root) return;

  // Título + eyebrow caen primero
  const eyebrow = root.querySelector<HTMLElement>(".view-reglas__eyebrow");
  const title = root.querySelector<HTMLElement>(".view-reglas__title");
  if (eyebrow) gsap.fromTo(eyebrow, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
  if (title) {
    gsap.fromTo(title, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", delay: 0.05 });
  }

  // F05 — Tablero arcade: stagger 120ms con easeOutBack
  const boardCards = root.querySelectorAll<HTMLElement>("[data-rules-card]");
  if (boardCards.length) {
    gsap.fromTo(
      boardCards,
      { opacity: 0, y: 40, scale: 0.92 },
      {
        opacity: 1,
        y: (i) => (i % 2 === 0 ? -6 : 6), // mantiene el offset visual
        scale: 1,
        duration: 0.55,
        stagger: 0.12,
        ease: "back.out(1.6)",
        delay: 0.25,
      },
    );
  }

  // Resto de tarjetas legacy
  const legacyCards = root.querySelectorAll<HTMLElement>(".rules-card:not(.rules-card--board)");
  if (legacyCards.length) {
    gsap.fromTo(
      legacyCards,
      { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", delay: 0.55 },
    );
  }

  // CTA inferior
  const ctaRow = root.querySelector<HTMLElement>(".view-reglas__cta-row");
  if (ctaRow) {
    gsap.fromTo(ctaRow, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", delay: 1.1 });
  }
}
