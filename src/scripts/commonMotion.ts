/**
 * Microanimaciones compartidas, helpers globales y registro de plugins GSAP.
 *
 * - Registra ScrollTrigger una sola vez.
 * - Expone `revealOnScroll` para que cada vista anime elementos al entrar al viewport.
 * - Maneja microinteracciones globales: .interactive (hover-lift) y .fx-press (press feedback).
 * - Reacciona a `astro:page-load` para refrescar ScrollTrigger tras transiciones SPA.
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let pluginRegistered = false;
let initialized = false;

function ensurePlugins(): void {
  if (pluginRegistered) return;
  pluginRegistered = true;
  gsap.registerPlugin(ScrollTrigger);
}

export function reducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface RevealOpts {
  y?: number;
  x?: number;
  duration?: number;
  stagger?: number;
  delay?: number;
  start?: string;
  once?: boolean;
  blur?: number;
  ease?: string;
  scale?: number;
}

export function revealOnScroll(
  selector: string | Element | Element[] | NodeListOf<Element>,
  opts: RevealOpts = {},
): void {
  ensurePlugins();
  const targets =
    typeof selector === "string" ? gsap.utils.toArray<HTMLElement>(selector) : (selector as HTMLElement[]);
  if (!targets || (Array.isArray(targets) && targets.length === 0)) return;

  if (reducedMotion()) {
    gsap.set(targets, { clearProps: "all", opacity: 1 });
    return;
  }

  const {
    y = 28,
    x = 0,
    duration = 0.72,
    stagger = 0,
    delay = 0,
    start = "top 85%",
    once = true,
    blur = 8,
    ease = "power3.out",
    scale = 1,
  } = opts;

  gsap.from(targets, {
    y,
    x,
    opacity: 0,
    scale,
    filter: blur > 0 ? `blur(${blur}px)` : "none",
    duration,
    delay,
    stagger,
    ease,
    scrollTrigger: {
      trigger: (Array.isArray(targets) ? targets[0] : targets) as Element,
      start,
      toggleActions: once ? "play none none none" : "play reverse play reverse",
      once,
    },
  });
}

function attachInteractiveHandlers(): void {
  document.addEventListener(
    "pointerenter",
    (e) => {
      const t = e.target as HTMLElement | null;
      if (!t || !t.classList?.contains("interactive")) return;
      if (reducedMotion()) return;
      gsap.to(t, { y: -3, duration: 0.2, ease: "power2.out" });
    },
    true,
  );

  document.addEventListener(
    "pointerleave",
    (e) => {
      const t = e.target as HTMLElement | null;
      if (!t || !t.classList?.contains("interactive")) return;
      gsap.to(t, { y: 0, duration: 0.25, ease: "power2.inOut" });
    },
    true,
  );
}

function attachPressHandlers(): void {
  document.addEventListener(
    "pointerdown",
    (e) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(".fx-press");
      if (!target) return;
      if (reducedMotion()) return;
      gsap.to(target, { scale: 0.96, duration: 0.08, ease: "power2.out" });
    },
    true,
  );
  document.addEventListener(
    "pointerup",
    (e) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(".fx-press");
      if (!target) return;
      gsap.to(target, { scale: 1, duration: 0.22, ease: "back.out(2)" });
    },
    true,
  );
  document.addEventListener(
    "pointerleave",
    (e) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(".fx-press");
      if (!target) return;
      gsap.to(target, { scale: 1, duration: 0.18, ease: "power2.out" });
    },
    true,
  );
}

export function initCommonMotion(): void {
  ensurePlugins();
  if (initialized) {
    ScrollTrigger.refresh();
    return;
  }
  initialized = true;
  attachInteractiveHandlers();
  attachPressHandlers();

  document.addEventListener("astro:page-load", () => {
    ScrollTrigger.refresh();
  });
}
