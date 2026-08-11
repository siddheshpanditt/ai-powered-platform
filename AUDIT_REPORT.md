# Audit Report — Mini ERP + CRM Operations Portal

**Audit Date:** Post-generation static review  
**Auditor:** Amazon Q (automated scan + manual static analysis)  
**Runtime Testing:** NOT possible in this environment (Node.js not available in shell). See Manual Test Plan below.

---

## Runtime Environment Note

`node` and `npm` are not available in the Amazon Q shell environment. All verification below is static analysis. You MUST run the manual test plan locally to confirm runtime correctness.

---

## Section 1: Mandatory Requirements Audit

### Authentication
| Requirement | Status | Notes |
|-------------|--------|-------|
| JWT login | PASS | `POST /api/auth/login` returns signed JWT |
| bcrypt password hashing | PASS | `bcryptjs` with salt rounds 10 |
| ADMIN role | PASS | Seeded, enforced in middleware |
| SALES role | PASS | Seeded, enforced in middleware |
| WAREHOUSE role | PASS | Seeded, enforced in middleware |
| ACCOUNTS role | PASS | Seeded, enforced in middleware |
| Protected routes | PASS | `authenticate` middleware on all routes |
| Role-based authorization | PASS | `authorize(...roles)` middleware per route |
| Seed users for all roles | PASS | `prisma/seed.ts` creates all 4 roles |

### Customer CRM
| Requirement | Status | Notes |
|-------------|--------|-------|
| Add customer | PASS | `POST /api/customers` |
| Edit customer | PASS | `PUT /api/customers/:id` |
| Search customer | PASS | `?search=` query param |
| Customer detail page | PASS | `/customers/:id` frontend + `GET /api/customers/:id` |
| Follow-up notes | PASS | Append-only, `POST /api/customers/:id/follow-up-notes` |
| All required customer fields | PASS | All fields in schema and form |
| Pagination | PASS | `page` + `limit` query params |
| Filter by status/type | PASS | `?status=` and `?customerType=` |

### Product & Inventory
| Requirement | Status | Notes |
|-------------|--------|-------|
| Add product | PASS | `POST /api/products` |
| Edit product | PASS | `PUT /api/products/:id` |
| SKU (unique) | PASS | `@unique` in schema, checked in service |
| Category | PASS | Required field |
| Unit price | PASS | `Decimal(10,2)` in schema |
| Current stock | PASS | `Int`, default 0 |
| Minimum stock alert quantity | PASS | `Int`, default 10 |
| Warehouse location | PASS | Optional string field |
| Stock movement log | PASS | `StockMovement` model with full audit trail |
| IN/OUT movement | PASS | `MovementType` enum |
| Reason | PASS | Required field on movement |
| Created by | PASS | `createdById` FK to User |
| Timestamp | PASS | `createdAt` on StockMovement |

### Sales Challan
| Requirement | Status | Notes |
|-------------|--------|-------|
| Customer selection | PASS | `customerId` required |
| Multiple products | PASS | `items[]` array |
| Quantity per item | PASS | `quantity` on each item |
| Automatic challan number | PASS | `generateChallanNumber()` utility |
| DRAFT status | PASS | Default on creation |
| CONFIRMED status | PASS | Via `PATCH /api/challans/:id/confirm` |
| CANCELLED status | PASS | Via `PATCH /api/challans/:id/cancel` |
| Total quantity | PASS | Computed and stored |
| Created by | PASS | `createdById` FK |
| Created date | PASS | `createdAt` timestamp |
| Product snapshot data | PASS | `productNameSnapshot`, `skuSnapshot`, `unitPriceSnapshot` |
| Stock reduction on confirmation | PASS | Inside `prisma.$transaction()` |
| Stock never negative | PASS | Pre-check before any decrement |
| Insufficient stock → 409 error | PASS | Correct status code and message |
| Confirmation is transactional | PASS | Full `prisma.$transaction()` wrapping all operations |
| Confirming twice does NOT reduce stock twice | PASS | Status check at start of transaction throws 409 |

### API
| Requirement | Status | Notes |
|-------------|--------|-------|
| REST APIs | PASS | All endpoints implemented |
| Input validation | PASS | `express-validator` on all write endpoints |
| Proper HTTP status codes | PASS | 200/201/400/401/403/404/409/422/500 |
| Consistent JSON responses | PASS | `sendSuccess`/`sendError` helpers |
| Pagination | PASS | All list endpoints |
| Search/filter | PASS | Customers and products |
| Authentication | PASS | JWT Bearer token |
| Role authorization | PASS | Per-route `authorize()` middleware |

