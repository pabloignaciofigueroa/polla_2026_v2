/**
 * Utilidad de tilt 3D + parallax + halo radial para cards.
 *
 * Uso: `attachTilt(cardEl)` devuelve un dispose() para limpiar listeners.
 * - Calcula rotateX/rotateY desde la posición del cursor relativa al rect.
 * - Mueve la imagen interna `--frame-img-translate` en dirección opuesta (parallax leve).
 * - Actualiza CSS vars `--mouse-x` / `--mouse-y` para que el `.team-card__inner`
 *   pinte un radial-gradient que sigue al cursor (halo).
 * - Desactiva todo en pointer:coarse y prefers-reduced-motion.
 */

import { gsap } from "gsap";

const MAX_TILT_DEG = 6;
const MAX_PARALLAX_PX = 7;

export interface TiltHandle {
  dispose(): void;
}

function isCoarsePointer(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(hover: none), (pointer: coarse)").matches
  );
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function attachTilt(card: HTMLElement): TiltHandle {
  if (isCoarsePointer() || prefersReducedMotion()) {
    return { dispose: () => undefined };
  }

  const innerEl = card.querySelector<HTMLElement>(".team-card__inner");
  const img = card.querySelector<HTMLElement>(".team-frame__img");
  if (!innerEl) return { dispose: () => undefined };
  const inner: HTMLElement = innerEl;

  const quickRotX = gsap.quickTo(inner, "rotateX", { duration: 0.55, ease: "power3.out" });
  const quickRotY = gsap.quickTo(inner, "rotateY", { duration: 0.55, ease: "power3.out" });
  const quickImgX = img ? gsap.quickTo(img, "x", { duration: 0.65, ease: "power3.out" }) : null;
  const quickImgY = img ? gsap.quickTo(img, "y", { duration: 0.65, ease: "power3.out" }) : null;

  function onPointerMove(ev: PointerEvent) {
    const rect = card.getBoundingClientRect();
    const px = (ev.clientX - rect.left) / rect.width; // 0..1
    const py = (ev.clientY - rect.top) / rect.height; // 0..1
    const ny = (px - 0.5) * 2; // -1..1
    const nx = (py - 0.5) * 2; // -1..1

    quickRotX(-nx * MAX_TILT_DEG);
    quickRotY(ny * MAX_TILT_DEG);

    if (quickImgX && quickImgY) {
      quickImgX(-ny * MAX_PARALLAX_PX);
      quickImgY(nx * MAX_PARALLAX_PX);
    }

    inner.style.setProperty("--mouse-x", `${px * 100}%`);
    inner.style.setProperty("--mouse-y", `${py * 100}%`);
  }

  function onPointerLeave() {
    gsap.to(inner, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.75,
      ease: "power2.out",
    });
    if (img) {
      gsap.to(img, { x: 0, y: 0, duration: 0.75, ease: "power2.out" });
    }
    inner.style.setProperty("--mouse-x", "50%");
    inner.style.setProperty("--mouse-y", "50%");
  }

  card.addEventListener("pointermove", onPointerMove);
  card.addEventListener("pointerleave", onPointerLeave);

  return {
    dispose() {
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
    },
  };
}
