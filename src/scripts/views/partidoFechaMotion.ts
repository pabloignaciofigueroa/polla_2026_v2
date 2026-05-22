/**
 * Partido fecha motion — pieza cinemática:
 *  - Entrada VS con team A izq, team B der, VS con bounce.
 *  - Flip 3D corto en las banderas durante la entrada.
 *  - VS late en bucle suave (no agresivo).
 *  - Players clave entran después del VS.
 *  - Parallax muy sutil del estadio footer al hacer scroll.
 *  - Stadium overlay con gradient animado lentísimo.
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion } from "@scripts/commonMotion";

let activeTriggers: ScrollTrigger[] = [];

export function initPartidoFechaMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-partido-fecha");
  if (!root) return;

  // Mata ScrollTriggers de un mount anterior antes de re-crear.
  activeTriggers.forEach((t) => t.kill());
  activeTriggers = [];

  const eyebrow = root.querySelector<HTMLElement>(".view-partido-fecha__eyebrow");
  if (eyebrow) {
    gsap.fromTo(eyebrow, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
  }
  gsap.fromTo(
    root.querySelector<HTMLElement>(".view-partido-fecha__title"),
    { opacity: 0, scale: 0.85 },
    { opacity: 1, scale: 1, duration: 0.7, ease: "back.out(2)", delay: 0.08 },
  );

  const teams = root.querySelectorAll<HTMLElement>(".vs-card__team");
  if (teams.length === 2) {
    gsap.fromTo(
      teams[0]!,
      { opacity: 0, x: -80, filter: "blur(6px)" },
      { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.6, ease: "power3.out", delay: 0.2 },
    );
    gsap.fromTo(
      teams[1]!,
      { opacity: 0, x: 80, filter: "blur(6px)" },
      { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.6, ease: "power3.out", delay: 0.2 },
    );
  }

  // Banderas con flip 3D corto durante la entrada.
  const flags = root.querySelectorAll<HTMLElement>(".vs-card__flag, .vs-card__team img");
  if (flags.length && !reducedMotion()) {
    gsap.fromTo(
      flags,
      { rotateY: 180, opacity: 0 },
      { rotateY: 0, opacity: 1, duration: 0.8, stagger: 0.12, ease: "power3.out", delay: 0.35 },
    );
  }

  // VS aparece y luego late en bucle suave.
  const vs = root.querySelector<HTMLElement>(".vs-card__vs");
  if (vs) {
    gsap.fromTo(
      vs,
      { opacity: 0, scale: 0.3, rotate: -25 },
      { opacity: 1, scale: 1, rotate: 0, duration: 0.55, ease: "back.out(2.5)", delay: 0.45 },
    );
    if (!reducedMotion()) {
      gsap.to(vs, {
        scale: 1.08,
        duration: 1.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 1.2,
      });
    }
  }

  const players = root.querySelectorAll<HTMLElement>(".vs-card__player");
  if (players.length) {
    gsap.fromTo(
      players,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power2.out", delay: 0.75 },
    );
  }

  const strip = root.querySelector<HTMLElement>(".match-strip");
  if (strip) {
    gsap.fromTo(strip, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", delay: 0.6 });
  }

  // Countdown integrado: entrada con fade + stagger.
  const countdownCells = root.querySelectorAll<HTMLElement>(".countdown--integrated .countdown__cell");
  if (countdownCells.length && !reducedMotion()) {
    gsap.fromTo(
      countdownCells,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power2.out", delay: 0.95 },
    );
  }

  // Franja "Lectura del partido"
  const narrative = root.querySelector<HTMLElement>(".match-narrative");
  if (narrative) {
    gsap.fromTo(narrative, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", delay: 1.0 });
  }

  // Sede del partido: fade-in + parallax muy suave del background-position.
  const stadium = root.querySelector<HTMLElement>(".stadium-footer");
  if (stadium) {
    gsap.fromTo(stadium, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out", delay: 1.1 });

    if (!reducedMotion()) {
      const tween = gsap.fromTo(
        stadium,
        { backgroundPositionY: "50%" },
        {
          backgroundPositionY: "58%",
          ease: "none",
          scrollTrigger: {
            trigger: stadium,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
      const st = tween.scrollTrigger;
      if (st) activeTriggers.push(st);
    }
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initPartidoFechaMotion());
}
