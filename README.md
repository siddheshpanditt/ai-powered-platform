# Mini ERP + CRM Operations Portal

A production-quality full-stack ERP and CRM system for wholesale/distribution companies. Built as a technical hiring assignment demonstrating end-to-end software engineering skills.

---

## Features

- **JWT Authentication** with role-based access control (ADMIN, SALES, WAREHOUSE, ACCOUNTS)
- **Customer CRM** — full CRUD, follow-up notes, search/filter/pagination
- **Product & Inventory** — product management, stock movements with transaction safety
- **Sales Challans** — draft → confirm workflow with atomic stock reduction
- **Dashboard** — real-time stats, recent activity
- **Responsive UI** — professional admin layout with sidebar, modals, toasts

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Axios |
| Backend | Node.js, TypeScript, Express.js, Prisma ORM |
| Database | MySQL |
| Auth | JWT + bcrypt |
| Testing | Jest + Supertest |
| Deployment | Vercel (frontend) + Render (backend) |

---

## Architecture

```
project/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.ts             # Seed data
│   └── src/
│       ├── config/             # Prisma client
│       ├── controllers/        # Request handlers (thin layer)
│       ├── middleware/         # Auth, validation, error handling
│       ├── routes/             # Express routers
│       ├── services/           # Business logic
│       ├── validators/         # express-validator rules
│       ├── utils/              # Response helpers, challan number generator
│       ├── types/              # TypeScript types
│       ├── app.ts              # Express app setup
│       └── server.ts           # Server entry point
├── frontend/
│   └── src/
│       ├── api/                # Axios client + API functions
│       ├── components/
│       │   ├── layout/         # AppLayout, Sidebar, TopNav, ProtectedRoute
│       │   ├── ui/             # Badge, Modal, Table, Pagination, StatCard, Spinner
│       │   └── forms/          # CustomerForm, ProductForm
│       ├── contexts/           # AuthContext
│       ├── pages/              # All page components
│       └── types/              # Shared TypeScript types
├── README.md
├── DEMO_SCRIPT.md
└── Mini_ERP_CRM.postman_collection.json
```

---

## Database Schema

### User
Stores system users with roles. Passwords are bcrypt-hashed. Never returned in API responses.

### Customer
Core CRM entity. Tracks business details, type (RETAIL/WHOLESALE/DISTRIBUTOR), status (LEAD/ACTIVE/INACTIVE), and follow-up scheduling.

### FollowUpNote
Append-only notes linked to a customer and the user who created them.

### Product
Inventory items with SKU (unique), pricing, stock levels, and warehouse location. `currentStock` is the source of truth.

### StockMovement
Immutable audit log of every stock change (IN/OUT). Created automatically on challan confirmation or manually via the stock management UI.

### SalesChallan
Sales document with status lifecycle: DRAFT → CONFIRMED or CANCELLED. `challanNumber` is auto-generated and unique.

### SalesChallanItem
Line items with **snapshot** data (productNameSnapshot, skuSnapshot, unitPriceSnapshot) so historical challans remain accurate even if product data changes.

---

## Environment Variables

### Backend (`backend/.env`)
```
DATABASE_URL="mysql://user:password@host:3306/mini_erp"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
PORT=5001
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
```

### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5001
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MySQL 8.0+

### 1. Clone and install

```bash
git clone <repo-url>
cd project

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Database Setup

Create a MySQL database:
```sql
CREATE DATABASE mini_erp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Configure environment

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

# Frontend
cd ../frontend
cp .env.example .env
# Edit VITE_API_URL if backend runs on different port
```

### 4. Run migrations

```bash
cd backend
npx prisma migrate dev --name init
```

### 5. Seed database

```bash
cd backend
npm run db:seed
```

### 6. Start backend

```bash
cd backend
npm run dev
# Runs on http://localhost:5001
```

### 7. Start frontend

```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

---

## Migration Commands

```bash
# Create and apply a new migration
npx prisma migrate dev --name <migration-name>

# Apply migrations in production
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset

# Generate Prisma client after schema changes
npx prisma generate

# Open Prisma Studio (database GUI)
npx prisma studio
```

---

## Role Permission Matrix

| Action | ADMIN | SALES | WAREHOUSE | ACCOUNTS |
|--------|-------|-------|-----------|----------|
| Login / View own profile | ✅ | ✅ | ✅ | ✅ |
| View dashboard | ✅ | ✅ | ✅ | ✅ |
| View customers | ✅ | ✅ | ✅ | ✅ |
| Create / Edit customers | ✅ | ✅ | ❌ | ❌ |
| Delete customers | ✅ | ❌ | ❌ | ❌ |
| Add follow-up notes | ✅ | ✅ | ❌ | ❌ |
| View products & stock | ✅ | ✅ | ✅ | ✅ |
| Create / Edit products | ✅ | ❌ | ✅ | ❌ |
| Record stock movements | ✅ | ❌ | ✅ | ❌ |
| View challans | ✅ | ✅ | ✅ | ✅ |
| Create draft challan | ✅ | ✅ | ❌ | ❌ |
| Confirm challan | ✅ | ✅ | ✅ | ❌ |
| Cancel challan | ✅ | ✅ | ❌ | ❌ |

