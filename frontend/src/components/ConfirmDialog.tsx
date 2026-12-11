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
    // Devolve o foco ao botão que abriu o diálogo quando ele fecha.
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    cancelRef.current?.focus();

    return () => {
      if (opener?.isConnected) {
        opener.focus();
      }
    };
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
          type="button"
        >
          Cancelar
        </button>
        <button
          className="button button--danger"
          onClick={onConfirm}
          disabled={loading}
          type="button"
        >
          {loading ? "Excluindo…" : "Excluir"}
        </button>
      </div>
    </dialog>
  );
}
