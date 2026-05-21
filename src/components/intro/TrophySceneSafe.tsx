import { Component, lazy, Suspense, useEffect, type ReactNode } from "react";

/**
 * F07 — Wrapper de seguridad para la copa 3D del hero.
 *
 * - Lazy-loads TrophyScene (three.js + drei) sólo cuando se monta.
 * - ErrorBoundary atrapa fallos de WebGL/GPU y degrada al SVG dorado.
 * - Respeta `prefers-reduced-motion`: si el usuario lo activa, salta
 *   directo al fallback sin tocar la GPU.
 * - Detecta WebGL apagado: idem.
 *
 * El render del page no se bloquea: el fallback aparece instantáneo
 * y el 3D toma su lugar cuando carga.
 */

const LazyTrophyScene = lazy(() => import("./TrophyScene"));

function TrophySceneReady() {
  useEffect(() => {
    const root = document.querySelector(".view-home__trophy");
    root?.classList.add("is-3d-ready");
    return () => root?.classList.remove("is-3d-ready");
  }, []);

  return <LazyTrophyScene />;
}

class TrophyErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    if (typeof console !== "undefined") {
      console.warn("[TrophyScene] 3D falló, mostrando fallback SVG.", error);
    }
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export default function TrophySceneSafe() {
  if (typeof window === "undefined") return null;
  if (prefersReducedMotion()) return null;
  if (!supportsWebGL()) return null;

  return (
    <TrophyErrorBoundary>
      <Suspense fallback={null}>
        <TrophySceneReady />
      </Suspense>
    </TrophyErrorBoundary>
  );
}
