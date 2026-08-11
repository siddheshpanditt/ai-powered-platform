import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  // Sanitize before logging to prevent log injection
  const safeMessage = (err.message || 'Internal server error').replace(/[\r\n]/g, ' ');
  console.error(`[ERROR] ${safeMessage}`);
  sendError(res, safeMessage, 500);
};

export const notFound = (_req: Request, res: Response) => {
  sendError(res, 'Route not found', 404);
};
