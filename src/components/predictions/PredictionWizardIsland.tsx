import { useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { GROUP_CODES, type GroupCode, getGroup } from "@data/worldcup/groups";
import { getMatchesByGroup, type MatchEntry } from "@data/worldcup/matches";
import { getStadium } from "@data/worldcup/stadiums";
import { getTeam } from "@data/worldcup/teams";
import { getTeamInfo } from "@data/worldcup/teamInfo";
import { getMatchInsight } from "@data/worldcup/matchInsights";
import { PARTICIPANTS_MOCK } from "@data/secplan/participants";
import { randomFillBatch, randomScoreForMatch } from "@features/autofill/randomAutofill";
import { probabilityFillBatch, probabilityScoreForMatch } from "@features/autofill/probabilityAutofill";
import { usePredictionStore } from "@stores/predictionStore";
import { useUIStore } from "@stores/uiStore";
import { playSound } from "@lib/audio/soundBank";

import CharacterSelectIsland from "@components/character-select/CharacterSelectIsland";
import GroupWinnersPicker from "./GroupWinnersPicker";
import GroupNavigator from "./GroupNavigator";
import ReviewPredictions from "./ReviewPredictions";
import ProgressBlocks from "./ProgressBlocks";
import RequestUnlockModal from "./RequestUnlockModal";

type Step = "character" | GroupCode | "review";

function clampScore(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(20, Math.round(n)));
}

function normalizeScoreInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 2);
}

function formatDateTime(match: MatchEntry) {
  const date = new Date(match.kickoffAt);
  return {
    date: date.toLocaleDateString("es-CL", { weekday: "short", day: "numeric", month: "short" }),
    time: date.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" }),
  };
}

function predictionStatus(
  prediction: ReturnType<typeof usePredictionStore.getState>["predictions"][string] | undefined,
  locked: boolean,
) {
  if (locked) return "confirmado";
  if (!prediction || prediction.homeScore === null || prediction.awayScore === null) return "pendiente";
  return prediction.source === "manual" ? "guardado" : "sugerido";
}

function MatchContextPanel({ match }: { match: MatchEntry | null }) {
  if (!match) {
    return (
      <aside className="match-context match-context--empty">
        <div className="match-context__pulse"></div>
        <p className="match-context__eyebrow">cabina de prediccion</p>
        <h2>Selecciona un partido</h2>
        <p>
          Elige un cruce de la lista para ver informacion clave antes de hacer tu prediccion.
        </p>
      </aside>
    );
  }

  const home = getTeam(match.homeTeamId)!;
  const away = getTeam(match.awayTeamId)!;
  const homeInfo = getTeamInfo(home.id);
  const awayInfo = getTeamInfo(away.id);
  const insight = getMatchInsight(match);
  const stadium = getStadium(match.venueId);
  const dateTime = formatDateTime(match);

  return (
    <aside className="match-context" key={match.id}>
      <div className="match-context__topline">
        <span>Grupo {match.groupCode}</span>
        <span>{insight.tone}</span>
      </div>

      <div className="match-context__versus">
        <div>
          <img src={`/flags/${home.id}.png`} alt="" />
          <strong>{home.name}</strong>
        </div>
        <span>VS</span>
        <div>
          <img src={`/flags/${away.id}.png`} alt="" />
          <strong>{away.name}</strong>
        </div>
      </div>

      <div className="match-context__facts">
        <span>{dateTime.date}</span>
        <span>{dateTime.time} hrs</span>
        <span>{stadium ? `${stadium.name} · ${stadium.city}` : "Sede por confirmar"}</span>
      </div>

      <div className="match-context__analysis">
        <p>{insight.summary}</p>
      </div>

      <div className="match-context__teams">
        {[{ team: home, info: homeInfo }, { team: away, info: awayInfo }].map(({ team, info }) => (
          <section key={team.id}>
            <h3>{team.shortName}</h3>
            <dl>
              <div><dt>DT</dt><dd>{info.coach}</dd></div>
              <div><dt>Jugadores clave</dt><dd>{info.keyPlayers.join(", ")}</dd></div>
              <div><dt>Alineacion</dt><dd>{info.probableLineup.join(", ")}</dd></div>
              <div><dt>Estado</dt><dd>{info.status}</dd></div>
            </dl>
            <p>{info.style}</p>
          </section>
        ))}
      </div>

      <ul className="match-context__notes">
        {insight.notes.map((note) => <li key={note}>{note}</li>)}
      </ul>
    </aside>
  );
}

