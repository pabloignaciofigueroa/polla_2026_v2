import { useMemo } from "react";
import { GROUP_CODES, type GroupCode } from "@data/worldcup/groups";
import { MATCHES, getMatchesByGroup } from "@data/worldcup/matches";
import { usePredictionStore } from "@stores/predictionStore";

/**
 * F03 — Predicciones por bloques.
 *
 * Mapea el wizard existente (12 grupos + review) a 5 bloques semánticos
 * con progreso individual + barra global. NO reemplaza la navegación
 * grupo a grupo: la complementa.
 *
 *   01 · Grupos        — completar marcadores de los 72 partidos
 *   02 · Clasificados  — 1° y 2° de cada grupo
 *   03 · Llaves        — placeholder (V2: cruces de octavos)
 *   04 · Campeón       — placeholder (V2: campeón / finalista)
 *   05 · Confirmar     — review + bloqueo
 *
 * Bloques 03 y 04 quedan `disabled` hasta tener data oficial de llaves
 * pero ya muestran el rumbo del flujo.
 */

type Step = "character" | GroupCode | "review";

interface Props {
  step: Step;
  onStepChange: (step: GroupCode | "review") => void;
}

type BlockId = "grupos" | "clasificados" | "llaves" | "campeon" | "confirmar";
type BlockStatus = "done" | "progress" | "pending" | "locked";

interface Block {
  id: BlockId;
  n: string;
  label: string;
  hint: string;
  status: BlockStatus;
  pct: number;
  onClick?: () => void;
}

function pctColor(s: BlockStatus): string {
  if (s === "done") return "#6ee7b7";
  if (s === "progress") return "#ffd166";
  if (s === "locked") return "#6c707a";
  return "rgba(255,255,255,0.15)";
}

