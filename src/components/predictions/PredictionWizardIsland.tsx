import { useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { GROUP_CODES, type GroupCode, getGroup } from "@data/worldcup/groups";
import { getMatchesByGroup, type MatchEntry } from "@data/worldcup/matches";
import { getTeam } from "@data/worldcup/teams";
import { PARTICIPANTS_MOCK } from "@data/secplan/participants";
import { randomFillBatch } from "@features/autofill/randomAutofill";
import { usePredictionStore } from "@stores/predictionStore";
import { useUIStore } from "@stores/uiStore";
import { playSound } from "@lib/audio/soundBank";

import GroupWinnersPicker from "./GroupWinnersPicker";
import GroupNavigator from "./GroupNavigator";
import ReviewPredictions from "./ReviewPredictions";
import RequestUnlockModal from "./RequestUnlockModal";
import LockConfirmModal from "./LockConfirmModal";

type Step = GroupCode | "review";

function clampScore(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(20, Math.round(n)));
}

function normalizeScoreInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 2);
}

function predictionStatus(
  prediction: ReturnType<typeof usePredictionStore.getState>["predictions"][string] | undefined,
  locked: boolean,
) {
  if (locked) return "confirmado";
  if (!prediction || prediction.homeScore === null || prediction.awayScore === null) return "pendiente";
  return prediction.source === "manual" ? "guardado" : "sugerido";
}

