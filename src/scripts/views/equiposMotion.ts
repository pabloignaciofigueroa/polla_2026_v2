import { gsap } from "gsap";
import confetti from "canvas-confetti";

import { attachTilt, type TiltHandle } from "@scripts/equiposCard3D";

let initialized = false;

interface PanelTeam {
  id: string;
  seleccion: string;
  confederacion: string;
  groupCode: string;
  formaciones: string[];
  titulo: string;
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

const state = {
  activeTeamId: null as string | null,
  lastFocused: null as HTMLElement | null,
  tilts: [] as TiltHandle[],
};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function initEquiposMotion(): void {
  if (initialized) return;
  const root = document.querySelector<HTMLElement>(".view-equipos");
  if (!root) return;
  initialized = true;

  const cards = Array.from(root.querySelectorAll<HTMLElement>(".team-card"));

  runEntryTimeline(root, cards);
  attachCardInteractions(cards);
  attachPanel(cards);
}

function runEntryTimeline(root: HTMLElement, cards: HTMLElement[]) {
  const eyebrow = root.querySelector<HTMLElement>(".view-equipos__eyebrow");
  const title = root.querySelector<HTMLElement>(".view-equipos__title");
  const subtitle = root.querySelector<HTMLElement>(".view-equipos__subtitle");
  const groupTitles = Array.from(root.querySelectorAll<HTMLElement>(".team-group__title"));

  if (prefersReducedMotion()) {
    gsap.set([eyebrow, title, subtitle, ...groupTitles, ...cards], {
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
  if (groupTitles.length) {
    tl.fromTo(groupTitles, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.035 }, "<0.1");
  }
  // Cards: las primeras visibles entran con la timeline inicial.
  // El resto se revela al cruzar el viewport via ScrollTrigger.
  if (cards.length) {
    const VISIBLE_AT_START = 12;
    const firstBatch = cards.slice(0, VISIBLE_AT_START);
    const restBatch = cards.slice(VISIBLE_AT_START);

    tl.fromTo(
      firstBatch,
      { opacity: 0, y: 42, rotateX: -16, scale: 0.94 },
      { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 0.55, ease: "back.out(1.25)", stagger: 0.04 },
      "<0.05",
    );

    if (restBatch.length) {
      // Estado inicial oculto para las que no entran en la primera tanda.
      gsap.set(restBatch, { opacity: 0, y: 42, rotateX: -16, scale: 0.94 });
      // ScrollTrigger por bloques: cuando una card cruza el 88% del viewport, entra.
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        ScrollTrigger.batch(restBatch, {
          start: "top 88%",
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              rotateX: 0,
              scale: 1,
              duration: 0.55,
              ease: "back.out(1.25)",
              stagger: 0.05,
              overwrite: "auto",
            }),
          once: true,
        });
      });
    }
  }
}

function attachCardInteractions(cards: HTMLElement[]) {
  cards.forEach((card) => {
    state.tilts.push(attachTilt(card));

    card.addEventListener("click", () => openPanelFromCard(card));
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openPanelFromCard(card);
      }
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

  backdrop?.addEventListener("click", () => closePanel());
  closeBtn?.addEventListener("click", () => closePanel());

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && panel.dataset.open === "true") closePanel();
  });

  if (handle && sheet) {
    let dragStartY = 0;
    let dragDeltaY = 0;
    let isDragging = false;

    handle.addEventListener("pointerdown", (ev) => {
      isDragging = true;
      dragStartY = ev.clientY;
      handle.setPointerCapture(ev.pointerId);
      sheet.style.transition = "none";
    });

    handle.addEventListener("pointermove", (ev) => {
      if (!isDragging) return;
      dragDeltaY = Math.max(0, ev.clientY - dragStartY);
      sheet.style.transform = `translateY(${dragDeltaY}px)`;
    });

    function endDrag() {
      if (!isDragging || !sheet) return;
      isDragging = false;
      sheet.style.transition = "";
      sheet.style.transform = "";
      if (dragDeltaY > 120) closePanel();
      dragDeltaY = 0;
    }

    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);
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
  const sections = Array.from(content.querySelectorAll<HTMLElement>(".team-panel__terciaria, .team-panel__cell, .team-panel__section"));

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  if (frame) tl.fromTo(frame, { opacity: 0, scale: 0.85, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(1.6)" }, 0.15);
  if (titleBlock) tl.fromTo(titleBlock, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4 }, "<0.05");
  if (sections.length) tl.fromTo(sections, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.38, stagger: 0.045 }, "<0.08");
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
