/**
 * Admin motion — dashboard ágil.
 *  - Sidebar entra desde la izquierda.
 *  - Preview entra desde la derecha.
 *  - Tools y bandeja entran en stagger desde abajo.
 *  - Items del nav del sidebar tienen hover-lift sutil.
 *  - Cards de reset-requests entran en cascada.
 */

import { gsap } from "gsap";
import { reducedMotion, revealOnScroll } from "@scripts/commonMotion";

let cleanups: Array<() => void> = [];

function cleanup() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

export function initAdminMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-admin");
  if (!root) return;
  cleanup();

  const title = root.querySelector<HTMLElement>(".view-admin__title");
  if (title) {
    gsap.fromTo(title, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" });
  }

  const sidebar = root.querySelector<HTMLElement>(".admin-dashboard__sidebar");
  const preview = root.querySelector<HTMLElement>(".admin-dashboard__preview");
  const main = root.querySelector<HTMLElement>(".admin-dashboard__main");

  if (sidebar && !reducedMotion()) {
    gsap.fromTo(
      sidebar,
      { opacity: 0, x: -40, filter: "blur(8px)" },
      { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.65, ease: "power3.out", delay: 0.1 },
    );
  }

  if (preview && !reducedMotion()) {
    gsap.fromTo(
      preview,
      { opacity: 0, x: 40, filter: "blur(8px)" },
      { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.65, ease: "power3.out", delay: 0.15 },
    );
  }

  if (main && !reducedMotion()) {
    gsap.fromTo(
      main,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", delay: 0.2 },
    );
  }

  // Items del nav del sidebar — entrada en stagger
  const navItems = root.querySelectorAll<HTMLElement>(".admin-dashboard__sidebar a");
  if (navItems.length) {
    gsap.fromTo(
      navItems,
      { opacity: 0, x: -12 },
      { opacity: 1, x: 0, duration: 0.35, stagger: 0.05, ease: "power2.out", delay: 0.3 },
    );
  }

  // Tools + admin-panels via reveal scroll para que entren cuando llegan al viewport.
  revealOnScroll(root.querySelectorAll(".admin-tools, .admin-panel, .reset-panel"), {
    y: 22,
    stagger: 0.07,
    blur: 6,
  });

  // Cards de bandeja (reset-requests) — observamos para animar las que aparezcan async.
  const resetPanel = root.querySelector<HTMLElement>(".reset-panel, .admin-panel");
  if (resetPanel) {
    const obs = new MutationObserver((mutations) => {
      if (reducedMotion()) return;
      const added: HTMLElement[] = [];
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node instanceof HTMLElement && node.classList?.contains("admin-row")) {
            added.push(node);
          }
        }
      }
      if (added.length) {
        gsap.fromTo(
          added,
          { opacity: 0, y: 14, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.06, ease: "back.out(1.4)" },
        );
      }
    });
    obs.observe(resetPanel, { childList: true, subtree: true });
    cleanups.push(() => obs.disconnect());
  }

  // Hover-lift sutil para los links del nav (sin tocar CSS para no chocar con :hover existente).
  if (!reducedMotion()) {
    navItems.forEach((a) => {
      const onEnter = () => gsap.to(a, { x: 4, duration: 0.2, ease: "power2.out" });
      const onLeave = () => gsap.to(a, { x: 0, duration: 0.25, ease: "power2.out" });
      a.addEventListener("pointerenter", onEnter);
      a.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        a.removeEventListener("pointerenter", onEnter);
        a.removeEventListener("pointerleave", onLeave);
      });
    });
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initAdminMotion());
}
