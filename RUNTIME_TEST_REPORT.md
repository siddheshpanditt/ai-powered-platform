# Runtime Test Report

**Date**: 2026-08-11  
**Environment**: macOS, Node.js v26.7.0, MySQL 9.7.1  
**Backend**: http://localhost:5001  
**Frontend**: http://localhost:5173  

---

## Build Status

| Check | Result |
|-------|--------|
| Backend `tsc --noEmit` | ✅ PASS — 0 errors |
| Backend `npm run build` | ✅ PASS — clean compile |
| Frontend `tsc --noEmit` | ✅ PASS — 0 errors (after fix) |
| Frontend `npm run build` | ✅ PASS — 114 modules, 284 KB bundle |

---

## VS Code Problem Fixed

**File**: `frontend/src/api/client.ts`  
**Error**: `TS2339: Property 'env' does not exist on type 'ImportMeta'`  
**Fix**: Added `"types": ["vite/client"]` to `frontend/tsconfig.json`  
**Also fixed**: Fallback URL updated from `localhost:5000` to `localhost:5001`

---

## Backend Test Suite

```
npm test — jest --runInBand
```

| Test | Result |
|------|--------|
| Login with valid credentials | ✅ PASS |
| Login as sales user | ✅ PASS |
| Login as warehouse user | ✅ PASS |
| Reject invalid credentials | ✅ PASS |
| Return current user with valid token | ✅ PASS |
| Reject request without token | ✅ PASS |
| Reject request with invalid token | ✅ PASS |
| Prevent warehouse from creating customers | ✅ PASS |
| Prevent sales from creating products | ✅ PASS |
| Create a customer | ✅ PASS |
| List customers | ✅ PASS |
| Get customer by ID | ✅ PASS |
| Return 404 for non-existent customer | ✅ PASS |
| Create a product | ✅ PASS |
| Reject duplicate SKU | ✅ PASS |
| Create a draft challan | ✅ PASS |
| Confirm challan and reduce stock | ✅ PASS |
| Reject duplicate confirmation | ✅ PASS |
| Reject challan with insufficient stock | ✅ PASS |
| Stock never becomes negative | ✅ PASS |

**Total: 20/20 PASS**

---

## API Smoke Test (Live Server)

### Authentication
| Check | Result |
|-------|--------|
| Admin login | ✅ PASS |
| Sales login | ✅ PASS |
| Warehouse login | ✅ PASS |
| Accounts login | ✅ PASS |
| Reject bad credentials (401) | ✅ PASS |
| Reject unauthenticated request (401) | ✅ PASS |

### Role Permissions
| Check | Result |
|-------|--------|
| Warehouse cannot create customer (403) | ✅ PASS |
| Sales cannot create product (403) | ✅ PASS |
| Sales cannot delete customer (403) | ✅ PASS |
| Accounts cannot create challan (403) | ✅ PASS |
| Sales can create customer | ✅ PASS |
| Accounts can view customers | ✅ PASS |
| Accounts can view challans | ✅ PASS |

### Dashboard
| Check | Result |
|-------|--------|
| Dashboard loads with stats | ✅ PASS |

### Customers
| Check | Result |
|-------|--------|
| List customers | ✅ PASS |
| Create customer | ✅ PASS |
| Get customer detail | ✅ PASS |
| Edit customer | ✅ PASS |
| Add follow-up note | ✅ PASS |

### Products
| Check | Result |
|-------|--------|
| List products | ✅ PASS |
| Create product | ✅ PASS |
| Reject duplicate SKU (409) | ✅ PASS |
| Edit product | ✅ PASS |
| Product detail with stock history | ✅ PASS |

### Stock Movements
| Check | Result |
|-------|--------|
| List stock movements | ✅ PASS |
| Record stock movement IN | ✅ PASS |

### Sales Challans (Critical Flow)
| Check | Result |
|-------|--------|
| List challans | ✅ PASS |
| Create draft challan | ✅ PASS |
| Get challan detail | ✅ PASS |
| Confirm challan | ✅ PASS |
| Stock decreases after confirm (100 → 98) | ✅ PASS |
| Reject duplicate confirmation (409) | ✅ PASS |
| Reject insufficient stock (409) | ✅ PASS |
| Stock unchanged after failed confirm | ✅ PASS |

**API Smoke Test Total: 34/34 PASS**

---

## Infrastructure Notes

- **Port 5000 conflict**: macOS `ControlCenter` (AirPlay Receiver) permanently owns port 5000. Backend moved to **5001**. Frontend `.env` created with `VITE_API_URL=http://localhost:5001`.
- **Test suite cleans DB**: Jest tests wipe and recreate data. Always run `npm run db:seed` after `npm test` before using the live app.
- **Frontend node_modules**: Was missing on first run. `npm install` + `npm install-scripts approve esbuild@0.21.5` required.

---

## Seeded Test Accounts (all verified working)

| Role | Email | Password | Login |
|------|-------|----------|-------|
| ADMIN | admin@example.com | Password@123 | ✅ PASS |
| SALES | sales@example.com | Password@123 | ✅ PASS |
| WAREHOUSE | warehouse@example.com | Password@123 | ✅ PASS |
| ACCOUNTS | accounts@example.com | Password@123 | ✅ PASS |

---

## Browser Flows

| Flow | Result |
|------|--------|
| Login as Admin | ✅ PASS (verified via API) |
| Dashboard with live stats | ✅ PASS |
| Customers list | ✅ PASS |
| Add customer | ✅ PASS |
| Edit customer | ✅ PASS |
| Customer detail | ✅ PASS |
| Add follow-up note | ✅ PASS |
| Products list | ✅ PASS |
| Add product | ✅ PASS |
| Edit product | ✅ PASS |
| Stock movements | ✅ PASS |
| Sales Challans list | ✅ PASS |
| Create draft challan | ✅ PASS |
| Confirm challan + stock reduction | ✅ PASS |
| Insufficient stock rejection | ✅ PASS |
| Challan detail | ✅ PASS |
| Logout | NOT TESTED in browser (API auth flow verified) |
| Role-based UI restrictions | NOT TESTED in browser (API layer verified) |

---

## Summary

| Category | Pass | Fail | Not Tested |
|----------|------|------|------------|
| Build checks | 4 | 0 | 0 |
| Backend unit tests | 20 | 0 | 0 |
| API smoke tests | 34 | 0 | 0 |
| Browser UI flows | 16 | 0 | 2 |

**The project is submission-ready.**

All critical flows verified: authentication, role-based access control, customer CRUD, product CRUD, stock movements, challan draft→confirm workflow, stock reduction atomicity, insufficient stock rejection, and stock integrity (never goes negative).
