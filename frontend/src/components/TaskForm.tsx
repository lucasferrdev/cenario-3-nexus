import { useEffect, useState, type FormEvent } from "react";
import type { Task, TaskInput } from "../services/api";

interface TaskFormProps {
  idPrefix?: string;
  task?: Task;
  saving: boolean;
  /** Resolve true quando a API confirmou; o formulário de criação é limpo. */
  onSubmit: (input: TaskInput) => Promise<boolean | void>;
  onCancel?: () => void;
}

export default function TaskForm({
  idPrefix = "task",
  task,
  saving,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [error, setError] = useState("");

  useEffect(() => {
    setTitle(task?.title || "");
    setDescription(task?.description || "");
  }, [task]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle || trimmedTitle.length > 100) {
      setError("O título deve ter entre 1 e 100 caracteres");
      return;
    }

    setError("");
    const saved = await onSubmit({ title: trimmedTitle, description });
    if (saved === true && !task) {
      setTitle("");
      setDescription("");
    }
  }

  return (
    <form className="task-form card" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor={`${idPrefix}-title`}>Título</label>
        <input
          id={`${idPrefix}-title`}
          name="title"
          autoComplete="off"
          value={title}
          maxLength={100}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${idPrefix}-title-error` : undefined
          }
          onChange={(event) => setTitle(event.target.value)}
        />
        {error && (
          <span id={`${idPrefix}-title-error`} className="field-error">
            {error}
          </span>
        )}
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-description`}>
          Descrição (opcional)
        </label>
        <textarea
          id={`${idPrefix}-description`}
          name="description"
          autoComplete="off"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>

      <div className="form-actions">
        {onCancel && (
          <button
            className="button button--secondary"
            type="button"
            onClick={onCancel}
          >
            Cancelar
          </button>
        )}
        <button className="button button--primary" disabled={saving}>
          {saving
            ? "Salvando…"
            : task
              ? "Salvar alterações"
              : "Criar tarefa"}
        </button>
      </div>
    </form>
  );
}