export default function ProgressBlocks({ step, onStepChange }: Props) {
  const predictions = usePredictionStore((s) => s.predictions);
  const groupPredictions = usePredictionStore((s) => s.groupPredictions);
  const isLocked = usePredictionStore((s) => s.isLocked);

  const stats = useMemo(() => {
    const totalMatches = MATCHES.length;
    const filledMatches = Object.values(predictions).filter(
      (p) => p.homeScore !== null && p.awayScore !== null,
    ).length;

    const totalGroups = GROUP_CODES.length;
    const completedGroups = GROUP_CODES.reduce((acc, g) => {
      const gp = groupPredictions[g];
      const ms = getMatchesByGroup(g);
      const allFilled = ms.every((m) => {
        const p = predictions[m.id];
        return p && p.homeScore !== null && p.awayScore !== null;
      });
      const hasWinners = Boolean(gp?.firstPlaceTeamId && gp?.secondPlaceTeamId);
      return allFilled && hasWinners ? acc + 1 : acc;
    }, 0);

    const matchesPct = Math.round((filledMatches / totalMatches) * 100);
    const winnersFilled = GROUP_CODES.filter((g) => {
      const gp = groupPredictions[g];
      return gp?.firstPlaceTeamId && gp?.secondPlaceTeamId;
    }).length;
    const winnersPct = Math.round((winnersFilled / totalGroups) * 100);

    const overall = Math.round(((filledMatches + winnersFilled) / (totalMatches + totalGroups)) * 100);

    return {
      filledMatches,
      totalMatches,
      matchesPct,
      winnersFilled,
      totalGroups,
      winnersPct,
      completedGroups,
      overall,
      isReady: filledMatches === totalMatches && winnersFilled === totalGroups,
    };
  }, [predictions, groupPredictions]);

  const onReview = step === "review";

  const blocks: Block[] = [
    {
      id: "grupos",
      n: "01",
      label: "Grupos",
      hint: `${stats.filledMatches} / ${stats.totalMatches} marcadores`,
      status:
        stats.matchesPct === 100 ? "done"
        : stats.matchesPct > 0 ? "progress"
        : "pending",
      pct: stats.matchesPct,
      onClick: () => onStepChange(GROUP_CODES[0]!),
    },
    {
      id: "clasificados",
      n: "02",
      label: "Clasificados",
      hint: `${stats.winnersFilled} / ${stats.totalGroups} grupos con 1° y 2°`,
      status:
        stats.winnersPct === 100 ? "done"
        : stats.winnersPct > 0 ? "progress"
        : stats.matchesPct === 0 ? "pending" : "progress",
      pct: stats.winnersPct,
      onClick: () => {
        const firstIncomplete = GROUP_CODES.find((g) => {
          const gp = groupPredictions[g];
          return !gp?.firstPlaceTeamId || !gp?.secondPlaceTeamId;
        });
        onStepChange(firstIncomplete ?? GROUP_CODES[0]!);
      },
    },
    {
      id: "llaves",
      n: "03",
      label: "Llaves",
      hint: "Octavos a final (V2)",
      status: "locked",
      pct: 0,
    },
    {
      id: "campeon",
      n: "04",
      label: "Campeón",
      hint: "Tu apuesta final (V2)",
      status: "locked",
      pct: 0,
    },
    {
      id: "confirmar",
      n: "05",
      label: "Confirmar",
      hint: isLocked
        ? "Bloqueado ✓"
        : stats.isReady
        ? "Listo para bloquear"
        : "Termina los pasos previos",
      status: isLocked
        ? "done"
        : stats.isReady
        ? "progress"
        : "pending",
      pct: stats.isReady || isLocked ? 100 : 0,
      onClick: stats.isReady ? () => onStepChange("review") : undefined,
    },
  ];

  return (
    <div className="progress-blocks" data-on-review={onReview ? "true" : "false"}>
      <div className="progress-blocks__topline">
        <div className="progress-blocks__overall">
          <span className="progress-blocks__eyebrow">Progreso global</span>
          <strong className="progress-blocks__big">{stats.overall}%</strong>
          <span className="progress-blocks__meta">
            {stats.completedGroups} / {stats.totalGroups} grupos completos
          </span>
        </div>
        <div className="progress-blocks__hint">
          {stats.isReady
            ? "Todo listo. Cuando estés seguro, confirma y bloquea."
            : `Te faltan ${stats.totalMatches - stats.filledMatches} marcadores · ${stats.totalGroups - stats.winnersFilled} grupos sin clasificar.`}
        </div>
      </div>

      <ol className="progress-blocks__list">
        {blocks.map((b, i) => {
          const isCurrent =
            (b.id === "grupos" && !onReview && step !== "character") ||
            (b.id === "clasificados" && !onReview && step !== "character") ||
            (b.id === "confirmar" && onReview);
          const disabled = !b.onClick || b.status === "locked" || isLocked;

          return (
            <li
              key={b.id}
              className={`progress-block${isCurrent ? " is-current" : ""}`}
              data-status={b.status}
            >
              <button
                type="button"
                className="progress-block__btn"
                disabled={disabled}
                onClick={b.onClick}
                aria-current={isCurrent ? "step" : undefined}
              >
                <span className="progress-block__num">{b.n}</span>
                <span className="progress-block__label">{b.label}</span>
                <span className="progress-block__hint">{b.hint}</span>
                <span className="progress-block__bar" role="presentation">
                  <span
                    className="progress-block__fill"
                    style={{ width: `${b.pct}%`, background: pctColor(b.status) }}
                  />
                </span>
                <span className="progress-block__status" style={{ color: pctColor(b.status) }}>
                  {b.status === "done"
                    ? "✓ LISTO"
                    : b.status === "progress"
                    ? `${b.pct}%`
                    : b.status === "locked"
                    ? "🔒"
                    : "·"}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <style>{`
        .progress-blocks {
          padding: var(--sp-3) var(--sp-4);
          background: linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0));
          border-bottom: 1px solid rgba(255,255,255,0.05);
          border-radius: var(--r-md);
          display: flex; flex-direction: column; gap: var(--sp-2);
          margin-bottom: var(--sp-2);
        }
        .progress-blocks__topline {
          display: flex; justify-content: space-between; align-items: flex-end;
          gap: var(--sp-3); flex-wrap: wrap;
        }
        .progress-blocks__overall {
          display: flex; align-items: baseline; gap: 0.8rem;
        }
        .progress-blocks__eyebrow {
          font-family: var(--font-arcade);
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--pred-accent, #ffd166);
        }
        .progress-blocks__big {
          font-family: var(--font-display);
          font-size: 1.9rem;
          line-height: 1;
          color: var(--pred-accent, #ffd166);
        }
        .progress-blocks__meta {
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: rgba(255, 248, 231, 0.55);
        }
        .progress-blocks__hint {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: rgba(255, 248, 231, 0.75);
          max-width: 56ch;
          line-height: 1.5;
        }
        .progress-blocks__list {
          margin: 0; padding: 0; list-style: none;
          display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.6rem;
        }
        @media (max-width: 980px) {
          .progress-blocks__list { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 540px) {
          .progress-blocks__list { grid-template-columns: 1fr; }
        }
        .progress-block { margin: 0; }
        .progress-block__btn {
          width: 100%;
          padding: 0.58rem 0.72rem;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--r-md);
          display: grid;
          grid-template-columns: auto 1fr auto;
          column-gap: 0.55rem;
          row-gap: 3px;
          align-items: center;
          text-align: left;
          color: inherit;
          cursor: pointer;
          transition: background 160ms, border-color 160ms, transform 160ms;
        }
        .progress-block__btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.07);
          transform: translateY(-1px);
        }
        .progress-block__btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .progress-block.is-current .progress-block__btn {
          border-color: var(--pred-accent, #ffd166);
          background: rgba(255, 209, 102, 0.08);
        }
        .progress-block[data-status="done"] .progress-block__btn {
          border-color: rgba(110, 231, 183, 0.35);
        }
        .progress-block[data-status="locked"] .progress-block__btn {
          opacity: 0.5;
        }
        .progress-block__num {
          font-family: var(--font-arcade);
          font-size: 0.65rem;
          letter-spacing: 0.08em;
          color: var(--pred-accent, #ffd166);
        }
        .progress-block__label {
          font-family: var(--font-display);
          font-size: 0.96rem;
          line-height: 1;
          letter-spacing: 0.02em;
          text-transform: uppercase;
          color: #fff;
        }
        .progress-block__status {
          font-family: var(--font-mono);
          font-size: 0.64rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .progress-block__hint {
          grid-column: 1 / -1;
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: rgba(255, 248, 231, 0.55);
        }
        .progress-block__bar {
          grid-column: 1 / -1;
          height: 5px;
          border-radius: 3px;
          background: rgba(255, 255, 255, 0.06);
          overflow: hidden;
          position: relative;
        }
        .progress-block__fill {
          display: block;
          height: 100%;
          border-radius: 3px;
          transition: width 360ms var(--ease-out);
        }
      `}</style>
    </div>
  );
}
