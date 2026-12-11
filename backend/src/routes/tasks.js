const express = require("express");
const taskService = require("../services/taskService");
const taskRepository = require("../data/taskRepository");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const completed = taskService.validateCompletedFilter(req.query.completed);
    const tasks = await taskRepository.listTasks(req.user.id, completed);
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const task = await taskRepository.getTaskById(req.user.id, req.params.id);

    if (!task) {
      const error = new Error("Tarefa não encontrada");
      error.status = 404;
      throw error;
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const changes = taskService.validateUpdate(req.body);
    const task = await taskRepository.updateTask(
      req.user.id,
      req.params.id,
      changes,
    );

    if (!task) {
      const error = new Error("Tarefa não encontrada");
      error.status = 404;
      throw error;
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await taskRepository.deleteTask(
      req.user.id,
      req.params.id,
    );

    if (!deleted) {
      const error = new Error("Tarefa não encontrada");
      error.status = 404;
      throw error;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const input = taskService.validateCreate(req.body);
    const task = await taskRepository.createTask(req.user.id, input);
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
