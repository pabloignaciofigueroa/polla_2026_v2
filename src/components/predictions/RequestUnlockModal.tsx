import { useEffect, useMemo, useState } from "react";
import { usePredictionStore } from "@stores/predictionStore";
import { useResetRequestStore } from "@stores/resetRequestStore";
import { useUIStore } from "@stores/uiStore";
import { PARTICIPANTS_MOCK } from "@data/secplan/participants";
import { MATCHES } from "@data/worldcup/matches";

/**
 * F08 — Modal de solicitud de desbloqueo (vista usuario).
 *
 * Se monta en el bloque del lock-notice del wizard cuando el usuario
 * ya bloqueó. Si ya hay solicitud pendiente, muestra estado en vez
 * de permitir crear otra.
 */

const MAX_LEN = 280;

export default function RequestUnlockModal() {
  const participantId = usePredictionStore((s) => s.participantId);
  const characterId = usePredictionStore((s) => s.characterId);
  const isLocked = usePredictionStore((s) => s.isLocked);
  const filledCount = usePredictionStore((s) => s.filledCount);
  const unlockForEdit = usePredictionStore((s) => s.unlockForEdit);

  const submit = useResetRequestStore((s) => s.submit);
  const pendingForMe = useResetRequestStore((s) =>
    participantId ? s.pendingByParticipant(participantId) : undefined,
  );
  const myLastRequest = useResetRequestStore((s) =>
    s.requests.find((r) => r.participantId === participantId),
  );

  const toast = useUIStore((s) => s.pushToast);

  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const participant = useMemo(
    () => PARTICIPANTS_MOCK.find((p) => p.id === participantId) ?? null,
    [participantId],
  );

  // Si admin aprobó mi solicitud, libero el cartón automáticamente y aviso.
  useEffect(() => {
    if (!isLocked) return;
    if (myLastRequest?.status === "aprobada") {
      unlockForEdit();
      toast("success", "Solicitud aprobada por admin. Cartón liberado para editar.");
    }
  }, [myLastRequest?.status, isLocked, unlockForEdit, toast]);

  if (!isLocked) return null;
  if (!participant) return null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 12) {
      setError("Cuéntale al admin qué pasó. Mínimo 12 caracteres.");
      return;
    }
    submit({
      participantId: participant!.id,
      participantName: participant!.name,
      characterId,
      reason: trimmed,
      snapshot: {
        filledCount: filledCount(),
        totalMatches: MATCHES.length,
      },
    });
    setReason("");
    setError("");
    setOpen(false);
    toast("info", "Solicitud enviada al administrador.");
  }

  return (
    <div className="request-unlock">
      {pendingForMe ? (
        <div className="request-unlock__pending" role="status">
          <span className="request-unlock__pending-dot" />
          Solicitud <strong>{pendingForMe.id}</strong> enviada · esperando revisión del admin.
        </div>
      ) : myLastRequest?.status === "rechazada" ? (
        <div className="request-unlock__rejected" role="status">
          Tu solicitud anterior fue rechazada por el admin.{" "}
          {myLastRequest.resolvedNote && <em>"{myLastRequest.resolvedNote}"</em>}
        </div>
      ) : (
        <button type="button" className="request-unlock__trigger" onClick={() => setOpen(true)}>
          ¿Te equivocaste? Solicitar desbloqueo
        </button>
      )}

      {open && (
        <div className="request-unlock__overlay" role="dialog" aria-modal="true" aria-labelledby="ru-title">
          <div className="request-unlock__panel">
            <header className="request-unlock__head">
              <span className="request-unlock__eyebrow">Solicitar desbloqueo</span>
              <button
                type="button"
                className="request-unlock__close"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
              >×</button>
            </header>
            <h2 id="ru-title" className="request-unlock__title">¿Te equivocaste?</h2>
            <p className="request-unlock__copy">
              Solicita desbloqueo <strong>solo si cometiste un error</strong>.
              El administrador revisará tu caso.
            </p>

            <form onSubmit={handleSubmit} className="request-unlock__form">
              <label className="request-unlock__label">
                Justificación
                <textarea
                  className="request-unlock__textarea"
                  rows={4}
                  maxLength={MAX_LEN}
                  value={reason}
                  onChange={(e) => {
                    setReason(e.currentTarget.value.slice(0, MAX_LEN));
                    if (error) setError("");
                  }}
                  placeholder="Apreté bloquear sin completar el Grupo K…"
                />
                <span className="request-unlock__count">{reason.length} / {MAX_LEN}</span>
              </label>

              {error && <p className="request-unlock__error">{error}</p>}

              <div className="request-unlock__actions">
                <button type="button" className="request-unlock__ghost" onClick={() => setOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="request-unlock__submit">
                  Enviar solicitud
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .request-unlock { margin-top: var(--sp-4); }
        .request-unlock__trigger {
          padding: 0.75rem 1.1rem;
          border-radius: var(--r-md);
          background: rgba(255, 122, 26, 0.12);
          border: 1px solid rgba(255, 122, 26, 0.45);
          color: #ffd166;
          font-family: var(--font-mono);
          font-size: 0.82rem;
          letter-spacing: 0.02em;
          cursor: pointer;
          transition: transform 160ms var(--ease-out), background 160ms;
        }
        .request-unlock__trigger:hover {
          background: rgba(255, 122, 26, 0.22);
          transform: translateY(-1px);
        }
        .request-unlock__pending,
        .request-unlock__rejected {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.7rem 0.95rem;
          border-radius: var(--r-md);
          font-family: var(--font-mono);
          font-size: 0.82rem;
        }
        .request-unlock__pending {
          background: rgba(255, 209, 102, 0.1);
          border: 1px solid rgba(255, 209, 102, 0.35);
          color: #ffd166;
        }
        .request-unlock__pending strong { color: #fff; }
        .request-unlock__pending-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #ffd166; box-shadow: 0 0 10px #ffd166;
          animation: ru-pulse 1.4s ease-in-out infinite;
        }
        @keyframes ru-pulse {
          50% { opacity: 0.4; transform: scale(0.85); }
        }
        .request-unlock__rejected {
          background: rgba(255, 59, 59, 0.08);
          border: 1px solid rgba(255, 59, 59, 0.35);
          color: #ffb4b4;
        }
        .request-unlock__overlay {
          position: fixed; inset: 0; z-index: var(--z-modal);
          display: grid; place-items: center;
          padding: var(--sp-4);
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(8px);
          animation: ru-fade 200ms ease;
        }
        @keyframes ru-fade { from { opacity: 0; } }
        .request-unlock__panel {
          width: min(100%, 460px);
          background: linear-gradient(180deg, #2a1407 0%, #1a0a04 100%);
          border: 1px solid rgba(255, 122, 26, 0.5);
          border-radius: var(--r-lg);
          padding: var(--sp-5);
          display: flex; flex-direction: column; gap: var(--sp-3);
          box-shadow: 0 30px 80px rgba(0,0,0,0.7);
        }
        .request-unlock__head {
          display: flex; justify-content: space-between; align-items: center;
        }
        .request-unlock__eyebrow {
          font-family: var(--font-arcade);
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          color: #ff7a1a;
          text-transform: uppercase;
        }
        .request-unlock__close {
          width: 32px; height: 32px;
          background: transparent; border: 1px solid rgba(255,255,255,0.1);
          border-radius: var(--r-sm);
          color: #fff; font-size: 1.2rem; cursor: pointer;
        }
        .request-unlock__close:hover { background: rgba(255,255,255,0.05); }
        .request-unlock__title {
          margin: 0;
          font-family: var(--font-display);
          font-size: 1.8rem;
          line-height: 1;
          letter-spacing: 0.01em;
          color: #fff;
        }
        .request-unlock__copy {
          margin: 0;
          font-size: 0.86rem;
          line-height: 1.55;
          color: rgba(255, 248, 231, 0.78);
        }
        .request-unlock__copy strong { color: #ffd166; }
        .request-unlock__form { display: flex; flex-direction: column; gap: var(--sp-3); }
        .request-unlock__label {
          display: flex; flex-direction: column; gap: 6px;
          font-family: var(--font-arcade);
          font-size: 0.6rem;
          color: #ff7a1a;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          position: relative;
        }
        .request-unlock__textarea {
          font-family: var(--font-mono);
          font-size: 0.86rem;
          color: #fff;
          background: rgba(0,0,0,0.45);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: var(--r-sm);
          padding: 0.7rem 0.9rem;
          resize: vertical;
          min-height: 90px;
          outline: none;
          transition: border-color 160ms;
        }
        .request-unlock__textarea:focus {
          border-color: #ffd166;
          box-shadow: 0 0 0 3px rgba(255, 209, 102, 0.15);
        }
        .request-unlock__count {
          align-self: flex-end;
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: rgba(255,255,255,0.4);
        }
        .request-unlock__error {
          margin: 0;
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: #ffb4b4;
        }
        .request-unlock__actions {
          display: flex; gap: 0.5rem; justify-content: flex-end;
        }
        .request-unlock__ghost,
        .request-unlock__submit {
          padding: 0.75rem 1.1rem;
          border-radius: var(--r-md);
          font-family: var(--font-display);
          font-size: 0.95rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          cursor: pointer;
          border: none;
        }
        .request-unlock__ghost {
          background: transparent;
          color: rgba(255,255,255,0.7);
          border: 1px solid rgba(255,255,255,0.15);
        }
        .request-unlock__submit {
          background: #ffd166;
          color: #1a0f00;
          box-shadow: 0 4px 0 #c49a2a;
        }
        .request-unlock__submit:hover { transform: translateY(-1px); }
      `}</style>
    </div>
  );
}
