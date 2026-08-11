import { Request, Response } from 'express';
import * as authService from '../services/auth.service';
import { sendSuccess, sendError } from '../utils/response';

export const login = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUser(req.body.email, req.body.password);
    sendSuccess(res, result, 'Login successful');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const me = async (req: Request, res: Response) => {
  try {
    const user = await authService.getCurrentUser(req.user!.userId);
    sendSuccess(res, user, 'User retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};
