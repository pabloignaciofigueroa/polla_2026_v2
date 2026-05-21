import { gsap } from "gsap";

export function initPartidoFechaMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-partido-fecha");
  if (!root) return;

  // Eyebrow + título caen primero
  const eyebrow = root.querySelector<HTMLElement>(".view-partido-fecha__eyebrow");
  if (eyebrow) {
    gsap.fromTo(eyebrow, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
  }
  gsap.fromTo(
    root.querySelector<HTMLElement>(".view-partido-fecha__title"),
    { opacity: 0, scale: 0.85 },
    { opacity: 1, scale: 1, duration: 0.7, ease: "back.out(2)", delay: 0.08 },
  );

  // F06 — Team A entra desde izquierda, Team B desde derecha (orquestación)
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

  // VS pulsa al centro con flash
  const vs = root.querySelector<HTMLElement>(".vs-card__vs");
  if (vs) {
    gsap.fromTo(
      vs,
      { opacity: 0, scale: 0.3, rotate: -25 },
      { opacity: 1, scale: 1, rotate: 0, duration: 0.55, ease: "back.out(2.5)", delay: 0.45 },
    );
  }

  // F06 — Jugadores clave entran escalonados después del VS
  const players = root.querySelectorAll<HTMLElement>(".vs-card__player");
  if (players.length) {
    gsap.fromTo(
      players,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power2.out", delay: 0.75 },
    );
  }

  // Strip de info y narrativa entran al final
  const strip = root.querySelector<HTMLElement>(".match-strip");
  if (strip) {
    gsap.fromTo(strip, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", delay: 0.6 });
  }
  const grid = root.querySelectorAll<HTMLElement>(".match-day-grid > *");
  if (grid.length) {
    gsap.fromTo(grid, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", delay: 1.0 });
  }

  // Footer estadio: aparece con scan dorado lento
  const stadium = root.querySelector<HTMLElement>(".stadium-footer");
  if (stadium) {
    gsap.fromTo(stadium, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out", delay: 1.2 });
  }
}
