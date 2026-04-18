import Joi from "joi";
import type { Request, Response, NextFunction } from "express";

const tastSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().optional(),
  dueDate: Joi.date().iso().required(),
  status: Joi.string().valid("pending", "completed").default("pending"),
  categoryId: Joi.string().optional(),
  tagIds: Joi.array().items(Joi.string()).optional(),
});

const updateTastSchema = tastSchema.fork(
  ["title", "dueDate", "status"],
  (field) => field.optional(),
);  

export const validateTask = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const { error } = tastSchema.validate(req.body);

  if (error) {
    res
      .status(400)
      .json({ error: error.details[0]?.message || "validation error" });
  } else {
    next();
  }
};

export const validateUpdateTase = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const { error } = updateTastSchema.validate(req.body);

  if (error) {
    res
      .status(400)
      .json({ error: error.details[0]?.message || "validation error" });
  } else {
    next();
  }
};