---

## API Documentation

All APIs return:
```json
{ "success": true, "message": "...", "data": {} }
```

Errors:
```json
{ "success": false, "message": "...", "error": {} }
```

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/auth/me | Yes | Current user |

### Customers
| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| GET | /api/customers | All | List with search/filter/pagination |
| GET | /api/customers/:id | All | Customer detail with notes |
| POST | /api/customers | ADMIN, SALES | Create customer |
| PUT | /api/customers/:id | ADMIN, SALES | Update customer |
| DELETE | /api/customers/:id | ADMIN | Delete customer |
| POST | /api/customers/:id/follow-up-notes | ADMIN, SALES | Add note |

Query params: `search`, `status`, `customerType`, `page`, `limit`

### Products
| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| GET | /api/products | All | List with search/filter/pagination |
| GET | /api/products/:id | All | Product with stock history |
| POST | /api/products | ADMIN, WAREHOUSE | Create product |
| PUT | /api/products/:id | ADMIN, WAREHOUSE | Update product |
| GET | /api/products/stock-movements | All | All stock movements |
| POST | /api/products/stock-movements | ADMIN, WAREHOUSE | Record movement |

Query params: `search`, `category`, `lowStock`, `page`, `limit`

### Challans
| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| GET | /api/challans | All | List with filter/pagination |
| GET | /api/challans/:id | All | Challan detail with items |
| POST | /api/challans | ADMIN, SALES | Create draft challan |
| PATCH | /api/challans/:id/confirm | ADMIN, SALES, WAREHOUSE | Confirm (reduces stock) |
| PATCH | /api/challans/:id/cancel | ADMIN, SALES | Cancel draft |

### Dashboard
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/dashboard | Yes | All stats and recent data |

---

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| ADMIN | admin@example.com | Password@123 |
| SALES | sales@example.com | Password@123 |
| WAREHOUSE | warehouse@example.com | Password@123 |
| ACCOUNTS | accounts@example.com | Password@123 |

---

## Running Tests

```bash
cd backend

# Set up test database (uses same DATABASE_URL, cleans up after)
npm test
```

Tests cover:
- Login success/failure
- Unauthorized access
- Role-based authorization
- Customer CRUD
- Product creation and duplicate SKU
- Challan creation
- Challan confirmation with stock reduction
- Duplicate confirmation rejection
- Insufficient stock rejection
- Stock never goes negative

---

## Deployment

### Backend (Render)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set root directory to `backend`
4. Build command: `npm install && npm run db:generate && npm run build`
5. Start command: `npm start`
6. Add environment variables:
   - `DATABASE_URL` — your hosted MySQL connection string
   - `JWT_SECRET` — strong random secret
   - `FRONTEND_URL` — your Vercel frontend URL
   - `NODE_ENV=production`

After deploy, run migrations:
```bash
npx prisma migrate deploy
```

### Frontend (Vercel)

1. Import project on Vercel
2. Set root directory to `frontend`
3. Add environment variable:
   - `VITE_API_URL` — your Render backend URL (e.g. `https://mini-erp-backend.onrender.com`)
4. Deploy

### Database

Use any MySQL-compatible hosted service:
- **PlanetScale** (free tier, MySQL-compatible)
- **Railway** (free tier MySQL)
- **Aiven** (free tier MySQL)
- **AWS RDS** (free tier)

---

## Assumptions

1. A confirmed challan cannot be reversed — stock reduction is permanent. A return/credit note flow would be a future feature.
2. Challan cancellation only works on DRAFT status. Confirmed challans cannot be cancelled.
3. Product SKU cannot be changed after creation (it's a business identifier).
4. The ACCOUNTS role has read-only access to customers and challans.
5. Pagination defaults to 10 items per page.
6. Follow-up notes are append-only (no edit/delete) to maintain audit integrity.

---

## Known Limitations

1. No email notifications for follow-up dates
2. No invoice/PDF generation for challans
3. No return/credit note workflow
4. No multi-warehouse support
5. No product image upload
6. Tests require a running MySQL instance (no in-memory DB)

---

## Future Improvements

1. Email reminders for follow-up dates
2. PDF challan generation
3. Return/credit note workflow
4. Advanced reporting and analytics
5. Product categories as a separate entity
6. Bulk import via CSV
7. Audit log for all data changes
8. Two-factor authentication
9. Mobile app (React Native)
# mini-erp-crm-portal
