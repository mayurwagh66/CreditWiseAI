# CreditWise AI

**Understand Your Credit. Improve Your Financial Future.**

CreditWise AI is a full-stack MERN financial guidance platform that helps users understand their credit health, avoid costly credit mistakes, simulate real-world financial decisions, and follow structured improvement roadmaps.

> **Transparency Note:** Every financial calculation (utilization, EMI, minimum-due repayment loops, cash-flow stress, and rule-based loan readiness) runs deterministically on the backend. Google Gemini is used strictly to explain verified metrics and provide educational guidance. Simulated demo reports are clearly labeled `SIMULATED_DEMO` / `Simulated Sample PDF` and are never presented as official CIBIL, Experian, Equifax, or CRIF reports.

---

## Core Modules & User Journeys

### Two Supported User Journeys
- **Journey A — Existing Credit History:** Guided 3-step onboarding (`Choose Journey → Set up Profile → Get Insights`), PDF credit report upload (read-only, up to **10 MB**), manual entry, or clearly labeled simulated demo reports.
- **Journey B — First-Time Credit Users (`First Credit Path`):** Never invents a fake bureau score. Displays **"No established credit history"** transparently alongside a financial readiness assessment and beginner credit lessons.

### 8 Main Modules
1. **AI Credit Health Analyzer** (`/analyzer`) — Tabbed `Upload Report`, `Manual Entry`, and `Simulated Profile` interface with a `Your Data is Safe` security panel, semicircular `300–900` score gauge, `Single Report Snapshot` indicator (never draws a fake flat trend chart when history is absent), Credit Summary (`Total Credit Limit`, `Outstanding Balance`, exact `Credit Utilization %`, `Active Loans`, `Recent Enquiries`), `Debt / Limit Breakdown` donut, indicative weighted `Key Factors Affecting Your Score` bars, `AI Insights`, interactive `Recommended Actions`, extracted **Credit Accounts** table, and report history with secure deletion.
2. **What-If Credit Health Simulator** (`/simulator`) — Interactive sliders for credit limit, current balance, repayment, and additional spend with a `30%` utilization benchmark bar chart.
3. **AI Credit Risk Early Warning & Life Event Simulator** (`/risk-warning`) — Stress-tests 6 life events (income decrease, medical emergency, household emergency, new loan commitment, temporary income loss, expense increase) with Green / Amber / Red cash-flow indicators.
4. **Minimum Due Trap Calculator** (`/minimum-due`) — Month-by-month repayment loop comparing Minimum Due, Fixed Monthly Payment, and Pay-in-Full, with unpayable-debt warnings, balance trajectory chart, and target debt-free payment calculator.
5. **Apply or Wait? Loan Readiness Checker** (`/apply-or-wait`) — Transparent rule-based evaluation (`APPLY` / `FIX FIRST` / `WAIT`) with EMI-to-income ratio, factor breakdown cards, and multi-tenure comparison table.
6. **Goal Mode — Credit Goal Planner** (`/goals`) — Month-by-month preparation roadmaps (Home Loan, Car Loan, Reduce Utilization, Build Habits, First Credit Card) with live task progress tracking.
7. **Smart EMI & Payment Reminders** (`/emi-reminders`) — Track recurring EMIs and card bills with `node-cron` + `nodemailer` email alerts, overdue warnings, and an explicit confirmation dialog before marking any payment as paid.
8. **AI Financial Coach & 30-60-90 Day Improvement Challenge** (`/ai-coach`, `/challenge`) — Interactive backend-only Gemini chat assistant (with verified educational fallback when `GEMINI_API_KEY` is blank), bold numbered coaching points, highlighted EMI/profile callouts, `Try asking` prompt chips, `Quick Actions` panel, live `Your Insights` snapshot, and a gamified 30-60-90 day task checklist with earned badges.

---

