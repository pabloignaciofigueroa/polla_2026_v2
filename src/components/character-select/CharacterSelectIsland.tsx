import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { PARTICIPANTS_MOCK } from "@data/secplan/participants";
import { CHARACTER_STATS } from "@data/secplan/characterStats";
import { usePredictionStore } from "@stores/predictionStore";

interface Props {
  onConfirm?: () => void;
}

type Participant = (typeof PARTICIPANTS_MOCK)[number];

export default function CharacterSelectIsland({ onConfirm }: Props) {
  const { participantId, characterId, selectCharacter, isLocked } = usePredictionStore();
  const [selected, setSelected] = useState<Participant | null>(() =>
    PARTICIPANTS_MOCK.find((p) => p.id === participantId && p.characterId === characterId) ?? null,
  );
  const [confirmed, setConfirmed] = useState<Participant | null>(() =>
    PARTICIPANTS_MOCK.find((p) => p.id === participantId && p.characterId === characterId) ?? null,
  );

  const selectedStats = useMemo(
    () => CHARACTER_STATS.find((s) => s.characterId === selected?.characterId),
    [selected],
  );

  function pick(participant: Participant) {
    if (isLocked) return;
    setSelected(participant);
    selectCharacter(participant.characterId, participant.id);
  }

  function confirm() {
    if (!selected) return;
    setConfirmed(selected);
  }

  return (
    <section className="arcade-character-select" aria-label="Seleccion de personaje">
      <div className="arcade-select-layout">
        <aside className={`selected-character-panel${confirmed ? " confirmed-flash" : ""}`}>
          {selected ? (
            <div className="selected-character-content" key={selected.id}>
              <div className="selected-character-art" style={{ "--player-color": selected.color } as CSSProperties}>
                {selected.imagePath ? (
                  <img className="selected-character-image" src={selected.imagePath} alt="" />
                ) : (
                  <span className="selected-character-placeholder">{selected.initials}</span>
                )}
              </div>
              <div className="selected-character-info">
                <p className="selected-character-team">{selected.alias}</p>
                <h3 className="selected-character-name">{selected.name}</h3>
                <p className="selected-character-description">
                  Perfil arcade SECPLAN listo para jugar la Polla Mundialera.
                </p>
                {selectedStats && (
                  <div className="selected-character-stats" aria-label="Estadisticas">
                    <span>VEL <strong>{selectedStats.speed}</strong></span>
                    <span>VIS <strong>{selectedStats.vision}</strong></span>
                    <span>SUERTE <strong>{selectedStats.luck}</strong></span>
                  </div>
                )}
                {confirmed && confirmed.id === selected.id && (
                  <p className="selected-character-confirmed">Jugador confirmado. Ya puedes continuar.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="selected-character-empty">
              <span className="selected-character-question">?</span>
              <h3>Selecciona tu jugador</h3>
              <p>Escoge un jugador desde la grilla.</p>
            </div>
          )}

          <div className="selected-character-actions">
            <button
              type="button"
              className="confirm-character-button"
              disabled={!selected || isLocked}
              onClick={confirm}
            >
              {!selected ? "Elige un jugador" : confirmed?.id === selected.id ? "Seleccion confirmada" : "Confirmar seleccion"}
            </button>
            {confirmed && (
              <button type="button" className="continue-character-button" onClick={() => onConfirm?.()}>
                Continuar a predicciones
              </button>
            )}
          </div>
        </aside>

        <div className="character-grid-panel">
          <div className="character-grid" role="list" aria-label="Personajes disponibles">
            {PARTICIPANTS_MOCK.map((participant) => {
              const isSelected = selected?.id === participant.id;
              const isConfirmed = confirmed?.id === participant.id;

              return (
                <button
                  key={participant.id}
                  type="button"
                  className={`character-card${isSelected ? " is-selected" : ""}${isConfirmed ? " is-confirmed" : ""}`}
                  onClick={() => pick(participant)}
                  disabled={isLocked}
                  title={`${participant.name} - ${participant.alias}`}
                  style={{ "--player-color": participant.color } as CSSProperties}
                >
                  {participant.imagePath ? (
                    <img src={participant.imagePath} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <span>{participant.initials}</span>
                  )}
                  <span className="character-card__overlay">{participant.name}</span>
                  {isSelected && <span className="character-card__tag">Selected</span>}
                  {isConfirmed && <span className="character-card__check">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .arcade-character-select {
          width: 100%;
          padding: clamp(0.5rem, 2vw, 1.5rem) clamp(1rem, 3vw, 2rem) clamp(1.25rem, 4vw, 3rem);
          color: white;
        }
        .view-character-select .view-predicciones__inner {
          max-width: 1440px;
          gap: var(--sp-4);
        }
        .arcade-select-layout {
          display: grid;
          grid-template-columns: minmax(420px, 1.05fr) minmax(560px, 1fr);
          gap: clamp(1.5rem, 3vw, 2.5rem);
          align-items: stretch;
          max-width: 1400px;
          margin: 0 auto;
        }
        /* F04 — Fuera velos negros pesados. Panel del protagonista respira
           el background; sólo un blur sutil + borde dorado. */
        .selected-character-panel {
          min-height: 560px;
          border: 1px solid rgba(255, 209, 102, 0.18);
          border-radius: var(--r-lg);
          background:
            radial-gradient(80% 60% at 50% 90%, var(--player-color, rgba(255,209,102,.18)) 0%, transparent 70%),
            linear-gradient(180deg, rgba(255,255,255,0.025), rgba(255,255,255,0.005));
          padding: clamp(1.25rem, 3vw, 2rem);
          position: relative;
          overflow: hidden;
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.35);
          display: flex;
          flex-direction: column;
        }
        /* Glow lateral del personaje */
        .selected-character-panel::before {
          content: "";
          position: absolute;
          inset: 0;
          background: radial-gradient(40% 70% at 30% 50%, var(--player-color, transparent) 0%, transparent 65%);
          opacity: 0.25;
          filter: blur(24px);
          z-index: 0;
          pointer-events: none;
          transition: opacity 360ms var(--ease-out);
        }
        .selected-character-panel:has(.selected-character-content) {
          --player-color: var(--player-color, #ffd166);
        }
        .selected-character-content {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: minmax(200px, 1fr) minmax(0, 1fr);
          gap: clamp(1rem, 3vw, 2rem);
          align-items: center;
          flex: 1;
          animation: characterReveal 420ms var(--ease-arcade, cubic-bezier(0.22, 1.6, 0.36, 1)) both;
        }
        .selected-character-art {
          min-height: 420px;
          display: grid;
          place-items: end center;
          background: transparent;
          position: relative;
        }
        /* Halo dorado detrás del personaje */
        .selected-character-art::before {
          content: "";
          position: absolute;
          bottom: 10%;
          left: 50%;
          transform: translateX(-50%);
          width: 110%; height: 110%;
          background: radial-gradient(circle, var(--player-color, #ffd166) 0%, transparent 65%);
          opacity: 0.22;
          filter: blur(28px);
          z-index: 0;
          animation: heroGlow 3.2s ease-in-out infinite alternate;
        }
        /* Sombra base */
        .selected-character-art::after {
          content: "";
          position: absolute;
          bottom: 0; left: 50%;
          transform: translateX(-50%);
          width: 70%; height: 22px;
          background: radial-gradient(ellipse, rgba(0,0,0,0.7), transparent 70%);
          filter: blur(8px);
          z-index: 0;
        }
        @keyframes heroGlow {
          to { opacity: 0.42; transform: translateX(-50%) scale(1.04); }
        }
        .selected-character-image {
          position: relative;
          z-index: 2;
          width: min(100%, 360px);
          max-height: 480px;
          object-fit: contain;
          filter:
            drop-shadow(0 28px 34px rgba(0, 0, 0, 0.55))
            drop-shadow(0 0 24px color-mix(in srgb, var(--player-color, #ffd166) 35%, transparent));
          animation: heroIdle 2.4s ease-in-out infinite alternate;
        }
        @keyframes heroIdle {
          0% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-6px) scale(1.012); }
          100% { transform: translateY(-2px) scale(1.005); }
        }
        .selected-character-placeholder,
        .selected-character-question {
          position: relative;
          z-index: 2;
          width: 200px;
          height: 200px;
          display: grid;
          place-items: center;
          font-family: var(--font-display);
          font-size: 5rem;
          color: #111827;
          background: var(--player-color, #facc15);
          border-radius: var(--r-lg);
          box-shadow: 0 0 60px color-mix(in srgb, var(--player-color, #facc15) 50%, transparent);
        }
        .selected-character-info {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .selected-character-team {
          margin: 0;
          font-family: var(--font-arcade);
          font-size: 0.7rem;
          opacity: 0.85;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--player-color, #ffd166);
        }
        .selected-character-name {
          margin: 0;
          font-family: var(--font-display);
          font-size: clamp(2.5rem, 5.5vw, 4.8rem);
          line-height: 0.85;
          text-transform: uppercase;
          color: #fff;
          text-shadow: 0 0 24px color-mix(in srgb, var(--player-color, #ffd166) 40%, transparent);
        }
        .selected-character-description,
        .selected-character-confirmed {
          margin: 0;
          color: rgba(255, 248, 231, 0.78);
          line-height: 1.45;
          font-size: 0.92rem;
        }
        .selected-character-confirmed {
          color: #6ee7b7;
          font-weight: 800;
        }
        .selected-character-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.55rem;
          margin-top: 0.25rem;
        }
        .selected-character-stats span {
          padding: 0.7rem 0.5rem;
          border: 1px solid color-mix(in srgb, var(--player-color, #ffd166) 35%, transparent);
          border-radius: var(--r-sm);
          background: rgba(0, 0, 0, 0.22);
          font-family: var(--font-mono);
          font-size: 0.66rem;
          text-align: center;
          letter-spacing: 0.04em;
          color: rgba(255, 248, 231, 0.7);
        }
        .selected-character-stats strong {
          display: block;
          color: var(--player-color, #ffd166);
          font-family: var(--font-display);
          font-size: 1.4rem;
          line-height: 1;
          margin-top: 4px;
        }
        .selected-character-empty {
          position: relative;
          z-index: 1;
          min-height: 460px;
          display: grid;
          place-items: center;
          align-content: center;
          gap: 0.8rem;
          text-align: center;
          color: rgba(255, 248, 231, 0.7);
        }
        .selected-character-empty h3 {
          margin: 0;
          font-family: var(--font-display);
          font-size: clamp(1.7rem, 4vw, 3rem);
          text-transform: uppercase;
          color: var(--accent);
        }
        .selected-character-empty p { margin: 0; }
        .selected-character-actions {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: 1fr;
          gap: 0.6rem;
          margin-top: 1.25rem;
        }
        .confirm-character-button,
        .continue-character-button {
          width: 100%;
          border: none;
          border-radius: var(--r-md);
          padding: 1rem 1.25rem;
          font-family: var(--font-display);
          font-size: 1.15rem;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: transform 180ms var(--ease-out), filter 180ms ease, opacity 180ms ease;
        }
        .confirm-character-button {
          background: var(--player-color, #facc15);
          color: #111827;
          box-shadow:
            0 6px 0 color-mix(in srgb, var(--player-color, #facc15) 60%, black),
            0 14px 28px color-mix(in srgb, var(--player-color, #facc15) 30%, transparent);
        }
        .continue-character-button {
          background: rgba(34, 211, 238, 0.14);
          border: 1px solid rgba(34, 211, 238, 0.4);
          color: #e0faff;
        }
        .confirm-character-button:hover,
        .continue-character-button:hover {
          transform: translateY(-2px);
          filter: brightness(1.08);
        }
        .confirm-character-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        .character-grid-panel {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: stretch;
        }
        /* F04 — Grilla compacta a la derecha, sin velo negro pesado */
        .character-grid {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 0.75rem;
          padding: 1rem;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--r-lg);
          background:
            linear-gradient(180deg, rgba(255,255,255,0.025), rgba(255,255,255,0.005));
          backdrop-filter: blur(6px);
        }
        .character-card {
          aspect-ratio: 1 / 1;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--r-md);
          overflow: hidden;
          background: rgba(7, 9, 13, 0.4);
          cursor: pointer;
          transition: transform 180ms var(--ease-out), border-color 180ms ease, box-shadow 180ms ease, opacity 180ms ease;
          position: relative;
          padding: 0;
        }
        .character-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          display: block;
          filter: saturate(1.08) contrast(1.04);
        }
        .character-card:hover {
          transform: scale(1.06) translateY(-2px);
          border-color: var(--player-color, #facc15);
          box-shadow: 0 0 26px color-mix(in srgb, var(--player-color, #facc15) 55%, transparent);
          z-index: 2;
        }
        .character-card.is-selected {
          border-color: var(--player-color, #22d3ee);
          box-shadow:
            0 0 0 3px color-mix(in srgb, var(--player-color, #22d3ee) 22%, transparent),
            0 0 30px color-mix(in srgb, var(--player-color, #22d3ee) 60%, transparent);
          transform: scale(1.04);
        }
        .character-card.is-confirmed {
          border-color: #22c55e;
          box-shadow:
            0 0 0 3px rgba(34, 197, 94, 0.18),
            0 0 30px rgba(34, 197, 94, 0.55);
        }
        .character-card__overlay {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 0.45rem 0.4rem;
          background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.85));
          color: white;
          font-family: var(--font-display);
          font-size: clamp(0.7rem, 1.4vw, 0.88rem);
          line-height: 1;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }
        .character-card__tag,
        .character-card__check {
          position: absolute;
          top: 6px;
          right: 6px;
          padding: 0.24rem 0.38rem;
          border-radius: var(--r-sm);
          background: #22d3ee;
          color: #04111f;
          font-family: var(--font-arcade);
          font-size: 0.5rem;
          font-weight: 900;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .character-card__check {
          left: 6px;
          right: auto;
          background: #22c55e;
        }
        @keyframes characterReveal {
          from { opacity: 0; transform: translateX(-32px) scale(0.92); }
          to   { opacity: 1; transform: translateX(0) scale(1); }
        }
        @keyframes confirmedFlash {
          0%   { box-shadow: 0 30px 60px rgba(0,0,0,0.35); }
          50%  { box-shadow: 0 30px 60px rgba(0,0,0,0.35), 0 0 48px rgba(34, 197, 94, 0.55); }
          100% { box-shadow: 0 30px 60px rgba(0,0,0,0.35); }
        }
        .confirmed-flash { animation: confirmedFlash 720ms ease both; }
        @media (max-width: 1180px) {
          .arcade-select-layout {
            grid-template-columns: 1fr;
            max-width: 780px;
          }
          .selected-character-panel {
            min-height: auto;
          }
          .character-grid {
            grid-template-columns: repeat(5, 1fr);
          }
        }
        @media (max-width: 560px) {
          .arcade-character-select {
            padding: 0.75rem;
          }
          .selected-character-content {
            grid-template-columns: 1fr;
          }
          .selected-character-art {
            min-height: 280px;
          }
          .selected-character-name {
            font-size: 2.4rem;
          }
          .selected-character-image {
            max-height: 300px;
          }
          .character-grid {
            grid-template-columns: repeat(4, 1fr);
            gap: 0.5rem;
            padding: 0.6rem;
          }
        }
        @media (max-width: 390px) {
          .character-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
    </section>
  );
}
