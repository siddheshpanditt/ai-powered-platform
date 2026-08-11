import { Request, Response } from 'express';
import * as productService from '../services/product.service';
import { sendSuccess, sendError } from '../utils/response';
import { MovementType } from '@prisma/client';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const { search, category, lowStock, page, limit } = req.query;
    const result = await productService.getProducts({
      search: search as string,
      category: category as string,
      lowStock: lowStock === 'true',
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 10,
    });
    sendSuccess(res, result, 'Products retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const getProduct = async (req: Request, res: Response) => {
  try {
    const product = await productService.getProductById(parseInt(req.params.id));
    sendSuccess(res, product, 'Product retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const product = await productService.createProduct(req.body);
    sendSuccess(res, product, 'Product created successfully', 201);
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const product = await productService.updateProduct(parseInt(req.params.id), req.body);
    sendSuccess(res, product, 'Product updated successfully');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const addStockMovement = async (req: Request, res: Response) => {
  try {
    const movement = await productService.createStockMovement(
      req.body.productId,
      req.body.quantityChanged,
      req.body.movementType as MovementType,
      req.body.reason,
      req.user!.userId
    );
    sendSuccess(res, movement, 'Stock movement recorded', 201);
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};

export const getStockMovements = async (req: Request, res: Response) => {
  try {
    const { productId, page, limit } = req.query;
    const result = await productService.getStockMovements(
      productId ? parseInt(productId as string) : undefined,
      page ? parseInt(page as string) : 1,
      limit ? parseInt(limit as string) : 20
    );
    sendSuccess(res, result, 'Stock movements retrieved');
  } catch (err: any) {
    sendError(res, err.message, err.status || 500);
  }
};
