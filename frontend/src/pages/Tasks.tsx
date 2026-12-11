import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import * as api from "../services/api";

type Filter = "all" | "pending" | "completed";

export default function Tasks() {
  const { token, user, logout } = useAuth();
  const [tasks, setTasks] = useState<api.Task[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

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

  async function createTask(event: FormEvent) {
    event.preventDefault();
    if (!token || !title.trim()) {
      setError("Informe um título para a tarefa");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const created = await api.createTask(
        { title: title.trim(), description },
        token,
      );
      setTasks((current) => [created, ...current]);
      setTitle("");
      setDescription("");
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

        <form className="task-form card" onSubmit={createTask}>
          <div className="field">
            <label htmlFor="task-title">Título</label>
            <input
              id="task-title"
              value={title}
              maxLength={100}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="task-description">Descrição (opcional)</label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
          <button className="button button--primary" disabled={saving}>
            {saving ? "Salvando…" : "Criar tarefa"}
          </button>
        </form>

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
        ) : visibleTasks.length === 0 ? (
          <div className="empty-state">
            <p>Você ainda não tem tarefas neste filtro.</p>
            <button
              className="button button--primary"
              onClick={() => document.getElementById("task-title")?.focus()}
            >
              Criar primeira tarefa
            </button>
          </div>
        ) : (
          <div className="task-list">
            {visibleTasks.map((task) => (
              <article className="task-card card" key={task.id}>
                <div>
                  <h2 className={task.completed ? "task-completed" : ""}>
                    {task.title}
                  </h2>
                  {task.description && <p>{task.description}</p>}
                </div>
                <div className="task-actions">
                  <button
                    className="button button--secondary"
                    onClick={() => void toggleTask(task)}
                  >
                    {task.completed ? "Reabrir" : "Concluir"}
                  </button>
                  <button
                    className="button button--danger"
                    onClick={() => setDeleteId(task.id)}
                  >
                    Excluir
                  </button>
                </div>
              </article>
            ))}
          </div>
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
