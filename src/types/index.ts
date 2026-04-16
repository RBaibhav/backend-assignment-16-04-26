import type { Request } from 'express';

export interface AuthPayload {
  id: string;
  email: string;
}

// Express's Request doesn't have `user` by default
// We extend it so TypeScript knows req.user exists in auth routes
export interface AuthRequest extends Request {
  user?: AuthPayload;
}