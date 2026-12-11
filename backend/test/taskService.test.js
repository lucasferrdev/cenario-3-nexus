const taskService = require("../src/services/taskService");

describe("taskService", () => {
  test("valida criação de tarefa", () => {
    expect(
      taskService.validateCreate({
        title: " Comprar pão ",
        description: "Na padaria",
      }),
    ).toEqual({
      title: "Comprar pão",
      description: "Na padaria",
    });

    expect(() =>
      taskService.validateCreate({ title: "x".repeat(101) }),
    ).toThrow("O título é obrigatório");
  });

  test("valida atualização parcial", () => {
    expect(
      taskService.validateUpdate({
        title: " Atualizada ",
        completed: true,
      }),
    ).toEqual({
      title: "Atualizada",
      completed: true,
    });

    expect(() => taskService.validateUpdate({})).toThrow(
      "Informe ao menos um campo",
    );
    expect(() => taskService.validateUpdate({ unknown: true })).toThrow(
      "não permitidos",
    );
    expect(() =>
      taskService.validateUpdate({ completed: "true" }),
    ).toThrow("verdadeiro ou falso");
  });
});
