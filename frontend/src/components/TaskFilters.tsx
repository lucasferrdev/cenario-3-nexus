export type TaskFilter = "all" | "pending" | "completed";

interface TaskFiltersProps {
  value: TaskFilter;
  onChange: (value: TaskFilter) => void;
}

export const filterOptions: Array<{ value: TaskFilter; label: string }> = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendentes" },
  { value: "completed", label: "Concluídas" },
];

export function filterToCompleted(filter: TaskFilter): boolean | undefined {
  if (filter === "all") {
    return undefined;
  }

  return filter === "completed";
}

export default function TaskFilters({
  value,
  onChange,
}: TaskFiltersProps) {
  return (
    <div className="filters" role="group" aria-label="Filtrar tarefas">
      {filterOptions.map((option) => {
        const selected = value === option.value;

        return (
          <button
            key={option.value}
            className={`button ${selected ? "button--primary" : "button--secondary"}`}
            onClick={() => {
              if (!selected) {
                onChange(option.value);
              }
            }}
            type="button"
            aria-pressed={selected}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
