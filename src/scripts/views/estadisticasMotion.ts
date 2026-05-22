/**
 * Estadísticas motion: entrada compacta, scan del Data Center, tabs y módulos.
 */

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion, revealOnScroll } from "@scripts/commonMotion";

let activeObservers: IntersectionObserver[] = [];

const TAB_TARGETS = ["stats-hero", "comparar", "tendencias", "elegidas", "ranking", "lone-wolf"];

function animateHeader(root: HTMLElement): void {
  if (reducedMotion()) return;

  gsap.fromTo(
    root.querySelector<HTMLElement>(".view-estadisticas__title"),
    { opacity: 0, y: -12, filter: "blur(8px)" },
    { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "power3.out" },
  );

  const support = root.querySelectorAll<HTMLElement>(
    ".view-estadisticas__eyebrow, .view-estadisticas__subtitle, .view-estadisticas__unlock-chip",
  );
  if (support.length) {
    gsap.fromTo(
      support,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.42, stagger: 0.05, ease: "power2.out", delay: 0.08 },
    );
  }
}

function syncTabsOnScroll(root: HTMLElement): void {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>(".stats-tabs__tab"));
  if (!tabs.length) return;

  const sections = TAB_TARGETS.map((id, index) => {
    const target = document.getElementById(id);
    const tab = tabs[index];
    if (!target || !tab) return null;
    return { target, tab };
  }).filter(Boolean) as Array<{ target: HTMLElement; tab: HTMLButtonElement }>;

  if (!sections.length) return;

  const setActive = (active: HTMLButtonElement) => {
    tabs.forEach((tab) => {
      const selected = tab === active;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-pressed", selected ? "true" : "false");
    });
  };

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (!visible.length) return;
      const pair = sections.find((section) => section.target === visible[0]!.target);
      if (pair) setActive(pair.tab);
    },
    { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.35, 0.75] },
  );

  sections.forEach((section) => io.observe(section.target));
  activeObservers.push(io);
}

function animateDatacenter(root: HTMLElement): void {
  const datacenter = root.querySelector<HTMLElement>(".stats-datacenter:not(.stats-datacenter--loading)");
  if (!datacenter || datacenter.dataset.motionReady === "true") return;
  datacenter.dataset.motionReady = "true";

  if (reducedMotion()) {
    syncTabsOnScroll(root);
    ScrollTrigger.refresh();
    return;
  }

  const hero = datacenter.querySelector<HTMLElement>(".stats-datacenter__hero");
  if (hero) {
    const scan = document.createElement("span");
    scan.className = "stats-hero-scan";
    scan.setAttribute("aria-hidden", "true");
    hero.appendChild(scan);

    gsap.fromTo(
      hero,
      { opacity: 0, y: 16, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.58, ease: "power3.out" },
    );

    gsap.fromTo(
      scan,
      { xPercent: -135, opacity: 0 },
      { xPercent: 235, opacity: 0.9, duration: 1.05, ease: "power2.out", delay: 0.18 },
    );
  }

  const lockMark = datacenter.querySelector<HTMLElement>(".stats-lock-mark");
  if (lockMark) {
    gsap.to(lockMark, {
      scale: 1.035,
      duration: 1.8,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  }

  const progress = datacenter.querySelector<HTMLElement>(".stats-progress > span");
  if (progress) {
    const targetWidth = progress.style.width || "0%";
    gsap.fromTo(progress, { width: "0%" }, { width: targetWidth, duration: 0.8, ease: "power3.out", delay: 0.25 });
  }

  const tabs = datacenter.querySelectorAll<HTMLElement>(".stats-tabs__tab");
  if (tabs.length) {
    gsap.fromTo(
      tabs,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.32, stagger: 0.04, ease: "power2.out", delay: 0.22 },
    );
  }

  revealOnScroll(datacenter.querySelectorAll(".stats-module"), {
    y: 18,
    stagger: 0.045,
    blur: 6,
    duration: 0.48,
  });
  revealOnScroll(datacenter.querySelectorAll(".stats-bottom-strip"), {
    y: 14,
    blur: 4,
    duration: 0.42,
  });

  syncTabsOnScroll(root);
  setTimeout(() => ScrollTrigger.refresh(), 500);
}

function waitForIsland(root: HTMLElement, attempt = 0): void {
  const datacenter = root.querySelector<HTMLElement>(".stats-datacenter:not(.stats-datacenter--loading)");
  if (datacenter) {
    animateDatacenter(root);
    return;
  }

  if (attempt < 60) {
    window.setTimeout(() => waitForIsland(root, attempt + 1), 50);
  }
}

export function initEstadisticasMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-estadisticas");
  if (!root) return;

  activeObservers.forEach((observer) => observer.disconnect());
  activeObservers = [];

  animateHeader(root);
  waitForIsland(root);
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initEstadisticasMotion());
}
