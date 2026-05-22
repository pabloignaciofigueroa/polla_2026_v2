/**
 * Home motion:
 * 1. Letras del titulo entran una por una.
 * 2. Ruta del jugador y accesos de apoyo entran en stagger.
 * 3. CTA principal aparece bajo la copa y mantiene pulso sutil.
 * 4. Trofeo flota suavemente.
 * 5. Ticker queda vivo sin competir con el flujo principal.
 */

import { gsap } from "gsap";
import { reducedMotion } from "@scripts/commonMotion";

let cleanups: Array<() => void> = [];

function cleanup() {
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

export function initHomeMotion(): void {
  const root = document.querySelector<HTMLElement>(".view-home");
  if (!root) return;
  cleanup();

  const title = root.querySelector(".view-home__title");
  const letters = title?.querySelectorAll<HTMLElement>(".view-home__title-letter") ?? [];
  const eyebrow = root.querySelector<HTMLElement>(".view-home__eyebrow");
  const routeTitle = root.querySelector<HTMLElement>(".view-home__route h2");
  const routeCards = root.querySelectorAll<HTMLElement>(".view-home__route-card");
  const supportCards = root.querySelectorAll<HTMLElement>(".view-home__support-card");
  const cta = root.querySelector<HTMLElement>(".view-home__cta");
  const trophy = root.querySelector<HTMLElement>(".view-home__trophy");
  const ticker = root.querySelector<HTMLElement>(".view-home__ticker");

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (eyebrow) {
    tl.fromTo(eyebrow, { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.42 }, 0);
  }

  if (letters.length) {
    tl.fromTo(
      letters,
      { y: 68, opacity: 0, rotateZ: -6 },
      {
        y: 0,
        opacity: 1,
        rotateZ: 0,
        duration: 0.62,
        stagger: { each: 0.032, from: "start" },
        ease: "back.out(1.45)",
      },
      0.08,
    );
  }

  if (routeTitle) {
    tl.fromTo(routeTitle, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.38 }, 0.52);
  }

  if (routeCards.length) {
    tl.fromTo(
      routeCards,
      { opacity: 0, y: 18, scale: 0.96, filter: "blur(6px)" },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        duration: 0.48,
        stagger: 0.06,
      },
      0.62,
    );
  }

  if (supportCards.length) {
    tl.fromTo(
      supportCards,
      { opacity: 0, y: 12, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.38, stagger: 0.05 },
      0.86,
    );
  }

  if (trophy) {
    tl.fromTo(
      trophy,
      { opacity: 0, scale: 0.9, y: 24 },
      { opacity: 1, scale: 1, y: 0, duration: 0.82, ease: "power4.out" },
      0.18,
    ).add(() => {
      if (reducedMotion()) return;
      gsap.to(trophy, {
        y: "-=12",
        duration: 3.5,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    });
  }

  if (cta) {
    tl.fromTo(
      cta,
      { scale: 0.94, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.46, ease: "back.out(1.45)" },
      0.78,
    ).add(() => {
      if (reducedMotion()) return;
      gsap.to(cta, {
        scale: 1.025,
        duration: 1.25,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    });
  }

  if (ticker && !reducedMotion()) {
    const track = ticker.querySelector<HTMLElement>(".view-home__ticker-track");
    if (track) {
      const onEnter = () => {
        track.style.animationDuration = "30s";
      };
      const onLeave = () => {
        track.style.animationDuration = "";
      };
      ticker.addEventListener("pointerenter", onEnter);
      ticker.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        ticker.removeEventListener("pointerenter", onEnter);
        ticker.removeEventListener("pointerleave", onLeave);
      });
    }
  }

  if (!reducedMotion()) {
    const copy = root.querySelector<HTMLElement>(".view-home__copy");
    let raf = 0;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = root.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const loop = () => {
      current.x += (target.x - current.x) * 0.08;
      current.y += (target.y - current.y) * 0.08;
      if (copy) {
        copy.style.transform = `translate3d(${current.x * 5}px, ${current.y * 3}px, 0)`;
      }
      if (Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    cleanups.push(() => root.removeEventListener("pointermove", onMove));
  }

  initHomeParticles(root);
}

if (typeof document !== "undefined") {
  document.addEventListener("astro:after-swap", () => initHomeMotion());
}

function initHomeParticles(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>(".view-home__particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let animationFrame = 0;

  function resize() {
    const r = root.getBoundingClientRect();
    canvas!.width = r.width * window.devicePixelRatio;
    canvas!.height = r.height * window.devicePixelRatio;
    canvas!.style.width = `${r.width}px`;
    canvas!.style.height = `${r.height}px`;
  }
  resize();
  window.addEventListener("resize", resize);
  cleanups.push(() => {
    window.removeEventListener("resize", resize);
    cancelAnimationFrame(animationFrame);
  });

  type P = { x: number; y: number; vx: number; vy: number; r: number; a: number };
  const particles: P[] = Array.from({ length: 40 }, () => spawn(canvas));
  function spawn(c: HTMLCanvasElement): P {
    return {
      x: Math.random() * c.width,
      y: c.height + Math.random() * 80,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.4 - Math.random() * 0.6,
      r: 1 + Math.random() * 2.5,
      a: 0.2 + Math.random() * 0.6,
    };
  }

  function frame() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]!;
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) Object.assign(p, spawn(canvas));
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      grad.addColorStop(0, `rgba(255, 226, 138, ${p.a})`);
      grad.addColorStop(1, "rgba(255, 209, 102, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    animationFrame = requestAnimationFrame(frame);
  }
  animationFrame = requestAnimationFrame(frame);
}
