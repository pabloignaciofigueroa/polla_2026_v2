import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { PARTICIPANTS_MOCK } from "@data/secplan/participants";
import { usePredictionStore } from "@stores/predictionStore";
import CharacterConfirmModal from "./CharacterConfirmModal";

type Participant = (typeof PARTICIPANTS_MOCK)[number];

function findStoredParticipant(participantId: string | null, characterId: string | null) {
  return PARTICIPANTS_MOCK.find((p) => p.id === participantId && p.characterId === characterId) ?? null;
}

export default function CharacterSelectIsland() {
  const { participantId, characterId, selectCharacter, isLocked } = usePredictionStore();

  const stored = useMemo(
    () => findStoredParticipant(participantId, characterId),
    [participantId, characterId],
  );

  const featured = useMemo(
    () => PARTICIPANTS_MOCK.find((p) => p.id === "p8") ?? PARTICIPANTS_MOCK[0] ?? null,
    [],
  );

  const [selected, setSelected] = useState<Participant | null>(() => stored ?? featured);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (stored) setSelected(stored);
  }, [stored]);

  const isStoredSelection = Boolean(
    stored && selected && stored.id === selected.id && stored.characterId === selected.characterId,
  );

  function pick(participant: Participant) {
    if (isLocked) return;
    setSelected(participant);
  }

  function openConfirm() {
    if (!selected || isLocked) return;
    setModalOpen(true);
  }

  function cancelConfirm() {
    setModalOpen(false);
  }

  function confirmAndGo() {
    if (!selected) return;
    selectCharacter(selected.characterId, selected.id);
    setModalOpen(false);
    window.setTimeout(() => {
      window.location.assign("/predicciones");
    }, 320);
  }

  function goToPredictions() {
    window.location.assign("/predicciones");
  }

  const ctaMode: "empty" | "confirm" | "goto" = !selected
    ? "empty"
    : isStoredSelection
      ? "goto"
      : "confirm";

  const heroClassName = [
    "fighter-hero",
    isStoredSelection ? "is-confirmed" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className="arcade-character-select" aria-label="Seleccion de personaje">
      <div className="fighter-stage">
        <aside
          className={heroClassName}
          style={{ "--player-color": selected?.color ?? "#ffd166" } as CSSProperties}
        >
          {selected && (
            <div className="fighter-hero__content" key={selected.id}>
              <div className="fighter-portrait">
                <div className="fighter-portrait__frame">
                  {selected.imagePath ? (
                    <img src={selected.imagePath} alt={selected.name} />
                  ) : (
                    <span>{selected.initials}</span>
                  )}
                </div>
              </div>
              <h2 className="fighter-hero__name">{selected.name}</h2>
            </div>
          )}

          <div className="fighter-actions">
            {ctaMode === "goto" ? (
              <button
                type="button"
                className="fighter-cta fighter-cta--goto"
                onClick={goToPredictions}
              >
                <span aria-hidden="true">▶</span>
                Ir a predicciones
              </button>
            ) : (
              <button
                type="button"
                className="fighter-cta fighter-cta--confirm"
                disabled={ctaMode === "empty" || isLocked}
                onClick={openConfirm}
              >
                <span aria-hidden="true">✓</span>
                {ctaMode === "empty" ? "Elige un jugador" : "Confirmar selección"}
              </button>
            )}
          </div>
        </aside>

        <section className="fighter-roster" aria-label="14 jugadores SECPLAN">
          <div className="fighter-grid" role="list">
            {PARTICIPANTS_MOCK.map((participant) => {
              const isSelected = selected?.id === participant.id;
              const isConfirmed = isStoredSelection && stored?.id === participant.id;

              return (
                <button
                  key={participant.id}
                  type="button"
                  className={`fighter-card${isSelected ? " is-selected" : ""}${isConfirmed ? " is-confirmed" : ""}`}
                  style={{ "--player-color": participant.color } as CSSProperties}
                  onClick={() => pick(participant)}
                  disabled={isLocked && !isConfirmed}
                  aria-pressed={isSelected}
                  title={participant.name}
                >
                  <span className="fighter-card__photo">
                    {participant.imagePath ? (
                      <img src={participant.imagePath} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <strong>{participant.initials}</strong>
                    )}
                  </span>
                  <span className="fighter-card__name">{participant.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <CharacterConfirmModal
        open={modalOpen}
        characterName={selected?.name ?? ""}
        onCancel={cancelConfirm}
        onConfirm={confirmAndGo}
      />
    </section>
  );
}
