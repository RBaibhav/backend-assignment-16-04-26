import type { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { AuthRequest, AuthPayload } from "../types/index.js";

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) : void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;
  
  if (!token) {
    res.status(401).json({message : "No token provided"});
    return;
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({message : "Invalid token or expired token"});
  }
}


export default authMiddleware;