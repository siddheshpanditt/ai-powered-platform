# Demo Script — Mini ERP + CRM Operations Portal

**Duration:** 7–10 minutes  
**Format:** Screen recording with narration

---

## Step 1 — Introduce the Project (30 seconds)

**Say:**
> "Hi, I'm going to walk you through the Mini ERP and CRM Operations Portal I built for this assignment. It's a full-stack application for a wholesale distribution company. The stack is React with TypeScript on the frontend, Node.js with Express and TypeScript on the backend, MySQL with Prisma ORM for the database, and JWT for authentication."

**Show:** The project folder structure in your editor.

---

## Step 2 — Explain Architecture (60 seconds)

**Say:**
> "The backend follows a clean layered architecture. Routes handle HTTP routing, controllers handle request/response, and all business logic lives in services. This separation makes the code testable and maintainable. The frontend uses React Router for navigation, Axios for API calls, and a global AuthContext for authentication state. All sensitive operations use database transactions to ensure data integrity."

**Show:** Briefly scroll through `backend/src/services/challan.service.ts` to show the transaction logic.

---

## Step 3 — Login as Admin (30 seconds)

**Say:**
> "Let me start by logging in as the Admin user. I'll use the quick login buttons here for the demo."

**Do:** Open the app at `http://localhost:5173`. Click the "admin" quick login button. Click Sign in.

**Show:** Successful redirect to the dashboard.

---

## Step 4 — Show Dashboard (60 seconds)

**Say:**
> "The dashboard gives a real-time overview of the business. We can see total customers, active customers, total products, how many are low on stock, and challan statistics. Below that we have recent challans, recent stock movements, and recent customers — all pulled from live backend APIs."

**Show:** Scroll through the dashboard. Point out the low-stock warning banner if visible.

---

## Step 5 — Show Customers (30 seconds)

**Say:**
> "The Customers module is the CRM part of the system. We have search, status filter, and type filter. The table shows customer name, business, type, status, and follow-up date. Overdue follow-up dates are highlighted in red."

**Show:** The customers list. Try the search box. Try filtering by status.

---

## Step 6 — Add and Edit a Customer (60 seconds)

**Say:**
> "Let me add a new customer. I'll click Add Customer, fill in the details, and save."

**Do:** Click "+ Add Customer". Fill in: Name, Mobile, Type (Wholesale), Address, Status (Lead). Click Save.

**Say:**
> "Now let me open that customer's detail page and add a follow-up note."

**Do:** Click on the customer. Click "+ Add Note". Type a note. Save.

**Say:**
> "I can also edit the customer. Let me change the status to Active."

**Do:** Click Edit. Change status to Active. Save.

---

## Step 7 — Show Products (30 seconds)

**Say:**
> "The Products module manages inventory. Each product has a SKU, category, unit price, current stock, and a minimum stock alert threshold. Products below the threshold show a red Low badge."

**Show:** The products list. Point out any low-stock items.

---

## Step 8 — Show Stock Management (30 seconds)

**Say:**
> "Warehouse users can record stock movements. Let me add some stock to a product."

**Do:** Click Stock on a product. Select IN, enter quantity 50, enter reason "Purchase order PO-001". Click Record Movement.

**Show:** The stock movements table updating.

---

## Step 9 — Create a Draft Challan (60 seconds)

**Say:**
> "Now for the most important part — the Sales Challan workflow. A sales user selects a customer, adds products with quantities, and can either save as a draft or confirm immediately."

**Do:** Navigate to Challans → New Challan. Select a customer. Add 2–3 products with quantities. Click "Save as Draft".

**Show:** The draft challan detail page with status DRAFT.

---

## Step 10 — Confirm the Challan (30 seconds)

**Say:**
> "Now I'll confirm this challan. When confirmed, the system checks stock for every item, and if all checks pass, it reduces stock and creates stock movement records — all inside a single database transaction."

**Do:** Click "Confirm Challan". Click "Confirm & Reduce Stock" in the dialog.

**Show:** Status changes to CONFIRMED. Toast notification appears.

---

## Step 11 — Demonstrate Stock Reduction (30 seconds)

**Say:**
> "Let me go back to the Products page and verify that the stock was actually reduced."

**Do:** Navigate to Products. Find the products that were in the challan. Show the reduced stock numbers.

**Show:** The stock movements table showing the OUT movements created by the challan confirmation.

---

## Step 12 — Demonstrate Insufficient Stock Error (60 seconds)

**Say:**
> "Now let me demonstrate the insufficient stock protection. I'll create a challan requesting more units than are available."

**Do:** Create a new challan. Add a low-stock product. Enter a quantity higher than available stock. Save as Draft. Then click Confirm.

**Show:** The 409 error toast: "Insufficient stock for product X. Available: Y, Requested: Z."

**Say:**
> "The entire operation is rejected. No stock is reduced, no partial updates happen. This is enforced by a database transaction."

---

## Step 13 — Show Role-Based Access (30 seconds)

**Say:**
> "The system enforces role-based access. Let me log out and log in as a Warehouse user."

**Do:** Logout. Login as warehouse@example.com.

**Show:** The sidebar — Customers is not visible. Navigate to Products — the Add Product and Stock buttons are visible. Navigate to Challans — no New Challan button.

**Say:**
> "Warehouse users can manage stock but cannot create customers or challans. The backend also enforces this — it's not just a UI restriction."

---

## Step 14 — Show API in Postman (60 seconds)

**Say:**
> "I've included a complete Postman collection. Let me show the key endpoints."

**Do:** Open Postman. Import `Mini_ERP_CRM.postman_collection.json`. Run the Login request. Show the token being saved automatically. Run List Customers. Run Create Draft Challan. Run Confirm Challan.

**Show:** The 409 response when trying to confirm an already-confirmed challan.

---

## Step 15 — Show GitHub Repository (30 seconds)

**Say:**
> "The code is organized in a clean Git repository with meaningful commits following conventional commit format."

**Show:** The GitHub repository. Show the commit history. Show the .gitignore ensuring no secrets are committed.

---

## Step 16 — Show Deployed Application (30 seconds)

**Say:**
> "The application is deployed — frontend on Vercel, backend on Render, database on a hosted MySQL service. The frontend communicates with the backend via environment variables, and CORS is configured correctly."

**Show:** The live deployed URL. Login and show it working.

---

## Step 17 — Explain Assumptions and Limitations (30 seconds)

**Say:**
> "A few assumptions I made: confirmed challans cannot be reversed since there's no return workflow yet. Product SKUs are immutable after creation. Follow-up notes are append-only for audit integrity. Known limitations include no PDF generation for challans and no email notifications — these would be natural next steps. The test suite covers all critical business logic including the challan transaction, insufficient stock rejection, and duplicate confirmation prevention."

---

**End of demo.**
