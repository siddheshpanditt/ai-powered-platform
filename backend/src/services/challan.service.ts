import prisma from '../config/prisma';
import { ChallanStatus, MovementType, Prisma } from '@prisma/client';
import { generateChallanNumber } from '../utils/challan';

interface ChallanItem {
  productId: number;
  quantity: number;
}

interface ChallanFilters {
  status?: ChallanStatus;
  customerId?: number;
  page?: number;
  limit?: number;
}

const challanInclude = {
  customer: { select: { id: true, customerName: true, businessName: true, mobileNumber: true } },
  createdBy: { select: { id: true, name: true } },
  items: {
    include: { product: { select: { id: true, productName: true, sku: true } } },
  },
};

export const getChallans = async (filters: ChallanFilters) => {
  const { status, customerId, page = 1, limit = 10 } = filters;
  const skip = (page - 1) * limit;

  const where: Prisma.SalesChallanWhereInput = {
    ...(status && { status }),
    ...(customerId && { customerId }),
  };

  const [challans, total] = await Promise.all([
    prisma.salesChallan.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: challanInclude,
    }),
    prisma.salesChallan.count({ where }),
  ]);

  return { challans, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getChallanById = async (id: number) => {
  const challan = await prisma.salesChallan.findUnique({
    where: { id },
    include: challanInclude,
  });
  if (!challan) throw { status: 404, message: 'Challan not found' };
  return challan;
};

export const createDraftChallan = async (
  customerId: number,
  items: ChallanItem[],
  createdById: number
) => {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) throw { status: 404, message: 'Customer not found' };

  const productIds = items.map(i => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

  if (products.length !== productIds.length) {
    throw { status: 404, message: 'One or more products not found' };
  }

  const productMap = new Map(products.map(p => [p.id, p]));
  let totalQuantity = 0;
  let challanNumber: string;

  // Ensure unique challan number
  do {
    challanNumber = generateChallanNumber();
  } while (await prisma.salesChallan.findUnique({ where: { challanNumber } }));

  const challanItems = items.map(item => {
    const product = productMap.get(item.productId)!;
    totalQuantity += item.quantity;
    return {
      productId: item.productId,
      productNameSnapshot: product.productName,
      skuSnapshot: product.sku,
      unitPriceSnapshot: product.unitPrice,
      quantity: item.quantity,
      totalPrice: Number(product.unitPrice) * item.quantity,
    };
  });

  return prisma.salesChallan.create({
    data: {
      challanNumber,
      customerId,
      status: ChallanStatus.DRAFT,
      totalQuantity,
      createdById,
      items: { create: challanItems },
    },
    include: challanInclude,
  });
};

export const confirmChallan = async (id: number) => {
  return prisma.$transaction(async (tx) => {
    const challan = await tx.salesChallan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!challan) throw { status: 404, message: 'Challan not found' };
    if (challan.status === ChallanStatus.CONFIRMED) {
      throw { status: 409, message: 'Challan is already confirmed' };
    }
    if (challan.status === ChallanStatus.CANCELLED) {
      throw { status: 409, message: 'Cannot confirm a cancelled challan' };
    }

    // Check stock for all items first
    for (const item of challan.items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) throw { status: 404, message: `Product not found: ${item.productNameSnapshot}` };

      if (product.currentStock < item.quantity) {
        throw {
          status: 409,
          message: `Insufficient stock for product ${product.productName}. Available: ${product.currentStock}, Requested: ${item.quantity}.`,
        };
      }
    }

    // All checks passed — reduce stock and create movements
    for (const item of challan.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { currentStock: { decrement: item.quantity } },
      });

      await tx.stockMovement.create({
        data: {
          productId: item.productId,
          quantityChanged: item.quantity,
          movementType: MovementType.OUT,
          reason: `Challan ${challan.challanNumber} confirmed`,
          createdById: challan.createdById,
        },
      });
    }

    return tx.salesChallan.update({
      where: { id },
      data: { status: ChallanStatus.CONFIRMED },
      include: challanInclude,
    });
  });
};

export const cancelChallan = async (id: number) => {
  const challan = await prisma.salesChallan.findUnique({ where: { id } });
  if (!challan) throw { status: 404, message: 'Challan not found' };
  if (challan.status === ChallanStatus.CONFIRMED) {
    throw { status: 409, message: 'Cannot cancel a confirmed challan' };
  }
  if (challan.status === ChallanStatus.CANCELLED) {
    throw { status: 409, message: 'Challan is already cancelled' };
  }

  return prisma.salesChallan.update({
    where: { id },
    data: { status: ChallanStatus.CANCELLED },
    include: challanInclude,
  });
};
