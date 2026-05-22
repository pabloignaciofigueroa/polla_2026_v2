import { gsap } from "gsap";
import { reducedMotion } from "@scripts/commonMotion";

const PREDICTIONS_STORAGE_KEY = "secplan2026::predictions";

interface PersistedPredictions {
  state?: {
    participantId?: string | null;
    characterId?: string | null;
  };
}

function hasConfirmedPlayer(): boolean {
  try {
    const raw = window.localStorage.getItem(PREDICTIONS_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as PersistedPredictions;
    return Boolean(parsed.state?.participantId && parsed.state?.characterId);
  } catch {
    return false;
  }
}

function syncRulesCta(root: HTMLElement): void {
  const cta = root.querySelector<HTMLAnchorElement>("[data-rules-cta]");
  if (!cta) return;

  if (hasConfirmedPlayer()) {
    cta.href = "/predicciones";
    cta.textContent = "EMPEZAR A PREDECIR";
    cta.dataset.target = "predicciones";
    return;
  }

  cta.href = "/personaje";
  cta.textContent = "ELEGIR JUGADOR";
  cta.dataset.target = "personaje";
}

export function initReglasMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-reglas");
  if (!root) return;

  syncRulesCta(root);

  const eyebrow = root.querySelector<HTMLElement>(".view-reglas__eyebrow");
  const title = root.querySelector<HTMLElement>(".view-reglas__title");
  const subtitle = root.querySelector<HTMLElement>(".view-reglas__subtitle");
  const seal = root.querySelector<HTMLElement>(".rules-hud-seal");
  const boardCards = Array.from(root.querySelectorAll<HTMLElement>("[data-rules-card]"));
  const scoreCard = root.querySelector<HTMLElement>("[data-featured-card='true']");
  const ctaRow = root.querySelector<HTMLElement>(".view-reglas__cta-row");

  if (reducedMotion()) {
    gsap.set([eyebrow, title, subtitle, seal, ...boardCards, ctaRow], {
      opacity: 1,
      clearProps: "transform,filter",
    });
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (eyebrow) tl.fromTo(eyebrow, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.32 });
  if (title) {
    tl.fromTo(
      title,
      { opacity: 0, y: 22, filter: "blur(8px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.48 },
      "<0.04",
    );
  }
  if (subtitle) tl.fromTo(subtitle, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.28 }, "<0.12");
  if (seal) tl.fromTo(seal, { opacity: 0, y: 18, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.36 }, "<0.02");

  if (boardCards.length) {
    tl.fromTo(
      boardCards,
      { opacity: 0, y: 28, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.34, stagger: 0.045, clearProps: "transform" },
      "<0.08",
    );
  }

  if (scoreCard) {
    tl.fromTo(
      scoreCard.querySelectorAll<HTMLElement>(".rules-card__score-row"),
      { opacity: 0, x: -14 },
      { opacity: 1, x: 0, duration: 0.24, stagger: 0.035 },
      "<0.12",
    );
  }

  if (ctaRow) tl.fromTo(ctaRow, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.32 }, "<0.04");
}

// Re-aplica al volver a /reglas con Astro ClientRouter.
if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initReglasMotion());
}