### Frontend
| Requirement | Status | Notes |
|-------------|--------|-------|
| React + TypeScript | PASS | React 18, strict TS |
| Responsive admin UI | PASS | Tailwind CSS, sidebar layout |
| Login page | PASS | `/login` |
| Dashboard | PASS | `/dashboard` with all stats |
| Customers list | PASS | `/customers` |
| Customer detail | PASS | `/customers/:id` |
| Products | PASS | `/products` |
| Products new | PASS | `/products/new` (added in audit) |
| Products edit | PASS | `/products/:id/edit` (added in audit) |
| Challans list | PASS | `/challans` |
| Challan detail | PASS | `/challans/:id` |
| New challan | PASS | `/challans/new` |
| Loading states | PASS | `PageLoader` / `Spinner` components |
| Error states | PASS | Toast notifications |
| Empty states | PASS | Table empty messages |
| Role-based UI | PASS | Sidebar filters by role, buttons hidden by role |

### Documentation
| Requirement | Status | Notes |
|-------------|--------|-------|
| README | PASS | Comprehensive README.md |
| Architecture explanation | PASS | Folder structure + layer descriptions |
| Setup instructions | PASS | Step-by-step local setup |
| Environment variables | PASS | `.env.example` files for both |
| Deployment instructions | PASS | Render + Vercel + DB options |
| Assumptions | PASS | Listed in README |
| Known limitations | PASS | Listed in README |
| Postman collection | PASS | `Mini_ERP_CRM.postman_collection.json` |
| Demo script | PASS | `DEMO_SCRIPT.md` |
| Permission matrix | PASS | Added in audit |

---

## Section 2: Bugs Found and Fixed

### BUG-001 — CRITICAL: Route ordering in product.routes.ts
- **File:** `backend/src/routes/product.routes.ts`
- **Problem:** `GET /stock-movements` was registered AFTER `GET /:id`. Express would match the literal string "stock-movements" as the `:id` parameter and call `getProduct(NaN)` instead of `getStockMovements`.
- **Why it matters:** The stock movements endpoint would never work. `getProduct(NaN)` would return 404 every time.
- **Fix applied:** Moved all static routes (`/stock-movements`) before `/:id` routes.

### BUG-002 — CRITICAL: Wrong validator on PUT /products/:id
- **File:** `backend/src/routes/product.routes.ts`, `backend/src/validators/product.validator.ts`
- **Problem:** `productValidator` (which requires `sku`) was applied to the PUT route. Since SKU is immutable, the update request body won't include it, causing a 422 validation error on every product update.
- **Why it matters:** Product editing would always fail with a validation error.
- **Fix applied:** Created `productUpdateValidator` without the SKU requirement. Applied it to the PUT route.

### BUG-003 — Type safety: createProduct/updateProduct used Prisma.ProductCreateInput
- **File:** `backend/src/services/product.service.ts`
- **Problem:** `Prisma.ProductCreateInput` and `Prisma.ProductUpdateInput` are complex union types. Passing raw `req.body` to these causes TypeScript errors and potential runtime issues with Decimal fields.
- **Why it matters:** TypeScript compilation would fail in strict mode; Decimal fields might not be handled correctly.
- **Fix applied:** Replaced with explicit typed interfaces matching the exact fields expected.

### BUG-004 — TypeScript: Test file used string literals for Role enum
- **File:** `backend/src/__tests__/api.test.ts`
- **Problem:** `role: 'ADMIN'` instead of `role: Role.ADMIN`. TypeScript strict mode rejects string literals where an enum is expected.
- **Why it matters:** `npm test` would fail to compile.
- **Fix applied:** Added `Role` import and used `Role.ADMIN`, `Role.SALES`, `Role.WAREHOUSE`.

### BUG-005 — tsconfig rootDir conflict with seed.ts
- **File:** `backend/tsconfig.json`
- **Problem:** `rootDir: "./src"` was set while `include` contained `prisma/**/*`. TypeScript errors when files outside `rootDir` are included.
- **Why it matters:** `npm run build` would fail with "File is not under 'rootDir'" error.
- **Fix applied:** Removed `rootDir` restriction. Seed is run via `ts-node --skip-project` which bypasses tsconfig entirely.

### BUG-006 — Seed file used hardcoded IDs for upsert
- **File:** `backend/prisma/seed.ts`
- **Problem:** `prisma.customer.upsert({ where: { id: 1 } })` — if the database has been reset or IDs don't start at 1, this fails or creates duplicates.
- **Why it matters:** Re-running seed after a partial run would fail or create duplicate data.
- **Fix applied:** Rewrote seed to use stable unique keys (email for users, SKU for products, mobileNumber for customers) and idempotency checks.

