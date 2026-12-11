import { render, screen } from "@testing-library/react";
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
  };
});

function createToken() {
  const payload = btoa(
    JSON.stringify({ sub: "user-1", email: "maria@example.com" }),
  );
  return `header.${payload}.signature`;
}

describe("fluxo integrado de autenticação", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.register).mockResolvedValue({
      id: "user-1",
      name: "Maria",
      email: "maria@example.com",
    });
    vi.mocked(api.login).mockResolvedValue({ token: createToken() });
    vi.mocked(api.getTasks).mockResolvedValue([]);
  });

  test("cadastro, logout e login pela interface", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Criar conta" }));
    await user.type(screen.getByLabelText("Nome"), "Maria");
    await user.type(screen.getByLabelText("E-mail"), "maria@example.com");
    await user.type(screen.getByLabelText("Senha"), "senha123");
    await user.click(screen.getByRole("button", { name: "Criar conta" }));

    expect(await screen.findByText("Minhas tarefas")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sair" }));
    expect(await screen.findByText("Entrar na sua conta")).toBeInTheDocument();

    await user.type(screen.getByLabelText("E-mail"), "maria@example.com");
    await user.type(screen.getByLabelText("Senha"), "senha123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Minhas tarefas")).toBeInTheDocument();
    expect(api.login).toHaveBeenCalledTimes(2);
  });
});
