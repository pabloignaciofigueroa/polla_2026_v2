/**
 * Admin motion: cabina de control con entrada compacta y feedback rápido.
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion, revealOnScroll } from "@scripts/commonMotion";

let cleanups: Array<() => void> = [];

function cleanup() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

function animateLogin(root: HTMLElement): boolean {
  const gate = root.querySelector<HTMLElement>(".admin-gate");
  if (!gate || gate.dataset.motionReady === "true") return Boolean(gate);
  gate.dataset.motionReady = "true";

  if (!reducedMotion()) {
    gsap.fromTo(
      gate,
      { opacity: 0, y: 18, scale: 0.98, filter: "blur(8px)" },
      { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.5, ease: "power3.out" },
    );
  }

  return true;
}

function animateDashboard(root: HTMLElement): boolean {
  const control = root.querySelector<HTMLElement>(".admin-control");
  if (!control || control.dataset.motionReady === "true") return Boolean(control);
  control.dataset.motionReady = "true";

  if (reducedMotion()) {
    ScrollTrigger.refresh();
    return true;
  }

  const headerItems = control.querySelectorAll<HTMLElement>(
    ".admin-control__header, .admin-tech-strip, .admin-notice",
  );
  if (headerItems.length) {
    gsap.fromTo(
      headerItems,
      { opacity: 0, y: 12, filter: "blur(6px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.06, ease: "power3.out" },
    );
  }

  const kpis = control.querySelectorAll<HTMLElement>(".admin-kpi");
  if (kpis.length) {
    gsap.fromTo(
      kpis,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.38, stagger: 0.045, ease: "power2.out", delay: 0.12 },
    );
  }

  const sidebar = control.querySelector<HTMLElement>(".admin-sidebar");
  if (sidebar) {
    gsap.fromTo(
      sidebar,
      { opacity: 0, x: -24, filter: "blur(8px)" },
      { opacity: 1, x: 0, filter: "blur(0px)", duration: 0.48, ease: "power3.out", delay: 0.18 },
    );
  }

  const sideLinks = control.querySelectorAll<HTMLElement>(".admin-sidebar a, .admin-danger-zone button");
  if (sideLinks.length) {
    gsap.fromTo(
      sideLinks,
      { opacity: 0, x: -10 },
      { opacity: 1, x: 0, duration: 0.28, stagger: 0.035, ease: "power2.out", delay: 0.25 },
    );
  }

  revealOnScroll(control.querySelectorAll(".admin-card"), {
    y: 18,
    stagger: 0.045,
    blur: 5,
    duration: 0.45,
  });

  revealOnScroll(control.querySelectorAll(".admin-quick-tools"), {
    y: 14,
    blur: 4,
    duration: 0.42,
  });

  const observer = new MutationObserver((mutations) => {
    const modal = root.querySelector<HTMLElement>(".admin-modal__panel:not([data-motion-ready])");
    if (!modal || reducedMotion()) return;
    modal.dataset.motionReady = "true";
    gsap.fromTo(
      modal,
      { opacity: 0, y: 14, scale: 0.96, filter: "blur(6px)" },
      { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.22, ease: "power2.out" },
    );

    for (const mutation of mutations) {
      if (mutation.addedNodes.length) break;
    }
  });
  observer.observe(root, { childList: true, subtree: true });
  cleanups.push(() => observer.disconnect());

  ScrollTrigger.refresh();
  return true;
}

function waitForAdmin(root: HTMLElement, attempt = 0): void {
  const hasAnimated = animateLogin(root) || animateDashboard(root);
  if (hasAnimated) return;

  if (attempt < 60) {
    window.setTimeout(() => waitForAdmin(root, attempt + 1), 50);
  }
}

export function initAdminMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-admin");
  if (!root) return;

  cleanup();
  waitForAdmin(root);
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initAdminMotion());
}
