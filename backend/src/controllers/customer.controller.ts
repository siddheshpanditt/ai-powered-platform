import { Request, Response } from 'express';
import * as customerService from '../services/customer.service';
import { sendSuccess, sendError } from '../utils/response';
import { CustomerStatus, CustomerType } from '@prisma/client';

export const getCustomers = async (req: Request, res: Response) => {
  try {
    const { search, status, customerType, page, limit } = req.query;
    const result = await customerService.getCustomers({
      search: search as string,
      status: status as CustomerStatus,
      customerType: customerType as CustomerType,
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 10,
    });
    sendSuccess(res, result, 'Customers retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const getCustomer = async (req: Request, res: Response) => {
  try {
    const customer = await customerService.getCustomerById(parseInt(req.params.id));
    sendSuccess(res, customer, 'Customer retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const customer = await customerService.createCustomer(req.body);
    sendSuccess(res, customer, 'Customer created successfully', 201);
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const updateCustomer = async (req: Request, res: Response) => {
  try {
    const customer = await customerService.updateCustomer(parseInt(req.params.id), req.body);
    sendSuccess(res, customer, 'Customer updated successfully');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const deleteCustomer = async (req: Request, res: Response) => {
  try {
    await customerService.deleteCustomer(parseInt(req.params.id));
    sendSuccess(res, null, 'Customer deleted successfully');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const addFollowUpNote = async (req: Request, res: Response) => {
  try {
    const note = await customerService.addFollowUpNote(
      parseInt(req.params.id),
      req.body.note,
      req.user!.userId
    );
    sendSuccess(res, note, 'Follow-up note added', 201);
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};
