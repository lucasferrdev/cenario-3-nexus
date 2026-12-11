import { useEffect, useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import * as api from "../services/api";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import TaskFilters, {
  filterToCompleted,
  type TaskFilter,
} from "../components/TaskFilters";
import ConfirmDialog from "../components/ConfirmDialog";
import FeedbackAlert from "../components/FeedbackAlert";

const NOTICE_TIMEOUT_MS = 5000;

// O filtro fica na URL (?filtro=pendentes|concluidas) para recarregar e compartilhar.
const filterParam: Record<TaskFilter, string | null> = {
  all: null,
  pending: "pendentes",
  completed: "concluidas",
};

function readFilterFromUrl(): TaskFilter {
  const value = new URLSearchParams(window.location.search).get("filtro");
  const match = (Object.keys(filterParam) as TaskFilter[]).find(
    (key) => filterParam[key] === value,
  );
  return match || "all";
}

function writeFilterToUrl(filter: TaskFilter) {
  const url = new URL(window.location.href);
  const value = filterParam[filter];
  if (value) {
    url.searchParams.set("filtro", value);
  } else {
    url.searchParams.delete("filtro");
  }
  window.history.replaceState(window.history.state, "", url);
}

const emptyStates: Record<TaskFilter, { message: string; action: string }> = {
  all: {
    message: "Você ainda não tem tarefas.",
    action: "Criar primeira tarefa",
  },
  pending: {
    message: "Nenhuma tarefa pendente. Tudo em dia!",
    action: "Nova tarefa",
  },
  completed: {
    message: "Nenhuma tarefa concluída ainda.",
    action: "Nova tarefa",
  },
};

export default function Tasks() {
  const { token, user, logout } = useAuth();
  const [tasks, setTasks] = useState<api.Task[]>([]);
  const [filter, setFilter] = useState<TaskFilter>(readFilterFromUrl);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<api.Task | null>(null);
  // Descarta respostas de filtros anteriores quando o usuário troca rápido.
  const latestLoad = useRef(0);

  function matchesFilter(task: api.Task, activeFilter = filter) {
    const completed = filterToCompleted(activeFilter);
    return completed === undefined || task.completed === completed;
  }

  async function loadTasks(nextFilter = filter) {
    if (!token) {
      return;
    }

    const loadId = ++latestLoad.current;
    setLoading(true);
    setLoadError("");

    try {
      const result = await api.getTasks(token, filterToCompleted(nextFilter));
      if (loadId === latestLoad.current) {
        setTasks(result);
      }
    } catch (loadError) {
      if (loadId === latestLoad.current) {
        setTasks([]);
        setLoadError(
          loadError instanceof api.ApiError
            ? loadError.message
            : "Não foi possível carregar as tarefas",
        );
      }
    } finally {
      if (loadId === latestLoad.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    void loadTasks();
  }, [token]);

  useEffect(() => {
    if (!notice) {
      return;
    }
    const timer = window.setTimeout(() => setNotice(""), NOTICE_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function createTask(input: api.TaskInput) {
    if (!token) {
      return false;
    }

    setSaving(true);
    setError("");

    try {
      const created = await api.createTask(
        input,
        token,
      );
      if (matchesFilter(created)) {
        setTasks((current) => [created, ...current]);
      }
      setNotice("Tarefa criada");
      return true;
    } catch (createError) {
      setError(
        createError instanceof api.ApiError
          ? createError.message
          : "Não foi possível criar a tarefa",
      );
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function editTask(input: api.TaskInput) {
    if (!token || !editingTask) {
      return false;
    }

    setSaving(true);
    setError("");

    try {
      const updated = await api.updateTask(editingTask.id, input, token);
      setTasks((current) =>
        current
          .map((task) => (task.id === updated.id ? updated : task))
          .filter((task) => matchesFilter(task)),
      );
      setEditingTask(null);
      setNotice("Tarefa atualizada");
      return true;
    } catch (updateError) {
      setError(
        updateError instanceof api.ApiError
          ? updateError.message
          : "Não foi possível editar a tarefa",
      );
      return false;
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
        current
          .map((item) => (item.id === task.id ? updated : item))
          .filter((item) => matchesFilter(item)),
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

  function changeFilter(nextFilter: TaskFilter) {
    setFilter(nextFilter);
    writeFilterToUrl(nextFilter);
    setNotice("");
    void loadTasks(nextFilter);
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <strong>cenario-3-nexus</strong>
        <div>
          <span className="app-header__user">{user?.name || user?.email}</span>
          <button
            className="button button--secondary"
            onClick={logout}
            type="button"
          >
            Sair
          </button>
        </div>
      </header>

      <section className="app-content">
        <h1>Minhas tarefas</h1>

        {notice && <FeedbackAlert type="success" message={notice} />}
        {error && <FeedbackAlert type="error" message={error} />}

        <TaskForm
          idPrefix="create-task"
          saving={saving}
          onSubmit={createTask}
        />

        {editingTask && (
          <TaskForm
            idPrefix="edit-task"
            task={editingTask}
            saving={saving}
            onSubmit={editTask}
            onCancel={() => setEditingTask(null)}
          />
        )}

        <TaskFilters value={filter} onChange={changeFilter} />

        {loading ? (
          <div className="loading-state" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            Carregando tarefas…
          </div>
        ) : loadError ? (
          <div className="error-state" role="alert">
            <p>{loadError}</p>
            <button
              className="button button--secondary"
              onClick={() => void loadTasks()}
              type="button"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            emptyMessage={emptyStates[filter].message}
            emptyActionLabel={emptyStates[filter].action}
            onToggle={(task) => void toggleTask(task)}
            onEdit={(task) => setEditingTask(task)}
            onDelete={(task) => setDeleteId(task.id)}
            onCreate={() =>
              document.getElementById("create-task-title")?.focus()
            }
          />
        )}

        {deleteId && (
          <ConfirmDialog
            title={
              tasks.find((task) => task.id === deleteId)?.title || "tarefa"
            }
            loading={saving}
            onCancel={() => setDeleteId(null)}
            onConfirm={() => void deleteTask()}
          />
        )}
      </section>
    </main>
  );
}
