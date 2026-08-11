import api from './client';
import type { Customer, Product, SalesChallan } from '../types';

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/api/auth/login', { email, password }),
  me: () => api.get('/api/auth/me'),
};

// Dashboard
export const dashboardApi = {
  get: () => api.get('/api/dashboard'),
};

// Customers
export const customerApi = {
  list: (params?: Record<string, unknown>) => api.get('/api/customers', { params }),
  get: (id: number) => api.get(`/api/customers/${id}`),
  create: (data: Partial<Customer>) => api.post('/api/customers', data),
  update: (id: number, data: Partial<Customer>) => api.put(`/api/customers/${id}`, data),
  delete: (id: number) => api.delete(`/api/customers/${id}`),
  addNote: (id: number, note: string) => api.post(`/api/customers/${id}/follow-up-notes`, { note }),
};

// Products
export const productApi = {
  list: (params?: Record<string, unknown>) => api.get('/api/products', { params }),
  get: (id: number) => api.get(`/api/products/${id}`),
  create: (data: Partial<Product>) => api.post('/api/products', data),
  update: (id: number, data: Partial<Product>) => api.put(`/api/products/${id}`, data),
  stockMovements: (params?: Record<string, unknown>) => api.get('/api/products/stock-movements', { params }),
  addStockMovement: (data: { productId: number; quantityChanged: number; movementType: string; reason: string }) =>
    api.post('/api/products/stock-movements', data),
};

// Challans
export const challanApi = {
  list: (params?: Record<string, unknown>) => api.get('/api/challans', { params }),
  get: (id: number) => api.get(`/api/challans/${id}`),
  create: (data: { customerId: number; items: { productId: number; quantity: number }[] }) =>
    api.post('/api/challans', data),
  confirm: (id: number) => api.patch(`/api/challans/${id}/confirm`),
  cancel: (id: number) => api.patch(`/api/challans/${id}/cancel`),
};
