import type { Response, NextFunction } from "express";
import Task from "../models/tasks.js";
import type { AuthRequest } from "../types/index.js";
import { cancleReminder, scheduleReminder } from "../services/reminderService.js";
import { sendWebhook } from "../services/webhookService.js";

export const createTask = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const task = await Task.create({ ...req.body, userId: req.user!.id });
    scheduleReminder(task.id, task.dueDate, task.title);  // schedule reminder for the created task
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
    const { tags, category } = req.query;
    const query : any = { userId: req.user!.id };

    if (tags && typeof tags === "string") {
      const tagsArray = tags.split(",");
      query.tagIds = { $in: tagsArray }; 
    }
    
    if (category) {
      query.categoryId = category;
    }

    const tasks = await Task.find(query);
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
    
    if (updated!.status === "completed") {
      sendWebhook(updated!.id, updated!.title, new Date(), updated!.userId);  // send webhook if the task is marked as completed
      cancleReminder(updated!.id);  // cancel reminder if the task is marked as completed
    } else {
      scheduleReminder(updated!.id, updated!.dueDate, updated!.title);  // reschedule reminder if the task is updated and not completed
    }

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
    const {id} = req.params;

    if (typeof id !== "string") {
      res.status(400).json({
        message: "Invalid task ID",
      });
      return;
    }

    cancleReminder(id);
    const task = await Task.findById(id);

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