function MatchSelector({
  matches,
  selectedMatchId,
  onSelect,
  predictions,
  locked,
}: {
  matches: MatchEntry[];
  selectedMatchId: string | null;
  onSelect: (matchId: string) => void;
  predictions: ReturnType<typeof usePredictionStore.getState>["predictions"];
  locked: boolean;
}) {
  const setPrediction = usePredictionStore((s) => s.setPrediction);
  const toast = useUIStore((s) => s.pushToast);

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
    <div className="match-selector">
      {matches.map((match) => {
        const home = getTeam(match.homeTeamId)!;
        const away = getTeam(match.awayTeamId)!;
        const prediction = predictions[match.id];
        const status = predictionStatus(predictions[match.id], locked);
        return (
          <div
            key={match.id}
            className="match-selector__item"
            data-active={selectedMatchId === match.id}
            data-status={status}
          >
            <button
              type="button"
              className="match-selector__details"
              onClick={() => {
                onSelect(match.id);
                playSound("hover", { volume: 0.35 });
              }}
            >
              <span className="match-selector__teams">
                <img src={`/flags/${home.id}.png`} alt="" />
                <strong>{home.shortName}</strong>
                <em>vs</em>
                <strong>{away.shortName}</strong>
                <img src={`/flags/${away.id}.png`} alt="" />
              </span>
              <span className="match-selector__details-label">Detalles</span>
            </button>

            <div className="match-selector__quick-score" aria-label={`Marcador ${home.name} versus ${away.name}`}>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="-"
                value={prediction?.homeScore ?? ""}
                disabled={locked}
                onFocus={() => onSelect(match.id)}
                onChange={(event) => updateQuickScore(match, "home", normalizeScoreInput(event.currentTarget.value))}
                onBlur={() => {
                  if (!locked && predictions[match.id]?.homeScore !== null && predictions[match.id]?.awayScore !== null) {
                    toast("success", "Prediccion guardada");
                  }
                }}
                aria-label={`Goles ${home.name}`}
              />
              <span>:</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="-"
                value={prediction?.awayScore ?? ""}
                disabled={locked}
                onFocus={() => onSelect(match.id)}
                onChange={(event) => updateQuickScore(match, "away", normalizeScoreInput(event.currentTarget.value))}
                onBlur={() => {
                  if (!locked && predictions[match.id]?.homeScore !== null && predictions[match.id]?.awayScore !== null) {
                    toast("success", "Prediccion guardada");
                  }
                }}
                aria-label={`Goles ${away.name}`}
              />
            </div>

            <span className="match-selector__status">{status}</span>
          </div>
        );
      })}
    </div>
  );
}

