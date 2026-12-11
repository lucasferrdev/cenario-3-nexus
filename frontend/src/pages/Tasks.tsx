import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import * as api from "../services/api";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";

type Filter = "all" | "pending" | "completed";

export default function Tasks() {
  const { token, user, logout } = useAuth();
  const [tasks, setTasks] = useState<api.Task[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<api.Task | null>(null);

  async function loadTasks(nextFilter = filter) {
    if (!token) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const completed =
        nextFilter === "all"
          ? undefined
          : nextFilter === "completed";
      setTasks(await api.getTasks(token, completed));
    } catch (loadError) {
      setError(
        loadError instanceof api.ApiError
          ? loadError.message
          : "Não foi possível carregar as tarefas",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTasks();
  }, [token]);

  async function createTask(input: api.TaskInput) {
    if (!token) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const created = await api.createTask(
        input,
        token,
      );
      setTasks((current) => [created, ...current]);
      setNotice("Tarefa criada");
    } catch (createError) {
      setError(
        createError instanceof api.ApiError
          ? createError.message
          : "Não foi possível criar a tarefa",
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task: api.Task) {
    if (!token) {
      return;
    }

    setError("");
    try {
      const updated = await api.updateTask(
        task.id,
        { completed: !task.completed },
        token,
      );
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? updated : item)),
      );
      setNotice(updated.completed ? "Tarefa concluída" : "Tarefa reaberta");
    } catch (updateError) {
      setError(
        updateError instanceof api.ApiError
          ? updateError.message
          : "Não foi possível atualizar a tarefa",
      );
    }
  }

  async function deleteTask() {
    if (!token || !deleteId) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      await api.deleteTask(deleteId, token);
      setTasks((current) =>
        current.filter((task) => task.id !== deleteId),
      );
      setDeleteId(null);
      setNotice("Tarefa excluída");
    } catch (deleteError) {
      setError(
        deleteError instanceof api.ApiError
          ? deleteError.message
          : "Não foi possível excluir a tarefa",
      );
    } finally {
      setSaving(false);
    }
  }

  function changeFilter(nextFilter: Filter) {
    setFilter(nextFilter);
    void loadTasks(nextFilter);
  }

  const visibleTasks = tasks;

  return (
    <main className="app-shell">
      <header className="app-header">
        <strong>cenario-3-nexus</strong>
        <div>
          <span>{user?.name || user?.email}</span>
          <button className="button button--secondary" onClick={logout}>
            Sair
          </button>
        </div>
      </header>

      <section className="app-content">
        <h1>Minhas tarefas</h1>

        {notice && (
          <div className="alert alert--success" role="status">
            {notice}
          </div>
        )}
        {error && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        <TaskForm saving={saving} onSubmit={createTask} />

        <div className="filters" aria-label="Filtros de tarefas">
          {(["all", "pending", "completed"] as const).map((option) => (
            <button
              key={option}
              className={`button ${filter === option ? "button--primary" : "button--secondary"}`}
              onClick={() => changeFilter(option)}
              type="button"
            >
              {option === "all"
                ? "Todas"
                : option === "pending"
                  ? "Pendentes"
                  : "Concluídas"}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-state" role="status">
            Carregando tarefas…
          </div>
        ) : (
          <TaskList
            tasks={visibleTasks}
            onToggle={(task) => void toggleTask(task)}
            onEdit={(task) => setEditingTask(task)}
            onDelete={(task) => setDeleteId(task.id)}
            onCreate={() =>
              document.getElementById("task-title")?.focus()
            }
          />
        )}

        {deleteId && (
          <dialog open className="confirm-dialog">
            <h2>Excluir tarefa?</h2>
            <p>Essa ação não pode ser desfeita.</p>
            <div>
              <button
                className="button button--secondary"
                onClick={() => setDeleteId(null)}
                autoFocus
              >
                Cancelar
              </button>
              <button
                className="button button--danger"
                onClick={() => void deleteTask()}
                disabled={saving}
              >
                Excluir
              </button>
            </div>
          </dialog>
        )}
      </section>
    </main>
  );
}
