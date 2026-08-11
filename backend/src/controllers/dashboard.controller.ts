import { Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service';
import { sendSuccess, sendError } from '../utils/response';

export const getDashboard = async (_req: Request, res: Response) => {
  try {
    const data = await dashboardService.getDashboardStats();
    sendSuccess(res, data, 'Dashboard data retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};
