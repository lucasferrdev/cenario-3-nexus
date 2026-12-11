import { useEffect, useRef } from "react";

interface ConfirmDialogProps {
  title: string;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({
  title,
  loading,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  return (
    <dialog
      open
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          onCancel();
        }
      }}
    >
      <h2 id="confirm-title">Excluir a tarefa “{title}”?</h2>
      <p>Essa ação não pode ser desfeita.</p>
      <div>
        <button
          ref={cancelRef}
          className="button button--secondary"
          onClick={onCancel}
        >
          Cancelar
        </button>
        <button
          className="button button--danger"
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? "Excluindo…" : "Excluir"}
        </button>
      </div>
    </dialog>
  );
}
