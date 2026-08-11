export type Role = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';
export type CustomerType = 'RETAIL' | 'WHOLESALE' | 'DISTRIBUTOR';
export type CustomerStatus = 'LEAD' | 'ACTIVE' | 'INACTIVE';
export type MovementType = 'IN' | 'OUT';
export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface Customer {
  id: number;
  customerName: string;
  mobileNumber: string;
  email?: string;
  businessName?: string;
  gstNumber?: string;
  customerType: CustomerType;
  address: string;
  status: CustomerStatus;
  followUpDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  followUpNotes?: FollowUpNote[];
  _count?: { challans: number };
}

export interface FollowUpNote {
  id: number;
  customerId: number;
  note: string;
  createdById: number;
  createdAt: string;
  createdBy: { id: number; name: string };
}

export interface Product {
  id: number;
  productName: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minimumStockAlertQuantity: number;
  warehouseLocation?: string;
  createdAt: string;
  updatedAt: string;
  stockMovements?: StockMovement[];
}

export interface StockMovement {
  id: number;
  productId: number;
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
  createdById: number;
  createdAt: string;
  product?: { productName: string; sku: string };
  createdBy?: { name: string };
}

export interface SalesChallan {
  id: number;
  challanNumber: string;
  customerId: number;
  status: ChallanStatus;
  totalQuantity: number;
  createdById: number;
  createdAt: string;
  updatedAt: string;
  customer: { id: number; customerName: string; businessName?: string; mobileNumber: string };
  createdBy: { id: number; name: string };
  items: SalesChallanItem[];
}

export interface SalesChallanItem {
  id: number;
  challanId: number;
  productId: number;
  productNameSnapshot: string;
  skuSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  totalPrice: number;
  product?: { id: number; productName: string; sku: string };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface DashboardStats {
  stats: {
    totalCustomers: number;
    activeCustomers: number;
    totalProducts: number;
    lowStockProducts: number;
    totalChallans: number;
    draftChallans: number;
    confirmedChallans: number;
  };
  recentMovements: StockMovement[];
  recentCustomers: Customer[];
  recentChallans: SalesChallan[];
}
