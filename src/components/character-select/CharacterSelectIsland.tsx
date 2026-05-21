import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { PARTICIPANTS_MOCK } from "@data/secplan/participants";
import { CHARACTER_STATS } from "@data/secplan/characterStats";
import { usePredictionStore } from "@stores/predictionStore";

interface Props {
  onConfirm?: () => void;
}

type Participant = (typeof PARTICIPANTS_MOCK)[number];

function findStoredParticipant(participantId: string | null, characterId: string | null) {
  return PARTICIPANTS_MOCK.find((p) => p.id === participantId && p.characterId === characterId) ?? null;
}

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="fighter-stat" style={{ "--stat-value": `${value}%` } as CSSProperties}>
      <span>{label}</span>
      <strong>{value}</strong>
      <i aria-hidden="true" />
    </div>
  );
}

export default function CharacterSelectIsland({ onConfirm }: Props) {
  const { participantId, characterId, selectCharacter, isLocked } = usePredictionStore();
  const stored = useMemo(
    () => findStoredParticipant(participantId, characterId),
    [participantId, characterId],
  );
  const featured = useMemo(
    () => PARTICIPANTS_MOCK.find((p) => p.id === "p12") ?? PARTICIPANTS_MOCK[0] ?? null,
    [],
  );

  const [selected, setSelected] = useState<Participant | null>(() => stored ?? featured);
  const [confirmed, setConfirmed] = useState<Participant | null>(() => stored);

  const selectedStats = useMemo(
    () => CHARACTER_STATS.find((s) => s.characterId === selected?.characterId),
    [selected],
  );

  function pick(participant: Participant) {
    if (isLocked) return;
    setSelected(participant);
    setConfirmed((current) => (current?.id === participant.id ? current : null));
    selectCharacter(participant.characterId, participant.id);
  }

  function confirm() {
    if (!selected || isLocked) return;
    selectCharacter(selected.characterId, selected.id);
    setConfirmed(selected);
  }

  const isConfirmedSelection = Boolean(confirmed && selected && confirmed.id === selected.id);

  return (
    <section className="arcade-character-select" aria-label="Seleccion de personaje">
      <div className="fighter-stage">
        <aside
          className={`fighter-hero${isConfirmedSelection ? " is-confirmed" : ""}`}
          style={{ "--player-color": selected?.color ?? "#ffd166" } as CSSProperties}
        >
          <div className="fighter-hero__meta">
            <span>Player selected</span>
            <strong>{selected ? `P${selected.id.replace("p", "")}` : "P00"}</strong>
          </div>

          {selected ? (
            <div className="fighter-hero__content" key={selected.id}>
              <div className="fighter-portrait">
                <div className="fighter-portrait__frame">
                  {selected.imagePath ? (
                    <img src={selected.imagePath} alt={selected.name} />
                  ) : (
                    <span>{selected.initials}</span>
                  )}
                </div>
                {isConfirmedSelection && <span className="fighter-portrait__badge">Elegido</span>}
              </div>

              <div className="fighter-copy">
                <p className="fighter-copy__alias">{selected.alias}</p>
                <h2>{selected.name}</h2>
                <p>
                  Perfil SECPLAN listo para entrar a la cabina mundialera. Elige con calma,
                  confirma y bloquea tu identidad de juego.
                </p>

                {selectedStats && (
                  <div className="fighter-stats" aria-label="Estadisticas del personaje">
                    <StatBar label="Vel" value={selectedStats.speed} />
                    <StatBar label="Pot" value={selectedStats.power} />
                    <StatBar label="Suerte" value={selectedStats.luck} />
                    <StatBar label="Vis" value={selectedStats.vision} />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="fighter-empty">
              <strong>?</strong>
              <span>Escoge tu jugador</span>
            </div>
          )}

          <div className="fighter-actions">
            <button
              type="button"
              className="fighter-confirm"
              disabled={!selected || isLocked}
              onClick={confirm}
            >
              {!selected
                ? "Elige un jugador"
                : isConfirmedSelection
                  ? "Seleccion confirmada"
                  : "Confirmar seleccion"}
            </button>

            <button
              type="button"
              className="fighter-continue"
              disabled={!isConfirmedSelection}
              onClick={() => onConfirm?.()}
            >
              Continuar a predicciones
            </button>
          </div>
        </aside>

        <section className="fighter-roster" aria-label="14 jugadores SECPLAN">
          <header className="fighter-roster__header">
            <div>
              <span>Select your fighter</span>
              <h3>14 SECPLAN</h3>
            </div>
            <p>Navega, elige y confirma</p>
          </header>

          <div className="fighter-grid" role="list">
            {PARTICIPANTS_MOCK.map((participant) => {
              const isSelected = selected?.id === participant.id;
              const isConfirmed = confirmed?.id === participant.id;

              return (
                <button
                  key={participant.id}
                  type="button"
                  className={`fighter-card${isSelected ? " is-selected" : ""}${isConfirmed ? " is-confirmed" : ""}`}
                  style={{ "--player-color": participant.color } as CSSProperties}
                  onClick={() => pick(participant)}
                  disabled={isLocked}
                  aria-pressed={isSelected}
                  title={`${participant.name} - ${participant.alias}`}
                >
                  <span className="fighter-card__photo">
                    {participant.imagePath ? (
                      <img src={participant.imagePath} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <strong>{participant.initials}</strong>
                    )}
                  </span>
                  <span className="fighter-card__alias">{participant.alias}</span>
                  <span className="fighter-card__name">{participant.name}</span>
                  {isConfirmed && <span className="fighter-card__tag">Elegido</span>}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </section>
  );
}
