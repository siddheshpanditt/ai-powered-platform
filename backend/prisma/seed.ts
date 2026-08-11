import { PrismaClient, Role, CustomerType, CustomerStatus, MovementType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('Password@123', 10);

  // Users — upsert by email (stable key)
  const [admin] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@example.com' },
      update: {},
      create: { email: 'admin@example.com', password: hashedPassword, name: 'Admin User', role: Role.ADMIN },
    }),
    prisma.user.upsert({
      where: { email: 'sales@example.com' },
      update: {},
      create: { email: 'sales@example.com', password: hashedPassword, name: 'Sales User', role: Role.SALES },
    }),
    prisma.user.upsert({
      where: { email: 'warehouse@example.com' },
      update: {},
      create: { email: 'warehouse@example.com', password: hashedPassword, name: 'Warehouse User', role: Role.WAREHOUSE },
    }),
    prisma.user.upsert({
      where: { email: 'accounts@example.com' },
      update: {},
      create: { email: 'accounts@example.com', password: hashedPassword, name: 'Accounts User', role: Role.ACCOUNTS },
    }),
  ]);

  // Products — upsert by SKU (unique, stable key)
  const [p1, p2, p3, p4, p5] = await Promise.all([
    prisma.product.upsert({
      where: { sku: 'PROD-001' },
      update: {},
      create: {
        productName: 'Industrial Bearing 6205', sku: 'PROD-001', category: 'Bearings',
        unitPrice: 250.00, currentStock: 150, minimumStockAlertQuantity: 20, warehouseLocation: 'A-01-01',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'PROD-002' },
      update: {},
      create: {
        productName: 'V-Belt A40', sku: 'PROD-002', category: 'Belts',
        unitPrice: 180.00, currentStock: 8, minimumStockAlertQuantity: 15, warehouseLocation: 'B-02-03',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'PROD-003' },
      update: {},
      create: {
        productName: 'Hydraulic Oil 68 (5L)', sku: 'PROD-003', category: 'Lubricants',
        unitPrice: 850.00, currentStock: 45, minimumStockAlertQuantity: 10, warehouseLocation: 'C-01-02',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'PROD-004' },
      update: {},
      create: {
        productName: 'Gear Coupling GC-50', sku: 'PROD-004', category: 'Couplings',
        unitPrice: 1200.00, currentStock: 5, minimumStockAlertQuantity: 8, warehouseLocation: 'A-03-01',
      },
    }),
    prisma.product.upsert({
      where: { sku: 'PROD-005' },
      update: {},
      create: {
        productName: 'Chain Sprocket 40T', sku: 'PROD-005', category: 'Sprockets',
        unitPrice: 650.00, currentStock: 30, minimumStockAlertQuantity: 10, warehouseLocation: 'B-01-04',
      },
    }),
  ]);

  // Customers — check by mobile number to avoid duplicates
  const existingC1 = await prisma.customer.findFirst({ where: { mobileNumber: '9876543210' } });
  const c1 = existingC1 ?? await prisma.customer.create({
    data: {
      customerName: 'Rajesh Kumar', mobileNumber: '9876543210', email: 'rajesh@example.com',
      businessName: 'Kumar Traders', gstNumber: '27AAPFU0939F1ZV',
      customerType: CustomerType.WHOLESALE, address: '123 MG Road, Mumbai, Maharashtra 400001',
      status: CustomerStatus.ACTIVE, followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      notes: 'Key wholesale customer. Prefers bulk orders.',
    },
  });

  const existingC2 = await prisma.customer.findFirst({ where: { mobileNumber: '9123456789' } });
  const c2 = existingC2 ?? await prisma.customer.create({
    data: {
      customerName: 'Priya Sharma', mobileNumber: '9123456789', email: 'priya@example.com',
      businessName: 'Sharma Distributors', customerType: CustomerType.DISTRIBUTOR,
      address: '45 Ring Road, Delhi 110001', status: CustomerStatus.ACTIVE,
      notes: 'Distributor for North India region.',
    },
  });

  const existingC3 = await prisma.customer.findFirst({ where: { mobileNumber: '9988776655' } });
  const c3 = existingC3 ?? await prisma.customer.create({
    data: {
      customerName: 'Amit Patel', mobileNumber: '9988776655', customerType: CustomerType.RETAIL,
      address: '78 CG Road, Ahmedabad, Gujarat 380009', status: CustomerStatus.LEAD,
      followUpDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      notes: 'Interested in retail supply. Follow up needed.',
    },
  });

  // Stock movements — only create if none exist for these products
  const existingMovements = await prisma.stockMovement.count({ where: { productId: p1.id } });
  if (existingMovements === 0) {
    await prisma.stockMovement.createMany({
      data: [
        { productId: p1.id, quantityChanged: 200, movementType: MovementType.IN, reason: 'Initial stock', createdById: admin.id },
        { productId: p1.id, quantityChanged: 50, movementType: MovementType.OUT, reason: 'Sales order #001', createdById: admin.id },
        { productId: p2.id, quantityChanged: 50, movementType: MovementType.IN, reason: 'Initial stock', createdById: admin.id },
        { productId: p2.id, quantityChanged: 42, movementType: MovementType.OUT, reason: 'Sales order #002', createdById: admin.id },
        { productId: p3.id, quantityChanged: 60, movementType: MovementType.IN, reason: 'Initial stock', createdById: admin.id },
        { productId: p3.id, quantityChanged: 15, movementType: MovementType.OUT, reason: 'Sales order #003', createdById: admin.id },
        { productId: p4.id, quantityChanged: 20, movementType: MovementType.IN, reason: 'Initial stock', createdById: admin.id },
        { productId: p4.id, quantityChanged: 15, movementType: MovementType.OUT, reason: 'Sales order #004', createdById: admin.id },
        { productId: p5.id, quantityChanged: 50, movementType: MovementType.IN, reason: 'Initial stock', createdById: admin.id },
        { productId: p5.id, quantityChanged: 20, movementType: MovementType.OUT, reason: 'Sales order #005', createdById: admin.id },
      ],
    });
  }

  // Follow-up notes — only create if none exist
  const existingNotes = await prisma.followUpNote.count({ where: { customerId: c1.id } });
  if (existingNotes === 0) {
    await prisma.followUpNote.createMany({
      data: [
        { customerId: c1.id, note: 'Called customer. Interested in bulk order next month.', createdById: admin.id },
        { customerId: c2.id, note: 'Sent product catalog via email.', createdById: admin.id },
        { customerId: c3.id, note: 'First contact made. Needs follow-up in 3 days.', createdById: admin.id },
      ],
    });
  }

  console.log('Seed completed successfully!');
  console.log('\nTest credentials (all use password: Password@123):');
  console.log('  admin@example.com     - ADMIN');
  console.log('  sales@example.com     - SALES');
  console.log('  warehouse@example.com - WAREHOUSE');
  console.log('  accounts@example.com  - ACCOUNTS');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
