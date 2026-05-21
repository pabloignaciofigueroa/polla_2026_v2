import { Component, lazy, Suspense, useEffect, type ReactNode } from "react";

/**
 * Wrapper de seguridad para la copa 3D del hero.
 *
 * Lazy-loads TrophyScene y evita que fallos de WebGL/GPU rompan el hero.
 * No hay fallback visual SVG: si no hay WebGL o el usuario prefiere
 * reduced-motion, simplemente no se muestra copa.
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
      console.warn("[TrophyScene] 3D fallo; se oculta la copa.", error);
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
