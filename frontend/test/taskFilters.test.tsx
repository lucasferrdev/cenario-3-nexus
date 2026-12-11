import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import TaskFilters from "../src/components/TaskFilters";
import Tasks from "../src/pages/Tasks";
import * as api from "../src/services/api";

vi.mock("../src/auth/AuthContext", () => ({
  useAuth: () => ({
    token: "token-1",
    user: { id: "user-1", name: "Maria", email: "maria@example.com" },
    logout: vi.fn(),
  }),
}));

vi.mock("../src/services/api", async () => {
  const actual =
    await vi.importActual<typeof import("../src/services/api")>(
      "../src/services/api",
    );
  return {
    ...actual,
    getTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
  };
});

function task(id: string, title: string, completed: boolean): api.Task {
  return {
    id,
    title,
    description: "",
    completed,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  };
}

const pending = task("1", "Comprar pão", false);
const done = task("2", "Pagar contas", true);

function mockTasksByFilter() {
  vi.mocked(api.getTasks).mockImplementation(async (_token, completed) => {
    if (completed === true) return [done];
    if (completed === false) return [pending];
    return [pending, done];
  });
}

describe("TaskFilters", () => {
  test("marca a opção selecionada e avisa a troca", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<TaskFilters value="pending" onChange={onChange} />);

    expect(screen.getByRole("group", { name: "Filtrar tarefas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pendentes" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Todas" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await user.click(screen.getByRole("button", { name: "Pendentes" }));
    expect(onChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Concluídas" }));
    expect(onChange).toHaveBeenCalledWith("completed");
  });

  test("é navegável por teclado", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<TaskFilters value="all" onChange={onChange} />);

    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Pendentes" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("pending");
  });
});

describe("Tasks com filtros", () => {
  beforeEach(() => {
    vi.mocked(api.getTasks).mockReset();
  });

  test("envia o query param de cada filtro e mostra os dados da API", async () => {
    mockTasksByFilter();
    const user = userEvent.setup();
    render(<Tasks />);

    expect(await screen.findByText("Pagar contas")).toBeInTheDocument();
    expect(screen.getByText("Comprar pão")).toBeInTheDocument();
    expect(api.getTasks).toHaveBeenLastCalledWith("token-1", undefined);

    await user.click(screen.getByRole("button", { name: "Pendentes" }));
    await waitFor(() =>
      expect(screen.queryByText("Pagar contas")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Comprar pão")).toBeInTheDocument();
    expect(api.getTasks).toHaveBeenLastCalledWith("token-1", false);

    await user.click(screen.getByRole("button", { name: "Concluídas" }));
    await waitFor(() =>
      expect(screen.queryByText("Comprar pão")).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Pagar contas")).toBeInTheDocument();
    expect(api.getTasks).toHaveBeenLastCalledWith("token-1", true);
  });

  test("mostra estado vazio específico do filtro", async () => {
    vi.mocked(api.getTasks).mockImplementation(async (_token, completed) =>
      completed === true ? [] : [pending],
    );
    const user = userEvent.setup();
    render(<Tasks />);
    await screen.findByText("Comprar pão");

    await user.click(screen.getByRole("button", { name: "Concluídas" }));

    expect(
      await screen.findByText("Nenhuma tarefa concluída ainda."),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Nova tarefa" }));
    expect(screen.getByLabelText("Título")).toHaveFocus();
  });

  test("mostra estado vazio de pendentes", async () => {
    vi.mocked(api.getTasks).mockImplementation(async (_token, completed) =>
      completed === false ? [] : [done],
    );
    const user = userEvent.setup();
    render(<Tasks />);
    await screen.findByText("Pagar contas");

    await user.click(screen.getByRole("button", { name: "Pendentes" }));

    expect(
      await screen.findByText("Nenhuma tarefa pendente. Tudo em dia!"),
    ).toBeInTheDocument();
  });

  test("mostra o carregamento enquanto a API responde", async () => {
    let resolve: (tasks: api.Task[]) => void = () => undefined;
    vi.mocked(api.getTasks).mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    render(<Tasks />);

    expect(screen.getByRole("status")).toHaveTextContent("Carregando tarefas…");
    resolve([pending]);
    expect(await screen.findByText("Comprar pão")).toBeInTheDocument();
  });

  test("mostra o erro da API e tenta novamente", async () => {
    vi.mocked(api.getTasks)
      .mockResolvedValueOnce([pending])
      .mockRejectedValueOnce(
        new api.ApiError(400, 'O filtro "completed" deve ser "true" ou "false"'),
      )
      .mockResolvedValueOnce([done]);
    const user = userEvent.setup();
    render(<Tasks />);
    await screen.findByText("Comprar pão");

    await user.click(screen.getByRole("button", { name: "Concluídas" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      'O filtro "completed" deve ser "true" ou "false"',
    );
    expect(screen.queryByText("Comprar pão")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Pagar contas")).toBeInTheDocument();
    expect(api.getTasks).toHaveBeenLastCalledWith("token-1", true);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("ignora a resposta de um filtro anterior que chega atrasada", async () => {
    let resolveSlow: (tasks: api.Task[]) => void = () => undefined;
    vi.mocked(api.getTasks)
      .mockResolvedValueOnce([pending, done])
      .mockReturnValueOnce(
        new Promise((done) => {
          resolveSlow = done;
        }),
      )
      .mockResolvedValueOnce([done]);
    const user = userEvent.setup();
    render(<Tasks />);
    await screen.findByText("Comprar pão");

    await user.click(screen.getByRole("button", { name: "Pendentes" }));
    await user.click(screen.getByRole("button", { name: "Concluídas" }));
    await screen.findByText("Pagar contas");
    resolveSlow([pending]);

    await waitFor(() =>
      expect(screen.queryByText("Comprar pão")).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("button", { name: "Concluídas" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

describe("Tasks com filtro na URL", () => {
  test("abre no filtro indicado pela URL e atualiza ao trocar", async () => {
    window.history.replaceState(null, "", "/?filtro=pendentes");
    mockTasksByFilter();
    const user = userEvent.setup();
    render(<Tasks />);

    expect(await screen.findByText("Comprar pão")).toBeInTheDocument();
    expect(api.getTasks).toHaveBeenLastCalledWith("token-1", false);
    expect(screen.getByRole("button", { name: "Pendentes" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Todas" }));
    expect(window.location.search).toBe("");
  });
});

