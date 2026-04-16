import type { Request, Response, NextFunction } from "express";
import { UniqueConstraintError, ValidationError } from "sequelize";

const errorMiddleware = (
  err: Error & { status?: number },
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  console.error(err);

  if (err instanceof UniqueConstraintError) {
    res.status(409).json({ message: "Email already in use" });
    return;
  }

  if (err instanceof ValidationError) {
    res.status(400).json({ message: err.errors.map((e) => e.message).join(", ") });
    return;
  }

  res.status(err.status || 500).json({ message: err.message || "Internal Server Error" });
};

export default errorMiddleware;