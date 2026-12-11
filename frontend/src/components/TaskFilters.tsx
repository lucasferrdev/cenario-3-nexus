export type TaskFilter = "all" | "pending" | "completed";

interface TaskFiltersProps {
  value: TaskFilter;
  onChange: (value: TaskFilter) => void;
}

const options: Array<{ value: TaskFilter; label: string }> = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendentes" },
  { value: "completed", label: "Concluídas" },
];

export default function TaskFilters({
  value,
  onChange,
}: TaskFiltersProps) {
  return (
    <div className="filters" aria-label="Filtros de tarefas">
      {options.map((option) => (
        <button
          key={option.value}
          className={`button ${value === option.value ? "button--primary" : "button--secondary"}`}
          onClick={() => onChange(option.value)}
          type="button"
          aria-pressed={value === option.value}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
