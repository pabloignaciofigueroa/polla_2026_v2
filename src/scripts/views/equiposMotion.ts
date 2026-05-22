import { gsap } from "gsap";
import confetti from "canvas-confetti";

import { attachTilt, type TiltHandle } from "@scripts/equiposCard3D";

/**
 * Lifecycle:
 * - El módulo se carga UNA vez por sesión del browser. Con Astro ClientRouter
 *   las navegaciones SPA no re-ejecutan los `<script>` inline, pero sí disparan
 *   `astro:after-swap`. Por eso nos auto-suscribimos a ese evento y volvemos a
 *   correr `initEquiposMotion()` en cada vuelta a /equipos (idempotente:
 *   primero limpia listeners viejos y luego adjunta al DOM actual).
 * - Cuando la página actual NO es /equipos (no hay `.view-equipos` en el DOM)
 *   simplemente no hace nada.
 */

interface PanelTeam {
  id: string;
  seleccion: string;
  confederacion: string;
  groupCode: string;
  formaciones: string[];
  titulo: string;
  informacion_secundaria: string;
  informacion_terciaria: string;
  especial: {
    fortaleza: string;
    riesgo: string;
    jugadores_clave_mencionados: string[];
    tags: string[];
    tono_visual: string;
  };
  image: string;
  imageRetina: string;
  fallbackImage: string;
  toneGlow: string;
  esFavorito: boolean;
}

type Disposer = () => void;

const state = {
  activeTeamId: null as string | null,
  lastFocused: null as HTMLElement | null,
  tilts: [] as TiltHandle[],
  disposers: [] as Disposer[],
};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function disposePrevious(): void {
  state.tilts.forEach((t) => t.dispose());
  state.tilts = [];
  state.disposers.forEach((d) => d());
  state.disposers = [];
  state.activeTeamId = null;
  state.lastFocused = null;
}

export function initEquiposMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-equipos");
  if (!root) return;

  // Idempotente: limpia handlers de un mount anterior antes de re-aplicar.
  disposePrevious();

  const cards = Array.from(root.querySelectorAll<HTMLElement>(".team-card"));

  runEntryTimeline(root);
  attachGroupReveal(root);
  attachCardInteractions(cards);
  attachPanel(cards);
}

function runEntryTimeline(root: HTMLElement) {
  const eyebrow = root.querySelector<HTMLElement>(".view-equipos__eyebrow");
  const title = root.querySelector<HTMLElement>(".view-equipos__title");
  const subtitle = root.querySelector<HTMLElement>(".view-equipos__subtitle");
  const metrics = root.querySelector<HTMLElement>(".view-equipos__metrics");
  const visibleGroups = Array.from(root.querySelectorAll<HTMLElement>('.team-group[data-visible="true"]'));
  const visibleGroupTitles = visibleGroups
    .map((group) => group.querySelector<HTMLElement>(".team-group__header"))
    .filter((element): element is HTMLElement => Boolean(element));
  const visibleCards = visibleGroups.flatMap((group) => Array.from(group.querySelectorAll<HTMLElement>(".team-card")));
  const revealButton = root.querySelector<HTMLElement>("[data-team-reveal]");

  if (prefersReducedMotion()) {
    gsap.set([eyebrow, title, subtitle, metrics, ...visibleGroupTitles, ...visibleCards, revealButton], {
      opacity: 1,
      clearProps: "transform,filter",
    });
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (eyebrow) tl.fromTo(eyebrow, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.45 });
  if (title) {
    tl.fromTo(
      title,
      { opacity: 0, y: -30, scale: 0.85, filter: "blur(10px)" },
      { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.75, ease: "back.out(1.6)" },
      "<0.05",
    );
  }
  if (subtitle) tl.fromTo(subtitle, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, "<0.2");
  if (metrics) tl.fromTo(metrics, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35 }, "<0.05");
  if (visibleGroupTitles.length) {
    tl.fromTo(visibleGroupTitles, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.04 }, "<0.08");
  }
  if (visibleCards.length) {
    tl.fromTo(
      visibleCards,
      { opacity: 0, y: 28, rotateX: -10, scale: 0.96 },
      { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.42, ease: "power3.out", stagger: 0.035 },
      "<0.05",
    );
  }
  if (revealButton) tl.fromTo(revealButton, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.28 }, "<0.12");
}

