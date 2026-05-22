import { useEffect } from "react";

interface Props {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function LockConfirmModal({ open, onCancel, onConfirm }: Props) {
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="character-modal lock-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-modal-title"
      onClick={onCancel}
    >
      <div className="character-modal__card lock-modal__card" onClick={(e) => e.stopPropagation()}>
        <span className="character-modal__eyebrow">Bloqueo final</span>
        <h3 id="lock-modal-title" className="character-modal__title">
          ¿Bloquear tu <strong>cartón mundialero</strong>?
        </h3>
        <p className="character-modal__text">
          Después de confirmar, no podrás editar tus predicciones.
        </p>
        <p className="character-modal__text character-modal__text--muted">
          Para desbloquear tendrás que pedirlo al admin por escrito.
        </p>
        <div className="character-modal__actions">
          <button
            type="button"
            className="character-modal__btn character-modal__btn--ghost"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="character-modal__btn character-modal__btn--primary lock-modal__btn"
            onClick={onConfirm}
          >
            Sí, bloquear mi cartón
          </button>
        </div>
      </div>
    </div>
  );
}
