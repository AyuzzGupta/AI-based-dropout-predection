# AI-Based Student Dropout Prediction & Counseling System

An advanced, full-stack EdTech SaaS platform designed to help educational institutions track academic parameters, identify at-risk students using predictive AI models, and coordinate counselor interventions.

---

## 🚀 Key Features

*   **Role-Based Access Control (RBAC)**: Secure custom portals for **Administrators**, **Teachers**, and **Students**.
*   **AI Dropout Risk Predictor**: Calculates student dropout probabilities (0-100%) and categorizes risk levels (`Low`, `Medium`, `High`) based on attendance compliance, test score averages, and unpaid fees delay metrics, using **Gemini 2.5 Flash**.
*   **AI Counseling Assistant**: An interactive chat advisor securely calling Gemini from the backend, populated with student dossier data to suggest custom study roadmaps, parent conversation starters, and behavioral interventions.
*   **SaaS Analytics Dashboard**: Rich data visualizations (Recharts Grade Distributions donut charts and Attendance vs Risk bar charts) to monitor classroom trends.
*   **Daily Attendance Registry**: Easy-to-use registry grid for teachers to log daily class attendance that automatically recalculates compliance indexes.
*   **Actionable Insights & priority alerts**: Automatically compiles critical warnings (e.g., student attendance dropping below standard thresholds) and dashboard intelligence logs.
*   **Printable Audit Reports**: Export clean, print-optimized PDFs for compliance reports, risk assessments, and grade reviews.

---

## 🛠️ Technology Stack

*   **Frontend**: React, TypeScript, Vite, Recharts, Tailwind CSS (CDN-loaded).
*   **Backend**: Node.js, Express, TypeScript (run natively via `--experimental-strip-types`), JSON Web Tokens (JWT), Bcrypt.js.
*   **Database**: MongoDB, Mongoose ODM.
*   **AI Integration**: Google GenAI SDK (`gemini-2.5-flash`).

---

## 📂 Repository Architecture

```
├── package.json          # Monorepo Orchestration scripts
├── .env                  # Environment configurations (API keys, ports)
├── .gitignore            # Git exclusion rules
├── backend/              # Node.js + Express backend service
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts        # Express app and route configurations
│       ├── server.ts     # HTTP server entry listener
│       ├── seed.ts       # Database sandbox populator script
│       ├── models/       # Mongoose collection schemas
│       ├── middleware/   # Authentication and role guards
│       ├── controllers/  # Route handlers (auth, students, analytics)
│       └── services/     # Backend Gemini AI integrations
└── frontend/             # React + Vite client application
    ├── package.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── App.tsx       # Root view router
        ├── context/      # AuthContext session provider
        ├── services/     # API Fetch client
        └── pages/        # Login, Register, Dashboards, Profile inspects
```

---

## ⚙️ Local Setup & Installation

### Prerequisites
*   Node.js (v22.6.0+ recommended for native TypeScript support)
*   MongoDB running locally (port `27017`)

### 1. Clone & Install Dependencies
Run the command below in the root folder to install packages for the root, backend, and frontend:
```bash
npm run install-all
```

### 2. Configure Environment
Create a `.env` file in the root directory:
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/dropout_db
JWT_SECRET=supersecretkey123!
GEMINI_API_KEY=your_gemini_api_key_here
```
*(If no `GEMINI_API_KEY` is provided, the system will run in fallback mock simulation mode).*

### 3. Seed Sandbox Database
Populate the database with pre-configured classes, teachers, and student rosters:
```bash
npm run seed
```

### 4. Run Development Servers
Start both the Express API and Vite frontend in parallel:
```bash
npm run dev
```
*   **Web Portal**: [http://localhost:3000/](http://localhost:3000/)
*   **Backend REST API**: [http://localhost:5001/api/](http://localhost:5001/api/)

---

## 🔑 Demo Login Credentials

You can log in immediately using these pre-seeded sandbox accounts:

| Role | Email Login | Password | Context |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@school.com` | `admin123` | Control faculty folders and class assignments. |
| **Teacher** | `sharma@example.com` | `password123` | Mark attendance registry and run AI prediction queries. |
| **Student** | `aarav.patel@student.com` | `password123` | Inspect progress metrics and ask the AI counseling advisor. |
