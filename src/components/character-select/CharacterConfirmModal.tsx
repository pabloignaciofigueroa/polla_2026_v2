import { useEffect } from "react";

interface Props {
  open: boolean;
  characterName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function CharacterConfirmModal({ open, characterName, onCancel, onConfirm }: Props) {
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
      className="character-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-modal-title"
      onClick={onCancel}
    >
      <div className="character-modal__card" onClick={(e) => e.stopPropagation()}>
        <span className="character-modal__eyebrow">Confirmación arcade</span>
        <h3 id="character-modal-title" className="character-modal__title">
          ¿Confirmas a <strong>{characterName.toUpperCase()}</strong> como tu jugador?
        </h3>
        <p className="character-modal__text">
          Esta será tu identidad para las predicciones.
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
            className="character-modal__btn character-modal__btn--primary"
            onClick={onConfirm}
          >
            Sí, ir a predicciones
          </button>
        </div>
      </div>
    </div>
  );
}
