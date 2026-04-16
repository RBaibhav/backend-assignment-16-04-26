import type { Request, Response, NextFunction } from "express";

const errorMiddleware = (
  err: Error & { status?: number },
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: "Internal Server Error" });
};


export default errorMiddleware;