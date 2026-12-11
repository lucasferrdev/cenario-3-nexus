import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import App from "../src/App";
import * as api from "../src/services/api";

vi.mock("../src/services/api", async () => {
  const actual = await vi.importActual<typeof api>("../src/services/api");
  return {
    ...actual,
    register: vi.fn(),
    login: vi.fn(),
    getTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
  };
});

function createToken() {
  const payload = btoa(
    JSON.stringify({ sub: "user-1", email: "maria@example.com" }),
  );
  return `header.${payload}.signature`;
}

function task(
  id: string,
  title: string,
  completed: boolean,
  description = "",
): api.Task {
  return {
    id,
    title,
    description,
    completed,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

// Backend falso com estado: a API mockada responde como a real, filtrando por completed.
function useFakeTaskApi(initial: api.Task[] = []) {
  let tasks = [...initial];
  let nextId = initial.length + 1;

  vi.mocked(api.getTasks).mockImplementation(async (_token, completed) =>
    tasks.filter(
      (item) => completed === undefined || item.completed === completed,
    ),
  );
  vi.mocked(api.createTask).mockImplementation(async (input) => {
    const created = task(
      `task-${nextId++}`,
      input.title,
      false,
      input.description,
    );
    tasks = [created, ...tasks];
    return created;
  });
  vi.mocked(api.updateTask).mockImplementation(async (id, changes) => {
    const current = tasks.find((item) => item.id === id);
    if (!current) {
      throw new api.ApiError(404, "Tarefa não encontrada");
    }
    const updated = { ...current, ...changes };
    tasks = tasks.map((item) => (item.id === id ? updated : item));
    return updated;
  });
  vi.mocked(api.deleteTask).mockImplementation(async (id) => {
    tasks = tasks.filter((item) => item.id !== id);
  });
}

async function registerThroughInterface(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Criar conta" }));
  await user.type(screen.getByLabelText("Nome"), "Maria");
  await user.type(screen.getByLabelText("E-mail"), "maria@example.com");
  await user.type(screen.getByLabelText("Senha"), "senha123");
  await user.click(screen.getByRole("button", { name: "Criar conta" }));
  await screen.findByText("Minhas tarefas");
}

function taskTitles() {
  return screen
    .queryAllByRole("heading", { level: 2 })
    .map((heading) => heading.textContent);
}

describe("fluxo integrado pela interface", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.register).mockResolvedValue({
      id: "user-1",
      name: "Maria",
      email: "maria@example.com",
    });
    vi.mocked(api.login).mockResolvedValue({ token: createToken() });
    useFakeTaskApi();
  });

  test("cadastro, logout e login pela interface", async () => {
    const user = userEvent.setup();
    render(<App />);

    await registerThroughInterface(user);

    await user.click(screen.getByRole("button", { name: "Sair" }));
    expect(await screen.findByText("Entrar na sua conta")).toBeInTheDocument();

    await user.type(screen.getByLabelText("E-mail"), "maria@example.com");
    await user.type(screen.getByLabelText("Senha"), "senha123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Minhas tarefas")).toBeInTheDocument();
    expect(api.login).toHaveBeenCalledTimes(2);
  });

  test("filtra Todas → Pendentes → Concluídas com os dados da API", async () => {
    useFakeTaskApi([
      task("task-1", "Comprar pão", false),
      task("task-2", "Pagar contas", true),
      task("task-3", "Ler livro", false),
    ]);
    const user = userEvent.setup();
    render(<App />);
    await registerThroughInterface(user);

    await waitFor(() =>
      expect(taskTitles()).toEqual(["Comprar pão", "Pagar contas", "Ler livro"]),
    );
    expect(api.getTasks).toHaveBeenLastCalledWith(expect.any(String), undefined);

    await user.click(screen.getByRole("button", { name: "Pendentes" }));
    await waitFor(() =>
      expect(taskTitles()).toEqual(["Comprar pão", "Ler livro"]),
    );
    expect(api.getTasks).toHaveBeenLastCalledWith(expect.any(String), false);
    expect(screen.getByRole("button", { name: "Pendentes" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Concluídas" }));
    await waitFor(() => expect(taskTitles()).toEqual(["Pagar contas"]));
    expect(api.getTasks).toHaveBeenLastCalledWith(expect.any(String), true);

    await user.click(screen.getByRole("button", { name: "Todas" }));
    await waitFor(() => expect(taskTitles()).toHaveLength(3));
  });

  test("cadastro → criar → listar → editar → concluir → filtrar → excluir → logout", async () => {
    const user = userEvent.setup();
    render(<App />);

    await registerThroughInterface(user);
    expect(
      await screen.findByText("Você ainda não tem tarefas."),
    ).toBeInTheDocument();

    // Criar e listar
    await user.type(screen.getByLabelText("Título"), "Comprar pão");
    await user.type(
      screen.getByLabelText("Descrição (opcional)"),
      "Na padaria da esquina",
    );
    await user.click(screen.getByRole("button", { name: "Criar tarefa" }));
    expect(await screen.findByText("Tarefa criada")).toBeInTheDocument();
    expect(taskTitles()).toEqual(["Comprar pão"]);
    expect(screen.getByText("Na padaria da esquina")).toBeInTheDocument();
    expect(api.createTask).toHaveBeenCalledWith(
      { title: "Comprar pão", description: "Na padaria da esquina" },
      expect.any(String),
    );

    // Editar
    await user.click(
      screen.getByRole("button", { name: "Editar tarefa Comprar pão" }),
    );
    const saveButton = await screen.findByRole("button", {
      name: "Salvar alterações",
    });
    const editForm = saveButton.closest("form") as HTMLFormElement;
    const editTitle = within(editForm).getByLabelText("Título");
    expect(editTitle).toHaveValue("Comprar pão");
    await user.clear(editTitle);
    await user.type(editTitle, "Comprar leite");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
    expect(await screen.findByText("Tarefa atualizada")).toBeInTheDocument();
    expect(taskTitles()).toEqual(["Comprar leite"]);

    // Concluir
    await user.click(
      screen.getByRole("button", { name: "Concluir tarefa Comprar leite" }),
    );
    expect(await screen.findByText("Tarefa concluída")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reabrir tarefa Comprar leite" }),
    ).toBeInTheDocument();

    // Filtrar
    await user.click(screen.getByRole("button", { name: "Pendentes" }));
    expect(
      await screen.findByText("Nenhuma tarefa pendente. Tudo em dia!"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Concluídas" }));
    await waitFor(() => expect(taskTitles()).toEqual(["Comprar leite"]));
    expect(window.location.search).toBe("?filtro=concluidas");

    // Excluir: cancelar mantém a tarefa e devolve o foco, confirmar remove
    const deleteButton = screen.getByRole("button", {
      name: "Excluir tarefa Comprar leite",
    });
    await user.click(deleteButton);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("button", { name: "Cancelar" })).toHaveFocus();
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteButton).toHaveFocus();
    expect(api.deleteTask).not.toHaveBeenCalled();
    expect(taskTitles()).toEqual(["Comprar leite"]);

    await user.click(deleteButton);
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Excluir" }),
    );
    expect(await screen.findByText("Tarefa excluída")).toBeInTheDocument();
    expect(api.deleteTask).toHaveBeenCalledWith("task-1", expect.any(String));
    expect(taskTitles()).toEqual([]);
    expect(
      screen.getByText("Nenhuma tarefa concluída ainda."),
    ).toBeInTheDocument();

    // Logout
    await user.click(screen.getByRole("button", { name: "Sair" }));
    expect(await screen.findByText("Entrar na sua conta")).toBeInTheDocument();
    expect(screen.queryByText("Minhas tarefas")).not.toBeInTheDocument();
  });
});
