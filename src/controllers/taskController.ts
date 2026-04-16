import type { Response, NextFunction } from "express";
import Task from "../models/tasks.js";
import type { AuthRequest } from "../types/index.js";

export const createTask = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const task = await Task.create({ ...req.body, userId: req.user!.id });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

export const getTask = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404).json({
        message: "Task not found",
      });
      return;
    }

    if (task.userId !== req.user!.id) {
      res.status(403).json({
        message: "Forbidden",
      });
      return;
    }

    res.json(task);
  } catch (err) {
    next(err);
  }
};

export const getTasks = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const tasks = await Task.find({ userId: req.user!.id });
    res.json(tasks);
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404).json({
        message: "Task not found",
      });
      return;
    }

    if (task.userId !== req.user!.id) {
      res.status(403).json({
        message: "Forbidden",
      });
      return;
    }

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

export const deleteTask = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404).json({
        message: "Task not found",
      });
      return;
    }

    if (task.userId !== req.user!.id) {
      res.status(403).json({
        message: "Forbidden",
      });
      return;
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    next(err);
  }
};
