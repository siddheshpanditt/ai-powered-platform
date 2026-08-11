import request from 'supertest';
import app from '../app';
import prisma from '../config/prisma';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

let adminToken: string;
let salesToken: string;
let warehouseToken: string;
let testCustomerId: number;
let testProductId: number;
let testChallanId: number;

beforeAll(async () => {
  // Clean test data
  await prisma.salesChallanItem.deleteMany();
  await prisma.salesChallan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.followUpNote.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const hashed = await bcrypt.hash('TestPass@123', 10);
  await prisma.user.createMany({
    data: [
      { email: 'test-admin@test.com', password: hashed, name: 'Test Admin', role: Role.ADMIN },
      { email: 'test-sales@test.com', password: hashed, name: 'Test Sales', role: Role.SALES },
      { email: 'test-warehouse@test.com', password: hashed, name: 'Test Warehouse', role: Role.WAREHOUSE },
    ],
  });
});

afterAll(async () => {
  await prisma.salesChallanItem.deleteMany();
  await prisma.salesChallan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.followUpNote.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

describe('Authentication', () => {
  it('should login successfully with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test-admin@test.com',
      password: 'TestPass@123',
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.password).toBeUndefined();
    adminToken = res.body.data.token;
  });

  it('should login as sales user', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test-sales@test.com',
      password: 'TestPass@123',
    });
    expect(res.status).toBe(200);
    salesToken = res.body.data.token;
  });

  it('should login as warehouse user', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test-warehouse@test.com',
      password: 'TestPass@123',
    });
    expect(res.status).toBe(200);
    warehouseToken = res.body.data.token;
  });

  it('should reject invalid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'test-admin@test.com',
      password: 'wrongpassword',
    });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return current user with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('test-admin@test.com');
  });
});

describe('Unauthorized API Access', () => {
  it('should reject request without token', async () => {
    const res = await request(app).get('/api/customers');
    expect(res.status).toBe(401);
  });

  it('should reject request with invalid token', async () => {
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', 'Bearer invalidtoken');
    expect(res.status).toBe(401);
  });
});

describe('Role Authorization', () => {
  it('should prevent warehouse user from creating customers', async () => {
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${warehouseToken}`)
      .send({ customerName: 'Test', mobileNumber: '1234567890', customerType: 'RETAIL', address: 'Test' });
    expect(res.status).toBe(403);
  });

  it('should prevent sales user from creating products', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${salesToken}`)
      .send({ productName: 'Test', sku: 'TEST-001', category: 'Test', unitPrice: 100 });
    expect(res.status).toBe(403);
  });
});

describe('Customer CRUD', () => {
  it('should create a customer', async () => {
    const res = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        customerName: 'Test Customer',
        mobileNumber: '9876543210',
        email: 'testcustomer@test.com',
        customerType: 'WHOLESALE',
        address: '123 Test Street',
        status: 'ACTIVE',
      });
    expect(res.status).toBe(201);
    expect(res.body.data.customerName).toBe('Test Customer');
    testCustomerId = res.body.data.id;
  });

  it('should list customers', async () => {
    const res = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.customers).toBeInstanceOf(Array);
  });

  it('should get customer by id', async () => {
    const res = await request(app)
      .get(`/api/customers/${testCustomerId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(testCustomerId);
  });

  it('should return 404 for non-existent customer', async () => {
    const res = await request(app)
      .get('/api/customers/999999')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});

describe('Product CRUD', () => {
  it('should create a product', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        productName: 'Test Bearing',
        sku: 'TEST-BRG-001',
        category: 'Bearings',
        unitPrice: 500,
        currentStock: 100,
        minimumStockAlertQuantity: 10,
      });
    expect(res.status).toBe(201);
    expect(res.body.data.sku).toBe('TEST-BRG-001');
    testProductId = res.body.data.id;
  });

  it('should reject duplicate SKU', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        productName: 'Another Product',
        sku: 'TEST-BRG-001',
        category: 'Bearings',
        unitPrice: 300,
      });
    expect(res.status).toBe(409);
  });
});

describe('Sales Challan Workflow', () => {
  it('should create a draft challan', async () => {
    const res = await request(app)
      .post('/api/challans')
      .set('Authorization', `Bearer ${salesToken}`)
      .send({
        customerId: testCustomerId,
        items: [{ productId: testProductId, quantity: 5 }],
      });
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('DRAFT');
    testChallanId = res.body.data.id;
  });

  it('should confirm challan and reduce stock', async () => {
    const productBefore = await prisma.product.findUnique({ where: { id: testProductId } });
    const stockBefore = productBefore!.currentStock;

    const res = await request(app)
      .patch(`/api/challans/${testChallanId}/confirm`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('CONFIRMED');

    const productAfter = await prisma.product.findUnique({ where: { id: testProductId } });
    expect(productAfter!.currentStock).toBe(stockBefore - 5);

    // Verify stock movement was created
    const movement = await prisma.stockMovement.findFirst({
      where: { productId: testProductId, movementType: 'OUT' },
    });
    expect(movement).not.toBeNull();
  });

  it('should reject duplicate confirmation', async () => {
    const res = await request(app)
      .patch(`/api/challans/${testChallanId}/confirm`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(409);
    expect(res.body.message).toContain('already confirmed');
  });

  it('should reject challan with insufficient stock', async () => {
    // Create a new challan requesting more than available stock
    const product = await prisma.product.findUnique({ where: { id: testProductId } });
    const excessiveQty = product!.currentStock + 1000;

    const createRes = await request(app)
      .post('/api/challans')
      .set('Authorization', `Bearer ${salesToken}`)
      .send({
        customerId: testCustomerId,
        items: [{ productId: testProductId, quantity: excessiveQty }],
      });
    expect(createRes.status).toBe(201);

    const confirmRes = await request(app)
      .patch(`/api/challans/${createRes.body.data.id}/confirm`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(confirmRes.status).toBe(409);
    expect(confirmRes.body.message).toContain('Insufficient stock');
  });

  it('should ensure stock never becomes negative', async () => {
    const product = await prisma.product.findUnique({ where: { id: testProductId } });
    expect(product!.currentStock).toBeGreaterThanOrEqual(0);
  });
});