## UI & UX Highlights
- **Landing Page:** Glowing deep-navy hero with orbital cyan arcs, laptop + mobile dashboard preview mockups, floating glass KPI cards, wave transition, 6-card **Our Powerful Features** grid, Journey A/B walkthrough, and demo preview modal.
- **Dashboard & App Shell:** Deep-navy sidebar with active indigo/violet pill and bottom **Improve Your Credit in 90 Days** promo card, `Ctrl + K` quick search modal, notification dropdown, profile menu, crisp high-contrast `Plus Jakarta Sans` typography, steady hover states, and contained inner scrolling on chat & sidebar panels.
- **Post-Registration Onboarding:** Clean light 3-step horizontal stepper inside the main app tabs shell with bespoke vector illustrations for both existing and first-time credit journeys.
- **Responsive Design:** Adapts cleanly across desktop, laptop, tablet, and mobile viewports.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React, Framer Motion, React Hook Form
- **Backend:** Node.js, Express.js, JWT, bcryptjs, Multer (10 MB PDF limit), `pdf-parse`, `node-cron`, Nodemailer, Helmet, `express-rate-limit`
- **Database:** MongoDB & Mongoose
- **AI:** Google Gemini API (`@google/genai`, called exclusively from the backend)

---

## Project Structure

```text
CreditWiseAI/
├── backend/
│   ├── config/          # MongoDB connection & Gemini client
│   ├── middleware/      # Auth (JWT), error handler, Multer PDF upload
│   ├── models/          # Mongoose schemas (User, CreditReport, FinancialAssessment, EMI, FinancialGoal, Challenge, Recommendation, ScenarioSimulation, ChatHistory)
│   ├── routes/          # Modular REST API routers
│   ├── services/        # Deterministic analyzers, PDF parser, dummy bureau API, AI coach, reminders
│   ├── utils/           # EMI, utilization, cash-flow buffer, and input validators
│   ├── tests/           # Node test runner unit tests (calculations + PDF parsing)
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── public/          # Static assets (e.g., AI robot mascot)
│   ├── src/
│   │   ├── components/  # BrandLogo, CreditGauge, HealthRing, Illustrations
│   │   ├── context/     # AuthContext, ToastContext
│   │   ├── layouts/     # DashboardLayout (sidebar, Ctrl+K search, notifications, profile menu)
│   │   ├── pages/       # Landing, Login, Register, Onboarding, Dashboard & all module pages
│   │   ├── services/    # Axios API client with JWT interceptor
│   │   ├── utils/       # INR currency, date, and greeting formatters
│   │   ├── App.jsx
│   │   └── index.css
│   └── .env.example
├── .gitignore
└── README.md
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Backend Setup
```bash
cd backend
npm install
# Copy .env.example to .env and configure MONGODB_URI, JWT_SECRET, and optional GEMINI_API_KEY / SMTP_*
npm test               # Runs 7 unit tests (calculations + PDF parser)
npm run dev            # Or: node server.js  -> http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev            # Starts Vite dev server -> http://127.0.0.1:5173
```

### Demo Account (Seeded Locally)
- **Email:** `mayur.demo@creditwise.ai`
- **Password:** `CreditWise2026!`
- Preloaded with a clearly labeled `SIMULATED_DEMO` profile (`720` score, `60%` utilization, `Home Loan` goal, `₹8,000` demo EMI, and challenge progress).

---

## Environment Variables (`backend/.env.example`)

| Variable | Description |
| --- | --- |
| `PORT` | Backend server port (`5000`) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Allowed frontend CORS origin (`http://localhost:5173`) |
| `MONGODB_URI` | MongoDB local or Atlas connection URI |
| `JWT_SECRET` | Strong random secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | JWT expiration window (`7d`) |
| `GEMINI_API_KEY` | Optional Google Gemini API key (backend only; falls back to verified educational responses when unset) |
| `GEMINI_MODEL` | Gemini model name (`gemini-2.5-flash`) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Optional SMTP credentials for Nodemailer email reminders (logs safely in dev dry-run mode when unset) |
| `SMTP_FROM` | Sender address for reminder emails |
| `MAX_UPLOAD_MB` | Maximum PDF credit report upload size (`10`) |

