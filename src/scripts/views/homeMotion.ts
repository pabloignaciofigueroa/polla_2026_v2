/**
 * Home motion — coreografía completa del Inicio:
 *  1. Letras del título entran una por una.
 *  2. Eyebrow se desliza desde la izquierda.
 *  3. Subtitle aparece con fade.
 *  4. CTA crece con bounce y empieza pulso infinito.
 *  5. Trofeo flota suavemente.
 *  6. Ticker arranca su scroll lateral.
 *  7. Stat rows se revelan en stagger al cruzar el viewport.
 *  8. Hover sobre el ticker acelera el scroll temporalmente.
 *  9. Parallax sutil del puntero sobre el hero.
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
  const subtitle = root.querySelector<HTMLElement>(".view-home__subtitle");
  const cta = root.querySelector<HTMLElement>(".view-home__cta");
  const secondary = root.querySelector<HTMLElement>(".view-home__secondary");
  const trophy = root.querySelector<HTMLElement>(".view-home__trophy");
  const stats = root.querySelector<HTMLElement>(".view-home__stats");
  const statRows = root.querySelectorAll<HTMLElement>(".view-home__stat-row");
  const ticker = root.querySelector<HTMLElement>(".view-home__ticker");

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  if (eyebrow) {
    tl.fromTo(
      eyebrow,
      { opacity: 0, x: -24 },
      { opacity: 1, x: 0, duration: 0.5 },
      0,
    );
  }

  if (letters.length) {
    tl.fromTo(
      letters,
      { y: 80, opacity: 0, rotateZ: -8 },
      {
        y: 0,
        opacity: 1,
        rotateZ: 0,
        duration: 0.7,
        stagger: { each: 0.04, from: "start" },
        ease: "back.out(1.6)",
      },
      0.1,
    );
  }

  if (subtitle) {
    tl.fromTo(subtitle, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 0.6);
  }

  if (cta) {
    tl.fromTo(
      cta,
      { scale: 0.6, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(1.8)" },
      0.75,
    ).add(() => {
      if (reducedMotion()) return;
      gsap.to(cta, {
        scale: 1.04,
        duration: 1.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    });
  }

  if (secondary) {
    tl.fromTo(secondary, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9);
  }

  if (trophy) {
    tl.fromTo(
      trophy,
      { opacity: 0, scale: 0.85, y: 30 },
      { opacity: 1, scale: 1, y: 0, duration: 1, ease: "power4.out" },
      0.2,
    ).add(() => {
      if (reducedMotion()) return;
      gsap.to(trophy, {
        y: "-=14",
        duration: 3.5,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    });
  }

  if (stats) {
    tl.fromTo(stats, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.55 }, 0.95);
  }

  // Reveal en cascada de los stat rows al cruzar viewport (no en el load
  // inicial — el panel completo entra primero; los rows se animan internamente).
  if (statRows.length && !reducedMotion()) {
    gsap.fromTo(
      statRows,
      { opacity: 0, y: 12, filter: "blur(6px)" },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.55,
        delay: 1.1,
        stagger: 0.08,
        ease: "power3.out",
      },
    );
  }

  // Hover acelera el ticker (modifica CSS var, se interpola por transition).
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

  // Parallax sutil del puntero sobre el hero (translate del título y stats).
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
        copy.style.transform = `translate3d(${current.x * 6}px, ${current.y * 4}px, 0)`;
      }
      if (stats) {
        stats.style.transform = `translate3d(${current.x * -10}px, ${current.y * -6}px, 0)`;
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

  function resize() {
    const r = root.getBoundingClientRect();
    canvas!.width = r.width * window.devicePixelRatio;
    canvas!.height = r.height * window.devicePixelRatio;
    canvas!.style.width = `${r.width}px`;
    canvas!.style.height = `${r.height}px`;
  }
  resize();
  window.addEventListener("resize", resize);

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
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

