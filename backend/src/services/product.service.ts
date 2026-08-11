import prisma from '../config/prisma';
import { MovementType, Prisma } from '@prisma/client';

interface ProductFilters {
  search?: string;
  category?: string;
  lowStock?: boolean;
  page?: number;
  limit?: number;
}

export const getProducts = async (filters: ProductFilters) => {
  const { search, category, lowStock, page = 1, limit = 10 } = filters;
  const skip = (page - 1) * limit;

  const baseWhere: Prisma.ProductWhereInput = {
    ...(search && {
      OR: [
        { productName: { contains: search } },
        { sku: { contains: search } },
        { category: { contains: search } },
      ],
    }),
    ...(category && { category }),
  };

  if (lowStock) {
    // Fetch all matching base filter, then filter low stock in JS (Prisma can't compare two columns)
    const all = await prisma.product.findMany({ where: baseWhere, orderBy: { createdAt: 'desc' } });
    const filtered = all.filter(p => p.currentStock <= p.minimumStockAlertQuantity);
    const total = filtered.length;
    return { products: filtered.slice(skip, skip + limit), total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({ where: baseWhere, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.product.count({ where: baseWhere }),
  ]);

  return { products, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getProductById = async (id: number) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      stockMovements: {
        include: { createdBy: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  });
  if (!product) throw { status: 404, message: 'Product not found' };
  return product;
};

export const createProduct = async (data: {
  productName: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock?: number;
  minimumStockAlertQuantity?: number;
  warehouseLocation?: string;
}) => {
  const existing = await prisma.product.findUnique({ where: { sku: data.sku } });
  if (existing) throw { status: 409, message: 'SKU already exists' };
  return prisma.product.create({ data });
};

export const updateProduct = async (id: number, data: {
  productName?: string;
  category?: string;
  unitPrice?: number;
  currentStock?: number;
  minimumStockAlertQuantity?: number;
  warehouseLocation?: string;
}) => {
  const exists = await prisma.product.findUnique({ where: { id } });
  if (!exists) throw { status: 404, message: 'Product not found' };
  // SKU is intentionally excluded from updates — it is a permanent business identifier
  const { ...updateData } = data;
  return prisma.product.update({ where: { id }, data: updateData });
};

export const createStockMovement = async (
  productId: number,
  quantityChanged: number,
  movementType: MovementType,
  reason: string,
  createdById: number
) => {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product) throw { status: 404, message: 'Product not found' };

    if (movementType === MovementType.OUT && product.currentStock < quantityChanged) {
      throw {
        status: 409,
        message: `Insufficient stock for product ${product.productName}. Available: ${product.currentStock}, Requested: ${quantityChanged}.`,
      };
    }

    const newStock = movementType === MovementType.IN
      ? product.currentStock + quantityChanged
      : product.currentStock - quantityChanged;

    const [movement] = await Promise.all([
      tx.stockMovement.create({
        data: { productId, quantityChanged, movementType, reason, createdById },
        include: { product: { select: { productName: true, sku: true } }, createdBy: { select: { name: true } } },
      }),
      tx.product.update({ where: { id: productId }, data: { currentStock: newStock } }),
    ]);

    return movement;
  });
};

export const getStockMovements = async (productId?: number, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const where = productId ? { productId } : {};

  const [movements, total] = await Promise.all([
    prisma.stockMovement.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { productName: true, sku: true } },
        createdBy: { select: { name: true } },
      },
    }),
    prisma.stockMovement.count({ where }),
  ]);

  return { movements, total, page, limit, totalPages: Math.ceil(total / limit) };
};
