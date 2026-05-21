/**
 * Estadísticas motion — entrada de la vista + reveal on-scroll de paneles +
 * sincronización de tabs con la sección visible al hacer scroll +
 * pulse del candado cuando el gate está bloqueado.
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion, revealOnScroll } from "@scripts/commonMotion";

let activeObservers: IntersectionObserver[] = [];

function animateCounters(root: HTMLElement): void {
  if (reducedMotion()) return;
  // Anima cualquier texto que matchee patrón "X / Y" o "X" entero dentro de data-panel__status
  const candidates = root.querySelectorAll<HTMLElement>(".data-panel__status, .view-estadisticas__title");
  candidates.forEach((el) => {
    const raw = el.textContent ?? "";
    const match = raw.match(/^(\d+)\s*\/\s*(\d+)/);
    if (!match) return;
    const target = Number(match[1]);
    const total = Number(match[2]);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.2,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${Math.round(obj.v)} / ${total} cartones bloqueados`;
      },
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });
}

function syncTabsOnScroll(root: HTMLElement): void {
  const tabs = root.querySelectorAll<HTMLAnchorElement>(".stats-tabs__tab");
  if (!tabs.length) return;
  const sections = Array.from(tabs)
    .map((tab) => {
      const id = tab.getAttribute("href")?.replace("#", "");
      if (!id) return null;
      const target = document.getElementById(id);
      if (!target) return null;
      return { tab, target };
    })
    .filter(Boolean) as Array<{ tab: HTMLAnchorElement; target: HTMLElement }>;

  if (!sections.length) return;

  const setActive = (active: HTMLAnchorElement) => {
    tabs.forEach((t) => t.classList.toggle("is-active", t === active));
  };

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length === 0) return;
      const targetEl = visible[0]!.target as HTMLElement;
      const pair = sections.find((s) => s.target === targetEl);
      if (pair) setActive(pair.tab);
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.5, 1] },
  );
  sections.forEach((s) => io.observe(s.target));
  activeObservers.push(io);
}

function animateLockGate(root: HTMLElement): void {
  if (reducedMotion()) return;
  // El candado y la barra del gate. El gate puede renderizarse async (client:load).
  const tryAnimate = (attempt = 0) => {
    const lock = root.querySelector<HTMLElement>(".stats-gate__lock");
    const bar = root.querySelector<HTMLElement>(".stats-gate__bar");
    if (lock) {
      gsap.to(lock, {
        scale: 1.06,
        opacity: 0.12,
        duration: 1.8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    }
    if (bar) {
      const targetWidth = bar.style.width;
      gsap.fromTo(
        bar,
        { width: "0%" },
        { width: targetWidth, duration: 1.4, ease: "power3.out" },
      );
    }
    if (!lock && !bar && attempt < 30) {
      requestAnimationFrame(() => tryAnimate(attempt + 1));
    }
  };
  tryAnimate();
}

export function initEstadisticasMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-estadisticas");
  if (!root) return;

  // Limpia observers de un mount previo (SPA-nav).
  activeObservers.forEach((o) => o.disconnect());
  activeObservers = [];

  gsap.fromTo(
    root.querySelector<HTMLElement>(".view-estadisticas__title"),
    { opacity: 0, y: -10 },
    { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
  );

  const subtitleAndChip = root.querySelectorAll<HTMLElement>(
    ".view-estadisticas__subtitle, .view-estadisticas__unlock-chip, .view-estadisticas__eyebrow",
  );
  if (subtitleAndChip.length) {
    gsap.fromTo(
      subtitleAndChip,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out", delay: 0.1 },
    );
  }

  const tabs = root.querySelectorAll<HTMLElement>(".stats-tabs__tab");
  if (tabs.length) {
    gsap.fromTo(
      tabs,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: "power2.out", delay: 0.25 },
    );
  }

  // Reveal on-scroll de cards principales.
  revealOnScroll(root.querySelectorAll(".stats-cloud-card"), { y: 30, stagger: 0.08, blur: 10 });
  revealOnScroll(root.querySelectorAll(".data-panel"), { y: 24, stagger: 0.06, blur: 6 });

  syncTabsOnScroll(root);
  animateCounters(root);
  animateLockGate(root);

  // Refresca ScrollTrigger por si los islands `client:load` añaden contenido async.
  setTimeout(() => ScrollTrigger.refresh(), 800);
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initEstadisticasMotion());
}
