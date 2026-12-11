import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { AuthProvider, useAuth } from "../src/auth/AuthContext";
import Login from "../src/pages/Login";
import * as api from "../src/services/api";

vi.mock("../src/services/api", async () => {
  const actual = await vi.importActual<typeof api>("../src/services/api");
  return {
    ...actual,
    register: vi.fn(),
    login: vi.fn(),
  };
});

function AuthProbe() {
  const auth = useAuth();
  return (
    <div>
      <span data-testid="authenticated">{auth.token ? "yes" : "no"}</span>
      <span data-testid="user">{auth.user?.email || ""}</span>
      <button
        onClick={() =>
          auth.register({
            name: "Maria",
            email: "maria@example.com",
            password: "senha123",
          })
        }
      >
        Registrar
      </button>
      <button onClick={auth.logout}>Sair</button>
    </div>
  );
}

describe("autenticação", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("registra, entra automaticamente e remove o token ao sair", async () => {
    vi.mocked(api.register).mockResolvedValue({
      id: "user-1",
      name: "Maria",
      email: "maria@example.com",
    });
    vi.mocked(api.login).mockResolvedValue({ token: "token" });

    const user = userEvent.setup();
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Registrar" }));

    expect(screen.getByTestId("authenticated")).toHaveTextContent("yes");
    expect(screen.getByTestId("user")).toHaveTextContent("maria@example.com");

    await user.click(screen.getByRole("button", { name: "Sair" }));
    expect(screen.getByTestId("authenticated")).toHaveTextContent("no");
  });

  test("mostra validações e erro da API no login", async () => {
    vi.mocked(api.login).mockRejectedValue(
      new api.ApiError(401, "E-mail ou senha incorretos"),
    );
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <Login onRegister={() => undefined} onSuccess={() => undefined} />
      </AuthProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByText("Informe o e-mail")).toBeInTheDocument();
    expect(screen.getByText("Informe a senha")).toBeInTheDocument();

    await user.type(screen.getByLabelText("E-mail"), "maria@example.com");
    await user.type(screen.getByLabelText("Senha"), "senha123");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByText("E-mail ou senha incorretos"),
    ).toBeInTheDocument();
  });
});