function attachGroupReveal(root: HTMLElement): void {
  const groups = Array.from(root.querySelectorAll<HTMLElement>(".team-group"));
  const revealButton = root.querySelector<HTMLButtonElement>("[data-team-reveal]");
  if (!groups.length || !revealButton) return;

  const updateButton = () => {
    const hiddenGroups = groups.filter((group) => group.hidden);
    revealButton.hidden = hiddenGroups.length === 0;
    revealButton.disabled = hiddenGroups.length === 0;
  };

  updateButton();

  const onReveal = () => {
    const nextGroups = groups.filter((group) => group.hidden).slice(0, 2);
    if (!nextGroups.length) return;

    nextGroups.forEach((group) => {
      group.hidden = false;
      group.dataset.visible = "true";
      group.setAttribute("aria-hidden", "false");
    });

    const nextCards = nextGroups.flatMap((group) => Array.from(group.querySelectorAll<HTMLElement>(".team-card")));
    const nextHeaders = nextGroups
      .map((group) => group.querySelector<HTMLElement>(".team-group__header"))
      .filter((element): element is HTMLElement => Boolean(element));

    if (!prefersReducedMotion()) {
      gsap.fromTo(
        [...nextHeaders, ...nextCards],
        { opacity: 0, y: 22, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "power3.out", stagger: 0.035, overwrite: "auto" },
      );
    }

    updateButton();
  };

  revealButton.addEventListener("click", onReveal);
  state.disposers.push(() => revealButton.removeEventListener("click", onReveal));
}

function attachCardInteractions(cards: HTMLElement[]) {
  cards.forEach((card) => {
    state.tilts.push(attachTilt(card));

    const onClick = () => openPanelFromCard(card);
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openPanelFromCard(card);
      }
    };
    card.addEventListener("click", onClick);
    card.addEventListener("keydown", onKey);
    state.disposers.push(() => {
      card.removeEventListener("click", onClick);
      card.removeEventListener("keydown", onKey);
    });
  });
}

function attachPanel(cards: HTMLElement[]) {
  const panel = document.querySelector<HTMLElement>("[data-team-panel]");
  if (!panel) return;

  const backdrop = panel.querySelector<HTMLElement>("[data-team-panel-backdrop]");
  const closeBtn = panel.querySelector<HTMLElement>("[data-team-panel-close]");
  const sheet = panel.querySelector<HTMLElement>("[data-team-panel-sheet]");
  const handle = panel.querySelector<HTMLElement>("[data-team-panel-handle]");

  const onBackdropClick = () => closePanel();
  const onCloseClick = () => closePanel();
  backdrop?.addEventListener("click", onBackdropClick);
  closeBtn?.addEventListener("click", onCloseClick);
  state.disposers.push(() => {
    backdrop?.removeEventListener("click", onBackdropClick);
    closeBtn?.removeEventListener("click", onCloseClick);
  });

  const onEscape = (ev: KeyboardEvent) => {
    if (ev.key === "Escape" && panel.dataset.open === "true") closePanel();
  };
  document.addEventListener("keydown", onEscape);
  state.disposers.push(() => document.removeEventListener("keydown", onEscape));

  if (handle && sheet) {
    let dragStartY = 0;
    let dragDeltaY = 0;
    let isDragging = false;

    const onPointerDown = (ev: PointerEvent) => {
      isDragging = true;
      dragStartY = ev.clientY;
      handle.setPointerCapture(ev.pointerId);
      sheet.style.transition = "none";
    };
    const onPointerMove = (ev: PointerEvent) => {
      if (!isDragging) return;
      dragDeltaY = Math.max(0, ev.clientY - dragStartY);
      sheet.style.transform = `translateY(${dragDeltaY}px)`;
    };
    const endDrag = () => {
      if (!isDragging || !sheet) return;
      isDragging = false;
      sheet.style.transition = "";
      sheet.style.transform = "";
      if (dragDeltaY > 120) closePanel();
      dragDeltaY = 0;
    };

    handle.addEventListener("pointerdown", onPointerDown);
    handle.addEventListener("pointermove", onPointerMove);
    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);
    state.disposers.push(() => {
      handle.removeEventListener("pointerdown", onPointerDown);
      handle.removeEventListener("pointermove", onPointerMove);
      handle.removeEventListener("pointerup", endDrag);
      handle.removeEventListener("pointercancel", endDrag);
    });
  }

  (window as Window & { __equiposOpen?: (teamId: string, sourceCard?: HTMLElement) => void }).__equiposOpen =
    (teamId, sourceCard) => openPanelByTeamId(teamId, sourceCard);

  void cards;
}

function openPanelFromCard(card: HTMLElement) {
  const teamId = card.dataset.teamId;
  if (!teamId) return;
  state.lastFocused = card;
  openPanelByTeamId(teamId, card);
}

function openPanelByTeamId(teamId: string, sourceCard?: HTMLElement) {
  const panel = document.querySelector<HTMLElement>("[data-team-panel]");
  if (!panel) return;

  const team = getPanelTeams().find((entry) => entry.id === teamId);
  if (!team) return;

  renderPanelTeam(panel, team);

  state.activeTeamId = teamId;
  panel.dataset.open = "true";
  panel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  if (!prefersReducedMotion()) animatePanel(panel);

  if (team.esFavorito && sourceCard) {
    const sheet = panel.querySelector<HTMLElement>("[data-team-panel-sheet]");
    if (sheet) fireFavoriteConfetti(sheet);
  }
}

