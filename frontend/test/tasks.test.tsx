import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import ConfirmDialog from "../src/components/ConfirmDialog";
import TaskFilters from "../src/components/TaskFilters";
import TaskForm from "../src/components/TaskForm";

describe("componentes de tarefas", () => {
  test("valida título antes de criar tarefa", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<TaskForm saving={false} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Criar tarefa" }));

    expect(
      screen.getByText("O título deve ter entre 1 e 100 caracteres"),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("seleciona filtro e cancela exclusão", async () => {
    const onChange = vi.fn();
    const onCancel = vi.fn();
    const user = userEvent.setup();

    render(<TaskFilters value="all" onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Pendentes" }));
    expect(onChange).toHaveBeenCalledWith("pending");

    render(
      <ConfirmDialog
        title="Comprar pão"
        loading={false}
        onCancel={onCancel}
        onConfirm={() => undefined}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancel).toHaveBeenCalled();
  });

  test("limpa o formulário de criação só quando a API confirma", async () => {
    const onSubmit = vi
      .fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);
    const user = userEvent.setup();
    render(<TaskForm saving={false} onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Título"), "Comprar pão");
    await user.click(screen.getByRole("button", { name: "Criar tarefa" }));
    expect(screen.getByLabelText("Título")).toHaveValue("Comprar pão");

    await user.click(screen.getByRole("button", { name: "Criar tarefa" }));
    expect(screen.getByLabelText("Título")).toHaveValue("");
  });
});

