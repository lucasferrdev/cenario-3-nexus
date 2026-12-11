import type { Task } from "../services/api";
import TaskItem from "./TaskItem";

interface TaskListProps {
  tasks: Task[];
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onCreate: () => void;
  emptyMessage?: string;
  emptyActionLabel?: string;
}

export default function TaskList({
  tasks,
  onToggle,
  onEdit,
  onDelete,
  onCreate,
  emptyMessage = "Você ainda não tem tarefas.",
  emptyActionLabel = "Criar primeira tarefa",
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>{emptyMessage}</p>
        <button
          className="button button--primary"
          onClick={onCreate}
          type="button"
        >
          {emptyActionLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
