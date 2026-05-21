import { gsap } from "gsap";

export function initAdminMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-admin");
  if (!root) return;
  const title = root.querySelector<HTMLElement>(".view-admin__title");
  if (title) {
    gsap.fromTo(
      title,
      { opacity: 0, x: -20 },
      { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" },
    );
  }

  const panels = root.querySelectorAll<HTMLElement>(
    ".admin-panel, .reset-panel, .admin-dashboard__sidebar, .admin-dashboard__preview, .admin-tools",
  );
  if (panels.length > 0) {
    gsap.fromTo(
      panels,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.32, stagger: 0.05, ease: "power3.out", delay: 0.08 },
    );
  }
}
