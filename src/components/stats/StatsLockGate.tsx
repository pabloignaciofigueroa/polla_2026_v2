import { useEffect, useState, type ReactNode } from "react";
import { usePredictionStore } from "@stores/predictionStore";
import { MATCHES } from "@data/worldcup/matches";

/**
 * F02 — Gate anti-copia para la sección madre Estadísticas.
 *
 * Renderiza `children` cuando el usuario ya confirmó sus predicciones
 * (`isLocked + confirmedAt`). En caso contrario muestra una pantalla bloqueada
 * con CTA a /predicciones.
 *
 * Reemplaza la antigua entrada "Ver otros" del header: aquí viven ahora
 * predicciones ajenas, tendencias comunitarias y ranking.
 */

interface Props {
  children: ReactNode;
  compact?: boolean;
}

const TOTAL = MATCHES.length;

export default function StatsLockGate({ children, compact = false }: Props) {
  const [hydrated, setHydrated] = useState(false);
  const isLocked = usePredictionStore((s) => s.isLocked);
  const confirmedAt = usePredictionStore((s) => s.confirmedAt);
  const filledCount = usePredictionStore((s) => s.filledCount);

  useEffect(() => setHydrated(true), []);

  if (!hydrated) {
    return <div className="stats-gate stats-gate--loading" aria-busy="true" />;
  }

  const unlocked = isLocked && Boolean(confirmedAt);
  if (unlocked) return <>{children}</>;

  const filled = filledCount();
  const missing = Math.max(0, TOTAL - filled);
  const pct = Math.min(100, Math.round((filled / TOTAL) * 100));

  return (
    <section
      className={`stats-gate${compact ? " stats-gate--compact" : ""}`}
      data-locked="true"
      aria-live="polite"
    >
      <div className="stats-gate__lock" aria-hidden="true">🔒</div>

      <p className="stats-gate__eyebrow">estadísticas bloqueadas</p>
      <h2 className="stats-gate__title">
        Primero apuesta. <span>Después miras.</span>
      </h2>
      <p className="stats-gate__copy">
        Para entrar al Data Center primero completa y bloquea tus predicciones.
        Así todos juegan parejo y nadie mira antes de apostar.
      </p>

      <div className="stats-gate__progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <div className="stats-gate__bar" style={{ width: `${pct}%` }} />
        <span className="stats-gate__progress-label">
          {filled} / {TOTAL} marcadores · faltan {missing}
        </span>
      </div>

      <ul className="stats-gate__list">
        <li>🔒 Predicciones de los demás participantes</li>
        <li>🔒 Tendencias de la comunidad</li>
        <li>🔒 Ranking en tiempo real</li>
        <li>🔒 Mapa de Lone Wolf</li>
      </ul>

      <div className="stats-gate__actions">
        <a href="/predicciones" className="stats-gate__cta">▶ Ir a predicciones</a>
        <a href="/reglas" className="stats-gate__link">Recordar reglas</a>
      </div>

      <style>{`
        .stats-gate {
          position: relative;
          padding: clamp(1.5rem, 4vw, 3rem);
          border-radius: var(--r-lg);
          background: linear-gradient(180deg, rgba(0,0,0,0.55), rgba(6,18,42,0.35));
          border: 1px solid rgba(0, 229, 255, 0.18);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: var(--sp-4);
          min-height: 360px;
        }
        .stats-gate--loading {
          opacity: 0.4;
        }
        .stats-gate__lock {
          position: absolute;
          right: -2rem;
          bottom: -3rem;
          font-size: clamp(14rem, 28vw, 22rem);
          opacity: 0.06;
          line-height: 1;
          pointer-events: none;
          filter: grayscale(1);
        }
        .stats-gate__eyebrow {
          margin: 0;
          font-family: var(--font-arcade);
          font-size: 0.7rem;
          letter-spacing: var(--ls-wide);
          color: var(--stats-accent, var(--c-electric));
          text-transform: uppercase;
        }
        .stats-gate__title {
          margin: 0;
          font-family: var(--font-display);
          font-size: clamp(2.4rem, 5vw, 4rem);
          line-height: 0.95;
          letter-spacing: 0.01em;
          color: #fff;
          text-transform: uppercase;
        }
        .stats-gate__title span { color: var(--stats-accent, var(--c-electric)); }
        .stats-gate__copy {
          margin: 0;
          max-width: 56ch;
          line-height: 1.55;
          color: rgba(219, 234, 254, 0.78);
        }
        .stats-gate__progress {
          position: relative;
          height: 14px;
          border-radius: 7px;
          background: rgba(255, 255, 255, 0.06);
          overflow: hidden;
          max-width: 480px;
        }
        .stats-gate__bar {
          height: 100%;
          background: linear-gradient(90deg, var(--stats-accent, #00e5ff), #1f4ed8);
          box-shadow: 0 0 16px rgba(0, 229, 255, 0.5);
          transition: width 360ms var(--ease-out);
        }
        .stats-gate__progress-label {
          position: absolute;
          top: 100%;
          left: 0;
          margin-top: 6px;
          font-family: var(--font-mono);
          font-size: 0.74rem;
          color: rgba(219, 234, 254, 0.6);
        }
        .stats-gate__list {
          margin: 1.4rem 0 0;
          padding: 0;
          list-style: none;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 0.5rem;
          font-family: var(--font-mono);
          font-size: 0.82rem;
          color: rgba(219, 234, 254, 0.55);
        }
        .stats-gate__list li {
          padding: 0.45rem 0.75rem;
          border-radius: var(--r-sm);
          background: rgba(0,0,0,0.35);
          border: 1px solid rgba(255,255,255,0.04);
        }
        .stats-gate__actions {
          margin-top: 0.5rem;
          display: flex;
          flex-wrap: wrap;
          gap: var(--sp-3);
          align-items: center;
        }
        .stats-gate__cta {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.95rem 1.4rem;
          border-radius: var(--r-md);
          background: var(--stats-accent, var(--c-electric));
          color: #04111f;
          font-family: var(--font-display);
          font-size: 1.05rem;
          letter-spacing: var(--ls-wide);
          text-transform: uppercase;
          text-decoration: none;
          box-shadow: 0 6px 0 #0995a8, 0 12px 28px rgba(0, 229, 255, 0.35);
          transition: transform 180ms var(--ease-out);
        }
        .stats-gate__cta:hover { transform: translateY(-2px); }
        .stats-gate__link {
          color: rgba(219, 234, 254, 0.7);
          font-family: var(--font-mono);
          font-size: 0.86rem;
          text-decoration: none;
          border-bottom: 1px dashed rgba(219, 234, 254, 0.3);
          padding-bottom: 2px;
        }
        .stats-gate__link:hover { color: #fff; }
        .stats-gate--compact {
          min-height: 100%;
          padding: clamp(1.25rem, 3vw, 2rem);
        }
        .stats-gate--compact .stats-gate__title {
          font-size: clamp(2rem, 4vw, 3rem);
        }
        .stats-gate--compact .stats-gate__list {
          grid-template-columns: 1fr;
        }
      `}</style>
    </section>
  );
}