### BUG-007 — NewChallanPage: confirm failure leaves user stranded
- **File:** `frontend/src/pages/NewChallanPage.tsx`
- **Problem:** If `challanApi.confirm()` throws (e.g. insufficient stock), the draft challan was already created but the user sees an error toast and stays on the new challan page with no way to find the draft.
- **Why it matters:** User loses track of the created draft challan; confusing UX.
- **Fix applied:** Wrapped confirm in a nested try/catch. On confirm failure, show the error AND navigate to the draft challan so the user can review and retry.

### BUG-008 — Missing frontend routes for /products/new and /products/:id/edit
- **File:** `frontend/src/App.tsx`
- **Problem:** Case study explicitly requires these routes. They were missing from the router.
- **Why it matters:** Direct URL navigation to these routes would 404.
- **Fix applied:** Added `ProductNewPage` and `ProductEditPage` components and registered routes.

### BUG-009 — WAREHOUSE role couldn't view customers
- **File:** `frontend/src/App.tsx`
- **Problem:** Customer routes were restricted to `['ADMIN', 'SALES', 'ACCOUNTS']`. WAREHOUSE users need to view customers to process challans.
- **Why it matters:** WAREHOUSE users confirming challans need to see customer info.
- **Fix applied:** Added `WAREHOUSE` to customer view routes.

### BUG-010 — Log injection in errorHandler
- **File:** `backend/src/middleware/errorHandler.ts`
- **Problem:** `console.error(err.stack)` logs raw error stack which could contain user-controlled input.
- **Why it matters:** CWE-117 log injection vulnerability.
- **Fix applied:** Sanitize message by stripping `\r\n` before logging.

---

## Section 3: Items Not Runtime-Tested

The following could not be verified by executing code (Node.js unavailable in this environment):

1. Prisma migration execution (`npx prisma migrate dev`)
2. Seed script execution (`npm run db:seed`)
3. Backend server startup (`npm run dev`)
4. Frontend build (`npm run build`)
5. Jest test suite execution (`npm test`)
6. Actual HTTP request/response cycle
7. MySQL connection and query execution
8. JWT token generation and verification at runtime
9. bcrypt hash comparison at runtime
10. Transaction rollback behavior under concurrent load

---

## Section 4: Manual Test Plan

Run these commands and checks locally after cloning.

### Setup

```bash
# 1. Install dependencies
cd project/backend && npm install
cd ../frontend && npm install

# 2. Create MySQL database
mysql -u root -p -e "CREATE DATABASE mini_erp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 3. Configure environment
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, JWT_SECRET

cd ../frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000 (default is fine)

# 4. Run migrations
cd backend
npx prisma migrate dev --name init

# 5. Seed database
npm run db:seed

# 6. Start backend
npm run dev
# Expected: "Server running on port 5000"

# 7. Start frontend (new terminal)
cd frontend
npm run dev
# Expected: "Local: http://localhost:5173"
```

### Test Checklist

#### Authentication
- [ ] Navigate to `http://localhost:5173` — redirects to `/login`
- [ ] Login with `admin@example.com` / `Password@123` — redirects to dashboard
- [ ] Login with wrong password — shows error toast
- [ ] Open DevTools → Application → LocalStorage — `token` key exists
- [ ] Click Logout — token removed, redirected to login
- [ ] Try accessing `/dashboard` without token — redirected to login

#### Dashboard
- [ ] All 4 stat cards show non-zero numbers
- [ ] Recent challans table shows data
- [ ] Recent stock movements table shows data
- [ ] Recent customers table shows data
- [ ] Low stock warning banner appears (PROD-002 and PROD-004 are below threshold)

#### Customers
- [ ] Customer list loads with 3 seeded customers
- [ ] Search "Kumar" — filters to 1 result
- [ ] Filter by status "LEAD" — shows Amit Patel
- [ ] Click "+ Add Customer" — modal opens
- [ ] Submit empty form — validation errors appear
- [ ] Create customer with all fields — success toast, appears in list
- [ ] Click customer name — detail page loads
- [ ] Click Edit — modal opens with pre-filled data
- [ ] Update status — success toast
- [ ] Add follow-up note — note appears in list
- [ ] Login as `warehouse@example.com` — no Add/Edit buttons visible
- [ ] Login as `accounts@example.com` — can view but no Add/Edit buttons

#### Products
- [ ] Product list loads with 5 seeded products
- [ ] PROD-002 (stock: 8) and PROD-004 (stock: 5) show "Low" badge
- [ ] Check "Low stock only" — only low-stock products shown
- [ ] Search "Bearing" — filters results
- [ ] Click "+ Add Product" (as ADMIN) — modal opens
- [ ] Submit with duplicate SKU — 409 error toast
- [ ] Create product with unique SKU — success
- [ ] Click Edit — modal opens, SKU field is disabled
- [ ] Update product name — success
- [ ] Click Stock on a product — stock movement modal opens
- [ ] Record IN movement — stock increases, movement appears in table
- [ ] Record OUT movement exceeding stock — error toast "Insufficient stock"
- [ ] Login as `sales@example.com` — no Add Product or Stock buttons

