import { Request, Response } from 'express';
import * as challanService from '../services/challan.service';
import { sendSuccess, sendError } from '../utils/response';
import { ChallanStatus } from '@prisma/client';

export const getChallans = async (req: Request, res: Response) => {
  try {
    const { status, customerId, page, limit } = req.query;
    const result = await challanService.getChallans({
      status: status as ChallanStatus,
      customerId: customerId ? parseInt(customerId as string) : undefined,
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 10,
    });
    sendSuccess(res, result, 'Challans retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const getChallan = async (req: Request, res: Response) => {
  try {
    const challan = await challanService.getChallanById(parseInt(req.params.id));
    sendSuccess(res, challan, 'Challan retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const createChallan = async (req: Request, res: Response) => {
  try {
    const challan = await challanService.createDraftChallan(
      req.body.customerId,
      req.body.items,
      req.user!.userId
    );
    sendSuccess(res, challan, 'Challan created successfully', 201);
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const confirmChallan = async (req: Request, res: Response) => {
  try {
    const challan = await challanService.confirmChallan(parseInt(req.params.id));
    sendSuccess(res, challan, 'Challan confirmed successfully');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const cancelChallan = async (req: Request, res: Response) => {
  try {
    const challan = await challanService.cancelChallan(parseInt(req.params.id));
    sendSuccess(res, challan, 'Challan cancelled successfully');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};
