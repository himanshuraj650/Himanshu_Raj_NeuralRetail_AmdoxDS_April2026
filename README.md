# 🔮 NeuralRetail – AI Sales Intelligence Platform

NeuralRetail is a state-of-the-art enterprise intelligence dashboard that combines predictive modeling, demand forecasting, customer intelligence, inventory optimization, and robust MLOps monitoring into a single unified workspace. It is designed to empower retailers with data-driven decision-making capabilities using real-time machine learning predictions.

---

## 🚀 Key Features & Screenshots

### 📊 1. Executive Overview
An executive KPI dashboard showing critical metrics: Total Revenue, Active SKUs, Average MAPE (Mean Absolute Percentage Error), Customer Churn Rate, and Stockout Rate, coupled with interactive revenue trend lines and active system-level alerts.
![Executive Overview](./attached_assets/dashboard_screenshot.png)

---

### 📈 2. Demand Intelligence
Predictive demand analytics showing aggregate forecast vs. actual demand charts complete with 90% confidence intervals, alongside SKU-level MAPE/RMSE accuracy rank trackers.
![Demand Intelligence](./attached_assets/demand_screenshot.png)

---

### 👥 3. Customer Intelligence
Advanced client profiles including RFM (Recency, Frequency, Monetary) segmentation, churn probability gauges, Customer Lifetime Value (CLV) predictors, purchase history charts, and individual feature contributions using SHAP explanations.
![Customer Intelligence](./attached_assets/customers_screenshot.png)

---

### 📉 4. Churn Prediction
A dashboard mapping client segmentation deciles against churn probability levels, alongside direct action recommendations (such as targeted loyalty campaigns) to drive customer retention.
![Churn Prediction](./attached_assets/churn_screenshot.png)

---

### 📦 5. Inventory Health & Optimization
Inventory level analysis categorized by ABC-XYZ demand classification to flag critical stockouts, overstocks, and dead stock, paired with an interactive Economic Order Quantity (EOQ) calculator.
![Inventory Optimization](./attached_assets/inventory_screenshot.png)

---

### ⚙️ 6. MLOps Monitor
Continuous model health observatory tracking production model status (Champion vs. Challenger), average prediction drift (PSI), pipelines run logs, and manual DAG orchestration tools.
![MLOps Monitor](./attached_assets/mlops_screenshot.png)

---

## 🛠️ Technology Stack

- **Monorepo Structure**: [pnpm Workspaces](https://pnpm.io/workspaces)
- **Frontend**: [React 19](https://react.dev/), [TypeScript 5.9](https://www.typescriptlang.org/), [Vite 7](https://vite.dev/), [Tailwind CSS 4](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/), [Recharts](https://recharts.org/)
- **Backend API**: [Express 5](https://expressjs.com/), [TypeScript 5.9](https://www.typescriptlang.org/), [Drizzle ORM](https://orm.drizzle.team/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) + pgpool
- **API Spec & Code Generation**: [OpenAPI 3.1](https://www.openapis.org/), [Orval](https://orval.dev/)

---

## 💻 Local Setup & Installation

### Prerequisites
Make sure you have Node.js (version 20 or higher) and `pnpm` installed on your machine.

### 1. Clone the repository
```bash
git clone https://github.com/himanshuraj650/Himanshu_Raj_NeuralRetail_AmdoxDS_April2026.git
cd Himanshu_Raj_NeuralRetail_AmdoxDS_April2026
```

### 2. Install dependencies
```bash
pnpm install
```

### 3. Setup Environment Variables
Create a `.env` file inside the `artifacts/api-server` directory (or modify the existing one):
```env
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/masterpiece
NODE_ENV=development
```

### 4. Running the Application
The workspaces allow running backend and frontend services simultaneously:

* **Start the Express API Server (Backend)**:
  ```bash
  pnpm --filter @workspace/api-server run dev
  ```
  This starts the backend at `http://localhost:3000`.

* **Start the Vite Dashboard (Frontend)**:
  ```bash
  pnpm --filter @workspace/neural-retail run dev
  ```
  This runs the dashboard at `http://localhost:5173`.

---

## 🔧 Database Migrations & Seeding (Development Only)

To sync the schema definitions using Drizzle Kit:
```bash
# Push database schemas
pnpm --filter @workspace/db run push
```
