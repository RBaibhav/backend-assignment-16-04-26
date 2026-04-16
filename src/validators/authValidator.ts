import Joi from "joi";
import type { Request, Response, NextFunction } from "express";


const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
})

export const validateRegister = (req: Request, res: Response, next: NextFunction) : void => {
  const { error } = registerSchema.validate(req.body);
  
  if (error) {
    res.status(400).json({ error: error.details[0]?.message || "validation error" });
  } else {
    next();
  }
}