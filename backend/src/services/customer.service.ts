import prisma from '../config/prisma';
import { CustomerType, CustomerStatus, Prisma } from '@prisma/client';

interface CustomerFilters {
  search?: string;
  status?: CustomerStatus;
  customerType?: CustomerType;
  page?: number;
  limit?: number;
}

export const getCustomers = async (filters: CustomerFilters) => {
  const { search, status, customerType, page = 1, limit = 10 } = filters;
  const skip = (page - 1) * limit;

  const where: Prisma.CustomerWhereInput = {
    ...(search && {
      OR: [
        { customerName: { contains: search } },
        { mobileNumber: { contains: search } },
        { businessName: { contains: search } },
        { email: { contains: search } },
      ],
    }),
    ...(status && { status }),
    ...(customerType && { customerType }),
  };

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.customer.count({ where }),
  ]);

  return { customers, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getCustomerById = async (id: number) => {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      followUpNotes: {
        include: { createdBy: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { challans: true } },
    },
  });
  if (!customer) throw { status: 404, message: 'Customer not found' };
  return customer;
};

export const createCustomer = async (data: Prisma.CustomerCreateInput) => {
  return prisma.customer.create({ data });
};

export const updateCustomer = async (id: number, data: Prisma.CustomerUpdateInput) => {
  const exists = await prisma.customer.findUnique({ where: { id } });
  if (!exists) throw { status: 404, message: 'Customer not found' };
  return prisma.customer.update({ where: { id }, data });
};

export const deleteCustomer = async (id: number) => {
  const exists = await prisma.customer.findUnique({ where: { id } });
  if (!exists) throw { status: 404, message: 'Customer not found' };
  return prisma.customer.delete({ where: { id } });
};

export const addFollowUpNote = async (customerId: number, note: string, createdById: number) => {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) throw { status: 404, message: 'Customer not found' };

  return prisma.followUpNote.create({
    data: { customerId, note, createdById },
    include: { createdBy: { select: { id: true, name: true } } },
  });
};