function SingleMatchPredictionPanel({ match }: { match: MatchEntry | null }) {
  const locked = usePredictionStore((s) => s.isLocked);
  const stored = usePredictionStore((s) => (match ? s.predictions[match.id] : undefined));
  const setPrediction = usePredictionStore((s) => s.setPrediction);
  const toast = useUIStore((s) => s.pushToast);
  const [homeScore, setHomeScore] = useState("");
  const [awayScore, setAwayScore] = useState("");

  useEffect(() => {
    setHomeScore(stored?.homeScore?.toString() ?? "");
    setAwayScore(stored?.awayScore?.toString() ?? "");
  }, [match?.id, stored?.homeScore, stored?.awayScore]);

  if (!match) {
    return (
      <div className="prediction-panel prediction-panel--empty">
        <h3>Marcador pendiente</h3>
        <p>Selecciona un partido de este grupo para activar la cabina de prediccion.</p>
      </div>
    );
  }

  const home = getTeam(match.homeTeamId)!;
  const away = getTeam(match.awayTeamId)!;
  const status = predictionStatus(stored, locked);

  function commit(rawH = homeScore, rawA = awayScore, source: "manual" | "random" | "probability" = "manual") {
    if (locked || !match) return;
    const h = rawH === "" ? null : clampScore(parseInt(rawH, 10));
    const a = rawA === "" ? null : clampScore(parseInt(rawA, 10));
    setPrediction({ matchId: match.id, homeScore: h, awayScore: a, source });
  }

  function applyRandom() {
    const suggestion = randomScoreForMatch(match);
    setHomeScore(String(suggestion.homeScore));
    setAwayScore(String(suggestion.awayScore));
    commit(String(suggestion.homeScore), String(suggestion.awayScore), "random");
    toast("info", "Resultado random aplicado");
    playSound("scorePick");
  }

  function applyProbability() {
    const suggestion = probabilityScoreForMatch(match);
    setHomeScore(String(suggestion.homeScore));
    setAwayScore(String(suggestion.awayScore));
    commit(String(suggestion.homeScore), String(suggestion.awayScore), "probability");
    toast("info", "Sugerencia estadistica aplicada");
    playSound("scorePick");
  }

  function save() {
    commit();
    toast("success", "Prediccion guardada");
    playSound("confirm", { volume: 0.45 });
  }

  return (
    <div className="prediction-panel" key={match.id}>
      <div className="prediction-panel__status" data-status={status}>{status}</div>
      <div className="prediction-panel__scoreboard">
        <div>
          <img src={`/flags/${home.id}.png`} alt="" />
          <span>{home.shortName}</span>
        </div>
        <div className="prediction-panel__inputs">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="-"
            value={homeScore}
            disabled={locked}
            onChange={(event) => {
              const value = normalizeScoreInput(event.currentTarget.value);
              setHomeScore(value);
              commit(value, awayScore);
            }}
            aria-label={`Goles ${home.name}`}
          />
          <strong>:</strong>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="-"
            value={awayScore}
            disabled={locked}
            onChange={(event) => {
              const value = normalizeScoreInput(event.currentTarget.value);
              setAwayScore(value);
              commit(homeScore, value);
            }}
            aria-label={`Goles ${away.name}`}
          />
        </div>
        <div>
          <img src={`/flags/${away.id}.png`} alt="" />
          <span>{away.shortName}</span>
        </div>
      </div>

      <div className="prediction-panel__actions">
        <button type="button" className="autofill-btn autofill-btn--stat" onClick={save} disabled={locked}>
          Guardar prediccion
        </button>
        <button type="button" className="autofill-btn" onClick={applyProbability} disabled={locked}>
          Autocompletar sugerido
        </button>
        <button type="button" className="autofill-btn" onClick={applyRandom} disabled={locked}>
          Resultado random
        </button>
      </div>
    </div>
  );
}