function MatchSelector({
  matches,
  predictions,
  locked,
}: {
  matches: MatchEntry[];
  predictions: ReturnType<typeof usePredictionStore.getState>["predictions"];
  locked: boolean;
}) {
  const setPrediction = usePredictionStore((s) => s.setPrediction);

  function updateQuickScore(
    match: MatchEntry,
    side: "home" | "away",
    value: string,
  ) {
    if (locked) return;
    const current = predictions[match.id];
    const parsed = value === "" ? null : clampScore(parseInt(value, 10));

    setPrediction({
      matchId: match.id,
      homeScore: side === "home" ? parsed : current?.homeScore ?? null,
      awayScore: side === "away" ? parsed : current?.awayScore ?? null,
      source: "manual",
    });
  }

  return (
    <div className="match-selector cabin__match-list">
      <div className="cabin__match-headers" aria-hidden="true">
        <span>Local</span>
        <span>Marcador</span>
        <span>Visitante</span>
      </div>
      {matches.map((match, idx) => {
        const home = getTeam(match.homeTeamId)!;
        const away = getTeam(match.awayTeamId)!;
        const prediction = predictions[match.id];
        const status = predictionStatus(predictions[match.id], locked);
        const filled = prediction?.homeScore !== null && prediction?.homeScore !== undefined
          && prediction?.awayScore !== null && prediction?.awayScore !== undefined;
        return (
          <div
            key={match.id}
            className="match-selector__item cabin__match"
            data-status={status}
            data-filled={filled}
          >
            <span className="cabin__match-num">{String(idx + 1).padStart(2, "0")}</span>
            <span className="cabin__match-team cabin__match-team--home">
              <img src={`/flags/${home.id}.png`} alt="" />
              <strong>{home.shortName}</strong>
            </span>
            <div className="match-selector__quick-score cabin__match-score" aria-label={`Marcador ${home.name} versus ${away.name}`}>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="–"
                value={prediction?.homeScore ?? ""}
                disabled={locked}
                onChange={(event) => updateQuickScore(match, "home", normalizeScoreInput(event.currentTarget.value))}
                aria-label={`Goles ${home.name}`}
              />
              <span>:</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="–"
                value={prediction?.awayScore ?? ""}
                disabled={locked}
                onChange={(event) => updateQuickScore(match, "away", normalizeScoreInput(event.currentTarget.value))}
                aria-label={`Goles ${away.name}`}
              />
            </div>
            <span className="cabin__match-team cabin__match-team--away">
              <strong>{away.shortName}</strong>
              <img src={`/flags/${away.id}.png`} alt="" />
            </span>
            <span className="cabin__match-check" aria-hidden="true">
              {filled ? "✓" : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function PredictionWizardIsland() {
  const characterId = usePredictionStore((s) => s.characterId);
  const participantId = usePredictionStore((s) => s.participantId);
  const locked = usePredictionStore((s) => s.isLocked);
  const confirmedAt = usePredictionStore((s) => s.confirmedAt);
  const confirmAll = usePredictionStore((s) => s.confirmAll);
  const filledCount = usePredictionStore((s) => s.filledCount);
  const predictions = usePredictionStore((s) => s.predictions);
  const groupPredictions = usePredictionStore((s) => s.groupPredictions);
  const setMany = usePredictionStore((s) => s.setManyPredictions);
  const setGroupPrediction = usePredictionStore((s) => s.setGroupPrediction);

  const [step, setStep] = useState<Step>("A");
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const toast = useUIStore((s) => s.pushToast);

  const currentParticipant = useMemo(
    () => PARTICIPANTS_MOCK.find((p) => p.id === participantId && p.characterId === characterId) ?? null,
    [characterId, participantId],
  );

  const groupCode = step === "review" ? null : step;
  const group = groupCode ? getGroup(groupCode) : null;
  const matches = groupCode ? getMatchesByGroup(groupCode) : [];

  const totalMatches = useMemo(
    () => GROUP_CODES.reduce((acc, g) => acc + getMatchesByGroup(g).length, 0),
    [],
  );
  const filled = filledCount();
  const winnersFilled = GROUP_CODES.filter((g) => {
    const gp = groupPredictions[g];
    return gp?.firstPlaceTeamId && gp?.secondPlaceTeamId;
  }).length;
  const allPredicted = filled === totalMatches && winnersFilled === GROUP_CODES.length;

  const filledInGroup = matches.filter((m) => {
    const p = predictions[m.id];
    return p && p.homeScore !== null && p.awayScore !== null;
  }).length;

  const groupTeamNames = group
    ? group.teamIds.map((id) => getTeam(id)?.name ?? "").filter(Boolean)
    : [];

  const nextStepLabel = useMemo(() => {
    if (step === "review") return "";
    const idx = GROUP_CODES.indexOf(step as GroupCode);
    if (idx === -1) return "";
    if (idx === GROUP_CODES.length - 1) return "Revisar cartón";
    return `Siguiente grupo (${GROUP_CODES[idx + 1]})`;
  }, [step]);

  function setGroupStep(next: GroupCode | "review") {
    setStep(next);
  }

  function goNext() {
    if (step === "review") return;
    const idx = GROUP_CODES.indexOf(step as GroupCode);
    if (idx < GROUP_CODES.length - 1) setGroupStep(GROUP_CODES[idx + 1]!);
    else setStep("review");
    playSound("click");
  }

  function goPrev() {
    if (step === "review") {
      setGroupStep(GROUP_CODES[GROUP_CODES.length - 1]!);
      return;
    }
    const idx = GROUP_CODES.indexOf(step as GroupCode);
    if (idx > 0) setGroupStep(GROUP_CODES[idx - 1]!);
    playSound("click");
  }

  function applyGroupRandom() {
    if (!groupCode || locked) return;
    setMany(
      randomFillBatch(matches).map((s) => ({
        matchId: s.matchId,
        homeScore: s.homeScore,
        awayScore: s.awayScore,
        source: "random",
      })),
    );
    if (group) {
      const shuffled = [...group.teamIds].sort(() => Math.random() - 0.5);
      setGroupPrediction({
        groupCode,
        firstPlaceTeamId: shuffled[0] ?? null,
        secondPlaceTeamId: shuffled[1] ?? null,
      });
    }
    toast("info", `Resultados random aplicados al grupo ${groupCode}`);
    playSound("scorePick");
  }

  function fireConfetti() {
    const duration = 1800;
    const end = Date.now() + duration;
    (function frame() {
      confetti({ particleCount: 4, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors: ["#ffd166", "#ff7a1a", "#6ee7b7", "#00e5ff"] });
      confetti({ particleCount: 4, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors: ["#ffd166", "#ff7a1a", "#6ee7b7", "#00e5ff"] });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  function handleConfirm() {
    if (!allPredicted) {
      toast("warning", `Te faltan ${totalMatches - filled} marcadores`);
      return;
    }
    setLockModalOpen(false);
    confirmAll();
    playSound("lockIn");
    fireConfetti();
    toast("success", "Listo. Tus predicciones quedaron bloqueadas. Ahora puedes ver las de los demás.");
    setTimeout(() => window.location.assign("/estadisticas"), 1600);
  }

  if (!currentParticipant) {
    return (
      <section className="lock-notice prediction-entry-gate" aria-live="polite">
        <div className="lock-notice__icon" aria-hidden="true">01</div>
        <h2 className="lock-notice__title">Primero elige tu jugador para entrar a la cancha.</h2>
        <p className="lock-notice__text">
          Tu personaje es la ficha mundialera que acompaña todas tus predicciones.
        </p>
        <div className="lock-notice__actions" style={{ display: "flex", gap: "var(--sp-3)", flexWrap: "wrap", justifyContent: "center" }}>
          <a href="/personaje" className="lock-notice__link">Elegir jugador</a>
        </div>
      </section>
    );
  }

  if (locked && confirmedAt) {
    return (
      <div className="lock-notice">
        <div className="lock-notice__icon" aria-hidden="true">🔒</div>
        <h2 className="lock-notice__title">Tus predicciones ya están en juego.</h2>
        <p className="lock-notice__text">
          Bloqueaste el {new Date(confirmedAt).toLocaleString("es-CL")}.<br />
          Ahora puedes entrar a Estadísticas y comparar tu olfato mundialero.
        </p>
        <div className="lock-notice__actions" style={{ display: "flex", gap: "var(--sp-3)", flexWrap: "wrap", justifyContent: "center" }}>
          <a href="/estadisticas" className="lock-notice__link">▶ Ir a Estadísticas</a>
          <a href="/partido-fecha" className="lock-notice__link lock-notice__link--ghost">Partido de la fecha</a>
        </div>
        <RequestUnlockModal />
      </div>
    );
  }

  return (
    <section className="view-predicciones__cabin" aria-label="Cabina de predicciones">
      <header className="cabin__topbar">
        <div className="cabin__player">
          {currentParticipant.imagePath ? (
            <img src={currentParticipant.imagePath} alt={currentParticipant.name} />
          ) : (
            <span className="cabin__player-initials" aria-hidden="true">
              {currentParticipant.initials}
            </span>
          )}
          <div className="cabin__player-meta">
            <strong>{currentParticipant.name.toUpperCase()}</strong>
            <small>
              <span className="cabin__player-dot" aria-hidden="true" />
              Jugador activo
            </small>
          </div>
        </div>
      </header>

      <GroupNavigator current={step} onChange={setGroupStep} />

      {step !== "review" && group && (
        <div className="cabin__layout">
          <section className="cabin__matches">
            <div className="cabin__group-header">
              <span className="cabin__group-bar" aria-hidden="true" />
              <div>
                <h2>Grupo {step}</h2>
                <p>
                  {groupTeamNames.map((name, i) => (
                    <span key={name}>
                      {i > 0 && <span aria-hidden="true"> · </span>}
                      <img
                        src={`/flags/${group.teamIds[i]}.png`}
                        alt=""
                        className="cabin__group-flag"
                      />
                      {name}
                    </span>
                  ))}
                </p>
              </div>
            </div>

            <MatchSelector
              matches={matches}
              predictions={predictions}
              locked={locked}
            />
          </section>

          <aside className="cabin__qualified" aria-label="Clasificados del grupo">
            <header className="cabin__qualified-header">
              <span className="cabin__qualified-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9h12V5H6v4Z" />
                  <path d="M6 9c0 4 2 7 6 7s6-3 6-7" />
                  <path d="M4 5h2v4a3 3 0 0 1-3-3" />
                  <path d="M20 5h-2v4a3 3 0 0 0 3-3" />
                  <path d="M10 16v3h4v-3" />
                  <path d="M8 22h8" />
                </svg>
              </span>
              <h3>Clasificados</h3>
            </header>

            <GroupWinnersPicker groupCode={step} />

            <button
              type="button"
              className="cabin__random"
              onClick={applyGroupRandom}
              disabled={locked}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
                <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" />
                <circle cx="12" cy="12" r="1.2" fill="currentColor" />
                <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" />
                <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
              </svg>
              Resultados random
            </button>

            <p className="cabin__random-hint">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v.01" />
                <path d="M11 12h1v4h1" />
              </svg>
              Puedes cambiar cualquier resultado manualmente.
            </p>
          </aside>
        </div>
      )}

      {step === "review" && (
        <section className="cabin-review">
          <ReviewPredictions />
          <div className="cabin-review__footer">
            <button
              type="button"
              className="cabin__btn cabin__btn--ghost"
              onClick={() => setGroupStep(GROUP_CODES[GROUP_CODES.length - 1]!)}
            >
              ← Volver a editar
            </button>
            <button
              type="button"
              className="cabin__btn cabin__btn--primary cabin__btn--danger"
              onClick={() => setLockModalOpen(true)}
              disabled={!allPredicted}
              title={
                !allPredicted
                  ? "Completa todos los marcadores y clasificados antes de confirmar"
                  : "Bloquear predicciones"
              }
            >
              Confirmar y bloquear
            </button>
          </div>
        </section>
      )}

      {step !== "review" && (
        <footer className="cabin__footer">
          <button type="button" className="cabin__btn cabin__btn--ghost" onClick={goPrev}>
            <span aria-hidden="true">←</span> Atrás
          </button>
          <span className="cabin__status">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="m4 12 5.5 5L20 7" />
            </svg>
            Grupo {step} · {filledInGroup}/{matches.length} partidos completos
          </span>
          <button
            type="button"
            className="cabin__btn cabin__btn--primary"
            onClick={goNext}
            disabled={locked}
          >
            <span className="cabin__btn-main">Guardar y seguir</span>
            {nextStepLabel && <span className="cabin__btn-sub">{nextStepLabel}</span>}
            <span aria-hidden="true">→</span>
          </button>
        </footer>
      )}

      <LockConfirmModal
        open={lockModalOpen}
        onCancel={() => setLockModalOpen(false)}
        onConfirm={handleConfirm}
      />
    </section>
  );
}