function getPanelTeams(): PanelTeam[] {
  const data = document.getElementById("equipos-panel-data");
  if (!data?.textContent) return [];
  return JSON.parse(data.textContent) as PanelTeam[];
}

function renderPanelTeam(panel: HTMLElement, team: PanelTeam) {
  const content = panel.querySelector<HTMLElement>("[data-team-content]");
  content?.style.setProperty("--card-tone-glow", team.toneGlow);
  content?.style.setProperty("--tone-glow", team.toneGlow);

  const source = panel.querySelector<HTMLSourceElement>("[data-team-source]");
  const image = panel.querySelector<HTMLImageElement>("[data-team-image]");
  if (source) source.srcset = `${team.image} 1x, ${team.imageRetina} 2x`;
  if (image) {
    image.src = team.fallbackImage;
    image.alt = `${team.seleccion} - ${team.titulo}`;
  }

  setText(panel, "[data-team-eyebrow]", `Grupo ${team.groupCode} · ${team.confederacion}${team.esFavorito ? " · candidato" : ""}`);
  setText(panel, "[data-team-name]", team.seleccion);
  setText(panel, "[data-team-hook]", team.titulo);
  setText(panel, "[data-team-tertiary]", team.informacion_terciaria);
  setText(panel, "[data-team-description]", team.informacion_secundaria);
  setText(panel, "[data-team-strength]", team.especial.fortaleza);
  setText(panel, "[data-team-risk]", team.especial.riesgo);
  setText(panel, "[data-team-tone]", team.especial.tono_visual);

  renderList(panel, "[data-team-players]", team.especial.jugadores_clave_mencionados, (name, index) => `
    <li class="team-panel__player" data-player-index="${index}">
      <span class="team-panel__player-num">${String(index + 1).padStart(2, "0")}</span>
      <span class="team-panel__player-name">${escapeHtml(name)}</span>
    </li>
  `);

  renderList(panel, "[data-team-tags]", team.especial.tags, (tag) => `
    <li class="team-panel__tag">${escapeHtml(tag)}</li>
  `);

  renderList(panel, "[data-team-formations]", team.formaciones, (formation, index) => `
    <div class="team-panel__formation-card" data-formation-index="${index}">
      <span class="team-panel__formation-tag">${escapeHtml(formation)}</span>
    </div>
  `);
}

function setText(root: HTMLElement, selector: string, value: string) {
  const el = root.querySelector<HTMLElement>(selector);
  if (el) el.textContent = value;
}

function renderList(root: HTMLElement, selector: string, items: string[], render: (item: string, index: number) => string) {
  const el = root.querySelector<HTMLElement>(selector);
  if (el) el.innerHTML = items.map(render).join("");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function animatePanel(panel: HTMLElement) {
  const content = panel.querySelector<HTMLElement>("[data-team-content]");
  if (!content) return;

  const frame = content.querySelector<HTMLElement>(".team-panel__frame");
  const titleBlock = content.querySelector<HTMLElement>(".team-panel__title-block");
  const sections = Array.from(content.querySelectorAll<HTMLElement>(".team-panel__terciaria, .team-panel__description, .team-panel__cell, .team-panel__section"));

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  if (frame) tl.fromTo(frame, { opacity: 0, scale: 0.95, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 0.3 }, 0.08);
  if (titleBlock) tl.fromTo(titleBlock, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.26 }, "<0.04");
  if (sections.length) tl.fromTo(sections, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.24, stagger: 0.035 }, "<0.06");
}

function fireFavoriteConfetti(sheet: HTMLElement) {
  const rect = sheet.getBoundingClientRect();
  const originX = (rect.left + rect.width / 2) / window.innerWidth;
  const originY = (rect.top + rect.height * 0.35) / window.innerHeight;
  setTimeout(() => {
    confetti({
      particleCount: 80,
      spread: 70,
      startVelocity: 28,
      ticks: 110,
      origin: { x: originX, y: originY },
      colors: ["#ffd166", "#1c8c3b", "#fff8e7"],
      scalar: 0.85,
      disableForReducedMotion: true,
    });
  }, 280);
}

function closePanel() {
  const panel = document.querySelector<HTMLElement>("[data-team-panel]");
  if (!panel || panel.dataset.open !== "true") return;

  panel.dataset.open = "false";
  panel.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  state.activeTeamId = null;
  state.lastFocused?.focus({ preventScroll: true });
}

// Auto-suscripción al lifecycle de Astro ClientRouter.
// `astro:after-swap` dispara SOLO en navegaciones SPA, no en el hard-load inicial.
// Eso evita la doble llamada del primer load (donde el <script> inline de EquiposView
// ya invoca initEquiposMotion). En SPA-nav re-aplica idempotentemente al DOM nuevo.
if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initEquiposMotion());
}
