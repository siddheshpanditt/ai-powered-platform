import prisma from '../config/prisma';

export const getDashboardStats = async () => {
  const [
    totalCustomers,
    activeCustomers,
    totalProducts,
    totalChallans,
    draftChallans,
    confirmedChallans,
    recentMovements,
    recentCustomers,
    recentChallans,
    allProducts,
  ] = await Promise.all([
    prisma.customer.count(),
    prisma.customer.count({ where: { status: 'ACTIVE' } }),
    prisma.product.count(),
    prisma.salesChallan.count(),
    prisma.salesChallan.count({ where: { status: 'DRAFT' } }),
    prisma.salesChallan.count({ where: { status: 'CONFIRMED' } }),
    prisma.stockMovement.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { productName: true, sku: true } },
        createdBy: { select: { name: true } },
      },
    }),
    prisma.customer.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, customerName: true, businessName: true, status: true, customerType: true, createdAt: true },
    }),
    prisma.salesChallan.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { customerName: true } },
        createdBy: { select: { name: true } },
      },
    }),
    prisma.product.findMany({ select: { currentStock: true, minimumStockAlertQuantity: true } }),
  ]);

  const lowStockProducts = allProducts.filter(p => p.currentStock <= p.minimumStockAlertQuantity).length;

  return {
    stats: {
      totalCustomers,
      activeCustomers,
      totalProducts,
      lowStockProducts,
      totalChallans,
      draftChallans,
      confirmedChallans,
    },
    recentMovements,
    recentCustomers,
    recentChallans,
  };
};