function PredictionStatusPanel({
  step,
  filled,
  totalMatches,
  winnersFilled,
  totalGroups,
  selectedMatch,
  locked,
  allPredicted,
}: {
  step: GroupCode;
  filled: number;
  totalMatches: number;
  winnersFilled: number;
  totalGroups: number;
  selectedMatch: MatchEntry | null;
  locked: boolean;
  allPredicted: boolean;
}) {
  const missingMatches = Math.max(0, totalMatches - filled);
  const missingGroups = Math.max(0, totalGroups - winnersFilled);
  const selectedInfo = selectedMatch ? formatDateTime(selectedMatch) : null;
  const stadium = selectedMatch ? getStadium(selectedMatch.venueId) : null;
  const insight = selectedMatch ? getMatchInsight(selectedMatch) : null;

  return (
    <aside className="prediction-sidecar" aria-label="Estado de predicciones">
      <section className="prediction-sidecar__card prediction-sidecar__card--status">
        <span className="prediction-sidecar__eyebrow">Estado</span>
        <h3>{locked ? "Bloqueado" : allPredicted ? "Listo para bloquear" : "En progreso"}</h3>
        <p>
          Grupo {step}. Te faltan {missingMatches} marcadores y {missingGroups} grupos por clasificar.
        </p>
      </section>

      <section className="prediction-sidecar__card">
        <span className="prediction-sidecar__eyebrow">Checklist</span>
        <ul className="prediction-checklist">
          <li data-done={filled > 0}>Completar marcadores</li>
          <li data-done={winnersFilled > 0}>Elegir 1° y 2°</li>
          <li data-done={allPredicted}>Confirmar cartón</li>
        </ul>
      </section>

      <section className="prediction-sidecar__card prediction-sidecar__card--warning">
        <span className="prediction-sidecar__eyebrow">Ojo</span>
        <strong>Una vez bloqueas, no editas.</strong>
        <p>Si te equivocas, tendrás que pedir desbloqueo al admin por escrito.</p>
      </section>

      <section className="prediction-sidecar__card">
        <span className="prediction-sidecar__eyebrow">Partido seleccionado</span>
        {selectedMatch && selectedInfo && insight ? (
          <div className="prediction-sidecar__match">
            <strong>{insight.tone}</strong>
            <span>{selectedInfo.date} · {selectedInfo.time}</span>
            <span>{stadium ? `${stadium.name}, ${stadium.city}` : "Sede por confirmar"}</span>
          </div>
        ) : (
          <p>Elige un partido para ver fecha, sede y contexto sin salir del flujo.</p>
        )}
      </section>
    </aside>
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

  const [step, setStep] = useState<Step>(characterId ? "A" : "character");
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [isChangingCharacter, setIsChangingCharacter] = useState(false);
  const toast = useUIStore((s) => s.pushToast);

  useEffect(() => {
    if (characterId && step === "character" && !isChangingCharacter) setStep("A");
  }, [characterId, isChangingCharacter, step]);

  const currentParticipant = useMemo(
    () => PARTICIPANTS_MOCK.find((p) => p.id === participantId || p.characterId === characterId) ?? null,
    [characterId, participantId],
  );

  const groupCode = step === "character" || step === "review" ? null : step;
  const group = groupCode ? getGroup(groupCode) : null;
  const matches = groupCode ? getMatchesByGroup(groupCode) : [];
  const selectedMatch = matches.find((m) => m.id === selectedMatchId) ?? null;

  const totalMatches = useMemo(
    () => GROUP_CODES.reduce((acc, g) => acc + getMatchesByGroup(g).length, 0),
    [],
  );
  const filled = filledCount();
  const winnersFilled = GROUP_CODES.filter((g) => {
    const gp = groupPredictions[g];
    return gp?.firstPlaceTeamId && gp?.secondPlaceTeamId;
  }).length;
  const allPredicted = filled === totalMatches;

  function setGroupStep(next: GroupCode | "review") {
    setStep(next);
    setSelectedMatchId(null);
  }

  function goNext() {
    if (step === "character") {
      setIsChangingCharacter(false);
      setStep("A");
      return;
    }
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
    if (step === "character") return;
    const idx = GROUP_CODES.indexOf(step as GroupCode);
    if (idx > 0) setGroupStep(GROUP_CODES[idx - 1]!);
    else setStep("character");
    playSound("click");
  }

  function applyGroupRandom() {
    if (!groupCode || locked) return;
    setMany(randomFillBatch(matches).map((s) => ({ matchId: s.matchId, homeScore: s.homeScore, awayScore: s.awayScore, source: "random" })));
    toast("info", `Random aplicado al grupo ${groupCode}`);
  }

  function applyGroupProbability() {
    if (!groupCode || locked) return;
    setMany(probabilityFillBatch(matches).map((s) => ({ matchId: s.matchId, homeScore: s.homeScore, awayScore: s.awayScore, source: "probability" })));
    toast("info", `Sugerencias aplicadas al grupo ${groupCode}`);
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
    confirmAll();
    playSound("lockIn");
    fireConfetti();
    toast("success", "Listo. Tus predicciones quedaron bloqueadas. Ahora puedes ver las de los demás.");
    setTimeout(() => window.location.assign("/estadisticas"), 1600);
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
        {/* F08 — Solicitud de desbloqueo via admin */}
        <RequestUnlockModal />
      </div>
    );
  }

  if (step === "character") {
    return (
      <div className="wizard wizard--character-screen">
        <CharacterSelectIsland onConfirm={goNext} />
      </div>
    );
  }

  return (
    <div className="wizard wizard--cockpit">
      {/* F03 — Barra de progreso por bloques. Visible siempre en cabina. */}
      <ProgressBlocks step={step} onStepChange={setGroupStep} />

      <div className="wizard__header">
        <div className="wizard__group-label">
          {step !== "review" ? (
            <>
              <span className="wizard__group-letter">{step}</span>
              <div>
                <div className="wizard__group-title">Grupo {step}</div>
                <div className="wizard__group-meta">{filled}/{totalMatches} marcadores guardados</div>
              </div>
            </>
          ) : (
            <div>
              <div className="wizard__group-title">Revisar y confirmar</div>
              <div className="wizard__group-meta">{filled}/{totalMatches} marcadores</div>
            </div>
          )}
        </div>
        <GroupNavigator current={step} onChange={setGroupStep} />
        {currentParticipant && (
          <div className="wizard__player-card">
            {currentParticipant.imagePath ? (
              <img src={currentParticipant.imagePath} alt="" loading="lazy" decoding="async" />
            ) : (
              <span>{currentParticipant.initials}</span>
            )}
            <div>
              <strong>{currentParticipant.name}</strong>
              <small>{currentParticipant.alias}</small>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsChangingCharacter(true);
                setStep("character");
                playSound("click");
              }}
              disabled={locked}
            >
              Cambiar
            </button>
          </div>
        )}
      </div>

      {step !== "review" && group && (
        <>
          <div className="predictions-layout">
            <section className="prediction-workbench">
              <div className="prediction-workbench__toolbar">
                <span>Partidos del grupo {step}</span>
                <div>
                  <button type="button" className="autofill-btn" onClick={applyGroupRandom} disabled={locked}>Random grupo</button>
                  <button type="button" className="autofill-btn autofill-btn--stat" onClick={applyGroupProbability} disabled={locked}>Sugerir grupo</button>
                </div>
              </div>
              <MatchSelector
                matches={matches}
                selectedMatchId={selectedMatchId}
                onSelect={setSelectedMatchId}
                predictions={predictions}
                locked={locked}
              />
              <SingleMatchPredictionPanel match={selectedMatch} />
              <details className="match-context-mobile">
                <summary>Ver datos del partido</summary>
                <MatchContextPanel match={selectedMatch} />
              </details>
              <GroupWinnersPicker groupCode={step} />
            </section>
            <PredictionStatusPanel
              step={step as GroupCode}
              filled={filled}
              totalMatches={totalMatches}
              winnersFilled={winnersFilled}
              totalGroups={GROUP_CODES.length}
              selectedMatch={selectedMatch}
              locked={locked}
              allPredicted={allPredicted}
            />
          </div>
        </>
      )}

      {step === "review" && <ReviewPredictions />}

      <div className="wizard__footer">
        <div style={{ display: "flex", gap: "var(--sp-2)" }}>
          <button type="button" className="autofill-btn" onClick={goPrev}>Atras</button>
          {step !== "review" && <button type="button" className="autofill-btn" onClick={goNext}>Siguiente</button>}
        </div>
        <div className="wizard__progress">Progreso <strong>{filled}/{totalMatches}</strong></div>
        <button
          type="button"
          className="wizard__cta"
          disabled={!allPredicted}
          onClick={handleConfirm}
          title={!allPredicted ? "Completa todos los marcadores antes de confirmar" : "Bloquear predicciones"}
        >
          Confirmar y bloquear
        </button>
      </div>
    </div>
  );
}