### Frontend (`frontend/.env.example`)
| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend API base URL (`http://localhost:5000/api`) — Vite dev server also proxies `/api` to `http://localhost:5000` |

---

## Robust PDF Parsing
The PDF analyzer (`backend/services/creditAnalysisService.js`) handles:
- Standard `₹`, `Rs.`, and `INR` symbols as well as missing-glyph fallback characters (`■`, `□`, and stray `n` prefixes produced by some PDF generators).
- Indian comma-separated amounts (e.g., `5,00,000`, `2,18,000`) and parenthetical ranges (e.g., `Recent enquiries (6 months) 3`, `Missed payments (last 12 months) 0`).
- Tabular account row extraction (`Credit card`, `Personal loan`, `Consumer loan`, `Home loan`, `Auto loan`, etc.) with fallback total calculation.
- Automatic detection of simulated/sample test PDFs so disclaimers mentioning bureau names are never misclassified as real bureau reports.

---

## REST API Endpoints

| Area | Endpoints |
| --- | --- |
| **Health & Demo Bureau** | `GET /api/health`, `GET /api/dummy-credit-report/:id` *(clearly labeled `SIMULATED_DEMO`)* |
| **Authentication** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`, `PATCH /api/auth/profile`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| **Credit Analyzer & Dashboard** | `GET /api/credit/demo-profiles`, `POST /api/credit/load-demo`, `POST /api/credit/upload`, `POST /api/credit/analyze`, `POST /api/credit/assessment`, `GET /api/credit/reports`, `GET /api/credit/report/:id`, `DELETE /api/credit/report/:id`, `GET /api/credit/dashboard` |
| **What-If Simulator** | `POST /api/simulator/scenario`, `GET /api/simulator/history` |
| **Risk Early Warning** | `POST /api/risk/simulate`, `GET /api/risk/summary` |
| **Minimum Due Calculator** | `POST /api/repayment/calculate` |
| **Apply or Wait?** | `POST /api/loan-readiness/evaluate`, `POST /api/loan-readiness/emi-simulation` |
| **Goal Planner** | `GET /api/goals/templates`, `POST /api/goals`, `GET /api/goals`, `PATCH /api/goals/:id/progress`, `DELETE /api/goals/:id` |
| **EMI & Reminders** | `POST /api/emi`, `GET /api/emi`, `PATCH /api/emi/:id/status`, `POST /api/emi/:id/send-test-reminder`, `DELETE /api/emi/:id` |
| **AI Financial Coach** | `POST /api/ai/chat`, `GET /api/ai/history`, `DELETE /api/ai/history` |
| **Improvement Challenge** | `GET /api/challenges`, `PATCH /api/challenges/:id/progress` |

---

## Testing
Run backend calculation and PDF extraction tests:
```bash
cd backend
npm test
```
Covers credit utilization (including zero-limit safety), standard & zero-interest EMI calculations, minimum-due trap warnings & comparisons, cash-flow stress indicators, loan readiness verdicts, and PDF parsing edge cases (`7 pass, 0 fail`).

Verify frontend production build:
```bash
cd frontend
npm run build
```

---

## Security & Privacy
- Passwords hashed with `bcryptjs`; never stored in plain text.
- Ownership checks (`userId: req.user._id`) protect every user-specific database record.
- Uploaded credit reports are validated for `.pdf` MIME/extension and `10 MB` max size, and can be securely deleted (removing both the DB record and stored file).
- Rate limiting on auth endpoints, Helmet headers, and explicit CORS origin allowlist.
- Never requests PAN, Aadhaar, card PINs, CVVs, or banking passwords.
- Explicit consent is required before report processing, and EMI payments are never auto-marked as paid without user confirmation.

---

## Deployment
- **Frontend (Vercel):** Set root directory to `frontend`, build command `npm run build`, output directory `dist`, and `VITE_API_URL` to your deployed backend API URL.
- **Backend (Render):** Set root directory to `backend`, build command `npm install`, start command `npm start`, and configure all environment variables from `backend/.env.example`.
- **Database:** MongoDB Atlas cluster URI in `MONGODB_URI`.