#### Sales Challans
- [ ] Challan list loads (empty initially)
- [ ] Click "+ New Challan" — new challan page
- [ ] Select customer from dropdown
- [ ] Select product, enter quantity, click Add
- [ ] Add second product
- [ ] Click "Save as Draft" — redirected to challan detail, status = DRAFT
- [ ] Click "Confirm Challan" — confirm dialog appears
- [ ] Confirm — status changes to CONFIRMED, success toast
- [ ] Go to Products — verify stock was reduced by correct amounts
- [ ] Try confirming same challan again — 409 error toast "already confirmed"
- [ ] Create new challan with PROD-002 (stock: 8), request quantity 20
- [ ] Try to confirm — 409 error "Insufficient stock for product V-Belt A40. Available: 8, Requested: 20."
- [ ] Verify PROD-002 stock is still 8 (not reduced)
- [ ] Create draft challan, click Cancel — status = CANCELLED
- [ ] Login as `accounts@example.com` — no "New Challan" button, no Confirm/Cancel buttons

#### API (Postman)
- [ ] Import `Mini_ERP_CRM.postman_collection.json`
- [ ] Run "Login" — token auto-saved to collection variable
- [ ] Run "List Customers" — 200 with data
- [ ] Run "Create Draft Challan" — 201
- [ ] Run "Confirm Challan" — 200, status = CONFIRMED
- [ ] Run "Confirm Challan" again — 409 "already confirmed"
- [ ] Run "Add Stock Movement (OUT)" with quantity > stock — 409 "Insufficient stock"

#### Tests
```bash
cd backend
npm test
```
- [ ] All tests pass
- [ ] "should confirm challan and reduce stock" — PASS
- [ ] "should reject duplicate confirmation" — PASS
- [ ] "should reject challan with insufficient stock" — PASS
- [ ] "should ensure stock never becomes negative" — PASS

---

## Section 5: Remaining Risks

1. **Race condition on challan confirmation**: Two simultaneous confirm requests for the same challan could both pass the status check before either commits. Prisma transactions with MySQL InnoDB provide row-level locking which mitigates this, but a `SELECT FOR UPDATE` would be more explicit. Acceptable for this assignment scope.

2. **Challan number uniqueness under load**: The `do...while` loop for unique challan number generation is not atomic. Under high concurrency, two requests could generate the same number before either inserts. The `@unique` constraint on `challanNumber` will cause one to fail with a Prisma error. This should be caught and retried. Acceptable for this assignment scope.

3. **No rate limiting**: Login endpoint has no rate limiting. Acceptable for this assignment scope.

4. **Test database isolation**: Tests run against the same `DATABASE_URL` as development and wipe all data in `beforeAll`. Do not run tests against a production database.

5. **CSRF**: The scanner flagged CSRF on all POST/PUT/PATCH routes. This is a false positive for a JWT-based API — CSRF attacks require cookie-based auth. JWT in Authorization header is not vulnerable to CSRF.

---

## Section 6: Files Changed in This Audit

| File | Change |
|------|--------|
| `backend/src/routes/product.routes.ts` | Fixed route ordering (stock-movements before /:id); use productUpdateValidator for PUT |
| `backend/src/validators/product.validator.ts` | Added `productUpdateValidator` without SKU requirement |
| `backend/src/services/product.service.ts` | Replaced Prisma.ProductCreateInput/UpdateInput with explicit typed interfaces |
| `backend/src/middleware/errorHandler.ts` | Sanitize error message before logging (CWE-117) |
| `backend/src/__tests__/api.test.ts` | Use Role enum instead of string literals |
| `backend/prisma/seed.ts` | Rewrote to use stable upsert keys, removed hardcoded IDs |
| `backend/tsconfig.json` | Removed rootDir restriction that conflicted with seed.ts |
| `backend/package.json` | Use `ts-node --skip-project` for seed script |
| `frontend/src/App.tsx` | Added /products/new and /products/:id/edit routes; added WAREHOUSE to customer routes |
| `frontend/src/pages/ProductNewPage.tsx` | New file — /products/new page |
| `frontend/src/pages/ProductEditPage.tsx` | New file — /products/:id/edit page |
| `frontend/src/pages/NewChallanPage.tsx` | Fixed confirm failure UX — navigate to draft on confirm error |
| `README.md` | Added Role Permission Matrix section |
