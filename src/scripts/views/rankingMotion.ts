/**
 * Ranking motion — podium con drama:
 *  - Top 3 entra en cascada inversa (3º → 2º → 1º) con timing creciente.
 *  - Al aterrizar el 1º, dispara confetti dorado corto.
 *  - Score breakdown y tabla de "otros" entran via reveal on-scroll.
 *  - Gate (si bloqueado) tiene candado pulsante.
 */

import { gsap } from "gsap";
import { reducedMotion, revealOnScroll } from "@scripts/commonMotion";

// Sin flag de modulo: cada navegacion SPA re-inicializa via astro:after-swap.
// El primer hard-load lo dispara el <script> inline de RankingView.astro.

async function celebrate(originX = 0.5) {
  if (reducedMotion()) return;
  try {
    const mod = await import("canvas-confetti");
    const confetti = mod.default;
    const colors = ["#ffd700", "#ffd166", "#ffe082", "#fff"];
    confetti({
      particleCount: 110,
      spread: 80,
      startVelocity: 42,
      origin: { x: originX, y: 0.5 },
      colors,
      ticks: 240,
      scalar: 1,
    });
    confetti({
      particleCount: 50,
      spread: 110,
      startVelocity: 28,
      origin: { x: originX, y: 0.45 },
      colors,
      ticks: 180,
      scalar: 0.7,
    });
  } catch {
    /* sin confetti, igual sigue */
  }
}

export function initRankingMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-ranking");
  if (!root) return;

  gsap.fromTo(
    root.querySelector<HTMLElement>(".view-ranking__title"),
    { opacity: 0, y: -10 },
    { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
  );

  // Si el ranking está gateado, animar el candado en bucle suave.
  const lock = root.querySelector<HTMLElement>(".ranking-gate__lock");
  if (lock) {
    gsap.fromTo(
      lock,
      { opacity: 0, scale: 0.5 },
      { opacity: 1, scale: 1, duration: 0.7, ease: "back.out(2)" },
    );
    if (!reducedMotion()) {
      gsap.to(lock, {
        scale: 1.08,
        rotate: -4,
        duration: 1.6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 0.8,
      });
    }
  }

  // Podium: el ranking puede renderizar async (RankingIsland client:load).
  const tryPodium = (attempt = 0) => {
    const steps = root.querySelectorAll<HTMLElement>(".podium__step");
    if (!steps.length) {
      if (attempt < 30) requestAnimationFrame(() => tryPodium(attempt + 1));
      return;
    }

    // Orden de entrada: 3º (último child o más bajo), 2º, 1º.
    // Por CSS class: podium__step--3 entra primero, --2 segundo, --1 último.
    const ordered = [
      root.querySelector<HTMLElement>(".podium__step--3"),
      root.querySelector<HTMLElement>(".podium__step--2"),
      root.querySelector<HTMLElement>(".podium__step--1"),
    ].filter(Boolean) as HTMLElement[];

    const targets = ordered.length === 3 ? ordered : Array.from(steps);

    if (reducedMotion()) {
      gsap.set(targets, { opacity: 1, y: 0, clearProps: "transform" });
      return;
    }

    const tl = gsap.timeline();
    targets.forEach((step, i) => {
      const isFirst = step.classList.contains("podium__step--1");
      tl.fromTo(
        step,
        { y: 180, opacity: 0, scale: 0.85 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: isFirst ? 0.95 : 0.7,
          ease: "back.out(1.7)",
          onComplete: isFirst
            ? () => {
                const rect = step.getBoundingClientRect();
                const x = (rect.left + rect.width / 2) / window.innerWidth;
                void celebrate(x);
              }
            : undefined,
        },
        i === 0 ? 0 : ">-0.2",
      );
    });
  };
  tryPodium();

  // Bloques secundarios entran via reveal on-scroll.
  revealOnScroll(root.querySelectorAll(".score-breakdown-card, .other-predictions-table"), {
    y: 22,
    stagger: 0.08,
    blur: 6,
  });
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initRankingMotion());
}
