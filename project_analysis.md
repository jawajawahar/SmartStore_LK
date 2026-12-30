# SmartStore LK - Project Analysis

## 1. Project Intention & Overview
**SmartStore LK** is a full-stack web application designed as a comprehensive **Point of Sale (POS), Inventory, and Store Management / ERP System**. Its main objective is to provide retail business owners (likely based in Sri Lanka, indicated by "LK") with a centralized platform to manage day-to-day operations. This includes handling sales, tracking inventory, managing customer and supplier relationships, tracking financials (debts, expenses, payables), and generating actionable analytics.

The system features an integrated Point of Sale (POS) interface for cashiers, role-based access control to restrict sensitive financial data to admins/managers, and even leverages AI (`@google/generative-ai`) for intelligent daily reporting.

---

## 2. Technology Stack

### Frontend (Client)
- **Framework:** React 19 (via Vite)
- **Styling:** Tailwind CSS (v4)
- **Routing:** React Router DOM (v7)
- **State Management / Data Fetching:** React Hooks, Axios
- **Animations:** Framer Motion
- **Data Visualization:** Recharts
- **Utilities:** 
  - `html5-qrcode` & `qrcode` (Barcode/QR code scanning and generation for products/receipts)
  - `papaparse` (CSV import/export functionality)
  - `react-to-print` (Printing receipts and invoices)
  - `@google/generative-ai` (AI-driven daily reports/insights)

### Backend (Server)
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (using Mongoose ODM)
- **Authentication:** JWT (JSON Web Tokens) & BcryptJS for password hashing
- **File Uploads:** Multer (for product images, etc.)
- **Utilities:**
  - `pdfkit` (Dynamic generation of PDF invoices, receipts, and reports)
  - `nodemailer` (Email notifications and alerts)
  - `cors` & `dotenv` (Environment and cross-origin management)

### Infrastructure
- **Containerization:** Docker (`docker-compose.yml` included for running the frontend and backend together).

---

## 3. Architecture & Directory Structure
The project follows a standard decoupled **Client-Server architecture**.

### `/client` (Frontend)
- `src/pages/`: Contains the main views for the application, separated into `auth` (Login) and `dashboard` (all internal pages like POS, Products, Analytics, etc.).
- `src/components/`: Reusable UI components.
- `src/routes/`: Route definitions and guards (e.g., `ProtectedRoute.jsx` for Role-Based Access Control).
- `src/services/`: API configuration and Axios interceptors for backend communication.
- `src/context/`: React context providers for global state management (e.g., Auth, Theme).

### `/server` (Backend)
- `models/`: Mongoose schemas defining the database structure (e.g., `Product.js`, `Sale.js`, `User.js`, `Debt.js`).
- `controllers/`: Business logic for handling API requests.
- `routes/`: Express route definitions mapping endpoints to controller functions.
- `middleware/`: Custom middleware (e.g., JWT verification, role checking, file upload handling).
- `utils/`: Helper functions (e.g., PDF generation, AI integrations, reconciliations).

---

## 4. Core Modules & Features

### A. Authentication & Authorization
- **Roles:** The system enforces Role-Based Access Control (RBAC) supporting `admin`, `manager`, and likely standard users (cashiers).
- Only admins and managers can access sensitive pages like Analytics, Transactions, Expenses, Debts, and Audit Logs.

### B. Point of Sale (POS) & Sales History
- A dedicated POS interface (`/pos`) for processing live retail transactions.
- Generation of invoices/receipts (via `react-to-print` on frontend and `pdfkit` on backend).
- Sales History tracker for reviewing past transactions.

### C. Inventory Management
- **Products:** CRUD operations for retail items, complete with barcode generation and scanning.
- **Purchase Orders:** Managing stock replenishment requests from suppliers.
- **Returns:** Processing customer returns and adjusting inventory/revenue accordingly.

### D. Financials & Accounting
- **Transactions & Expenses:** Recording day-to-day business cash flow.
- **Debts (Customers):** Tracking credit given to customers.
- **Supplier Payables (Creditors):** Tracking amounts owed to suppliers for inventory.
- An automated reconciliation utility runs on backend startup to ensure supplier balances align with transaction payables.

### E. Stakeholder Management
- **Customers:** Profiles for retail clients, tracking their purchase history and outstanding debts.
- **Suppliers:** Profiles for vendors supplying the store's inventory.

### F. Analytics & AI Reporting
- Traditional dashboard analytics using `Recharts` for visualizations.
- **AI Reports (`/daily-report`):** Integration with Google Generative AI to analyze daily sales, expenses, and inventory data, generating natural language summaries and actionable insights for management.
- **Audit Logs:** Tracking critical system events and user actions for security and accountability.

---

## 5. Next Steps for Recreation
If you plan to recreate or modernize this project, here is a recommended approach:
1. **Database Schema Setup:** Begin by reverse-engineering the Mongoose schemas (`server/models/`) to design your data layer. Ensure relationships (e.g., Sale referencing Product and Customer) are properly structured.
2. **Backend API:** Build the Express routes and controllers, ensuring the JWT authentication middleware and RBAC are implemented early.
3. **Frontend Shell:** Set up the Vite + React app with Tailwind CSS. Implement the `react-router-dom` setup with the `ProtectedRoute` wrapper.
4. **Core Flow (POS & Inventory):** Focus on the Product CRUD and the POS screen first, as they are the heart of the system.
5. **Financials & Analytics:** Once transactions can be recorded, build out the debt tracking, expense logging, and charting features.
6. **Advanced Features:** Implement PDF generation, AI reporting, and hardware integrations (barcode scanning/receipt printing) last.
