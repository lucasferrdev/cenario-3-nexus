import type { Task } from "../services/api";

interface TaskItemProps {
  task: Task;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export default function TaskItem({
  task,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps) {
  return (
    <article className="task-card card">
      <div className="task-card__body">
        <h2 className={task.completed ? "task-completed" : ""}>
          {task.title}
        </h2>
        {task.description && <p>{task.description}</p>}
      </div>
      <div className="task-actions">
        <button
          className="button button--secondary"
          onClick={() => onToggle(task)}
          type="button"
          aria-label={`${task.completed ? "Reabrir" : "Concluir"} tarefa ${task.title}`}
        >
          {task.completed ? "Reabrir" : "Concluir"}
        </button>
        <button
          className="button button--secondary"
          onClick={() => onEdit(task)}
          type="button"
          aria-label={`Editar tarefa ${task.title}`}
        >
          Editar
        </button>
        <button
          className="button button--danger"
          onClick={() => onDelete(task)}
          type="button"
          aria-label={`Excluir tarefa ${task.title}`}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}
