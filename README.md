<div align="center">

# CreditWise AI

### **Understand Your Credit. Improve Your Financial Future.**

An AI-powered full-stack MERN platform for credit health analysis, early risk prevention, financial simulations, and live data-driven improvement plans.

[![Live Website](https://img.shields.io/badge/Live_Website-creditwiseai--neon.vercel.app-6849ea?style=for-the-badge&logo=vercel&logoColor=white)](https://creditwiseai-neon.vercel.app)
[![Project PPT](https://img.shields.io/badge/Project_PPT-Presentation-0f172a?style=for-the-badge&logo=microsoftpowerpoint&logoColor=white)](./MayurWagh_CreditWise_AI.pptx)
[![Demo Video](https://img.shields.io/badge/Demo_Video-Watch_Now-ef4444?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/file/d/1B2dIQC_GaBz5KC6p3xnwsHCQU_yMGALH/view)

**Live Website:** [creditwiseai-neon.vercel.app](https://creditwiseai-neon.vercel.app/)  
**Demo Video:** https://drive.google.com/file/d/1B2dIQC_GaBz5KC6p3xnwsHCQU_yMGALH/view  
**Assignment PDF:** https://drive.google.com/file/d/1yXhsSIwrnCfXGUDagvDlQljX9hj70KLQ/view?usp=sharing

</div>

---

## Overview

**CreditWise AI** goes beyond static credit-score dashboards. Built for both **existing credit users** and **first-time credit builders**, it analyzes credit reports, highlights financial stress before missed payments happen, calculates real repayment costs, evaluates loan readiness, and tracks dynamic 30–60–90 day improvement progress from live MongoDB data.

> [!IMPORTANT]
> **Deterministic Math + Grounded AI Principle:** Every financial calculation (credit utilization, EMI, minimum-due repayment loops, cash-flow stress, rule-based loan readiness, dynamic goal progress, and 30–60–90 day program tracking) runs **deterministically on the backend**. **Google Gemini (`gemini-3.5-flash-lite`)** is called exclusively server-side to explain verified numbers and provide educational guidance — never to invent scores or perform unaudited math. Simulated demo reports are clearly labeled `SIMULATED_DEMO` / `Simulated Sample PDF` and are never presented as official CIBIL, Experian, Equifax, or CRIF reports.

### At a Glance

| Pillar | What You Get |
| :--- | :--- |
| **Honest Credit Analysis** | Upload credit report PDFs (or explore simulated demo profiles) with score gauges, debt breakdowns, account tables, and `No established credit history` protection for beginners. |
| **Interactive Simulators** | Test utilization changes (*What-If Simulator*), 6 life-event cash-flow shocks (*Risk Early Warning*), and exact minimum-due interest traps (*Minimum Due Calculator*). |
| **Smart Decisioning** | Auto-synced **Apply or Wait?** loan readiness engine (`APPLY` / `FIX FIRST` / `WAIT`) with live EMI-to-income ratios and multi-tenure comparisons. |
| **Live Guidance & Alerts** | Dynamic zero-todo **Goal Mode**, **30–60–90 Day Improvement Program**, **Gemini AI Coach**, and branded **Nodemailer + Cron Email Alerts**. |

---

## Screenshots

| | |
| :---: | :---: |
| <img alt="CreditWise AI Screenshot 1" src="https://github.com/user-attachments/assets/063d9919-ef00-41df-b74d-20448e5fa85b" /> | <img alt="CreditWise AI Screenshot 2" src="https://github.com/user-attachments/assets/f521d77c-e3b2-4d1d-8658-7c63c472d4c7" /> |
| <img alt="CreditWise AI Screenshot 3" src="https://github.com/user-attachments/assets/b428ed1d-af0d-43e4-8f3f-7ce9b10cdf92" /> | <img alt="CreditWise AI Screenshot 4" src="https://github.com/user-attachments/assets/dbe3c3d3-c696-4c51-a024-b72c1eb7c70e" /> |
| <img alt="CreditWise AI Screenshot 5" src="https://github.com/user-attachments/assets/b62da2da-4af1-43a0-a683-e0cd1f364694" /> | <img alt="CreditWise AI Screenshot 6" src="https://github.com/user-attachments/assets/e770287c-01be-43e1-8fd2-3280f786323e" /> |

---

## Core Modules & User Journeys

### Two Supported User Journeys
- **Journey A — Existing Credit History:** Guided light 3-step onboarding (`1 Choose Journey → 2 Set up Profile → 3 Get Insights`) inside the app's tabs shell. Users can upload a credit report PDF (up to **10 MB**), enter values manually, or explore a clearly labeled `SIMULATED_DEMO` profile.
- **Journey B — First-Time Credit Users (`First Credit Path`):** Never invents a bureau score. Displays **`No established credit history`** honestly alongside a cash-flow readiness index (`0–100`) and 6 beginner credit lessons.

### 8 Major Modules
1. **AI Credit Health Analyzer (`/analyzer`)**
   - Tabbed `Upload Report` (default), `Manual Entry`, and `Simulated Profile` interface with a **`Your Data is Safe`** security card and explicit consent checkbox.
   - Semicircular `300–900` score gauge + **`Single Report Snapshot`** card when fewer than 2 historical readings exist (never fabricates flat trend charts).
   - **Credit Summary**, exact **Credit Utilization %** (`Low`/`Medium`/`High` badge), **Debt / Limit Breakdown** donut, indicative weighted **Key Factors Affecting Your Score** bars, **AI Insights**, interactive **Recommended Actions**, **Extracted Credit Accounts** table, and **Saved Report History** with secure deletion (removes both DB record and physical PDF file).
2. **What-If Credit Health Simulator (`/simulator`)**
   - Interactive sliders & inputs for credit limit, current balance, repayment, and extra spend with a `30%` utilization benchmark bar chart.
3. **AI Credit Risk Early Warning & Life Event Simulator (`/risk-warning`)**
   - Stress-tests 6 real-world scenarios (*income decrease, medical expense, household emergency, new loan commitment, temporary income loss, expense increase*) with **Green / Amber / Red** cash-flow status indicators.
4. **Minimum Due Trap Calculator (`/minimum-due`)**
   - Month-by-month repayment loop comparing **Option A (Minimum Due)**, **Option B (Fixed Monthly Payment)**, and **Option C (Pay in Full)**. Includes unpayable-debt warnings (`payment <= monthly interest`), 50-year loop safety cap, balance trajectory chart, and target debt-free payment calculator.
5. **Apply or Wait? Loan Readiness Checker (`/apply-or-wait`)**
   - **Auto-syncs live from your uploaded report, EMIs, and assessment** (`Sync Profile` button).
   - Transparent rule-based evaluation returning **`APPLY`**, **`FIX FIRST`**, or **`WAIT`** with factor breakdown cards, estimated EMI, EMI-to-income ratio, and multi-tenure comparison table.
6. **Goal Mode — Dynamic Credit Goal Planner (`/goals`)**
   - Supports 5 goal types: **Home Loan**, **Car Loan**, **Personal Loan**, **Credit Card Upgrade**, and **Higher Credit Score**.
   - **Zero manual todo checkboxes & date-free roadmap:** Every step percentage (`Step 1` → `Step N`) computes **automatically** from your live MongoDB records (`CreditReport`, `EMI`, `FinancialAssessment`, `ScenarioSimulation`), displaying exact current vs. target values, **upcoming due counts**, smart action buttons (`Simulate Paydown →`, `Manage EMIs →`, `Run Stress Test →`, `Check Readiness →`), Timeline/List view toggle, Edit Goal modal, and **`Sync Live Progress`**.
7. **Smart EMI & Payment Reminders + Email Alerts Facility (`/emi-reminders`)**
   - Track EMIs and credit card bills with overdue warnings, explicit confirmation modal before marking any payment **`Paid`**, and a full **Nodemailer Email Alerts Facility**:
     - **Upcoming Payment Reminder** (configurable `0–14` days before due date)
     - **Overdue Payment Warning Alert** (urgent rose-red template when past due)
     - **Payment Alert Digest** (HTML summary table via **`Send Alert Digest`**)
     - **Automatic High-Utilization Alert** (sent non-blockingly when a newly uploaded/demo report exceeds **`50%`** utilization)
   - Runs daily at **`09:00 AM`** via `node-cron` (plus manual **`Check Due Now`** button). Uses **Live SMTP** when configured in `backend/.env`, or automatically falls back to **Nodemailer Ethereal Test Preview Mode** with clickable browser preview URLs when SMTP credentials are unset.
8. **AI Financial Coach & Credit Improvement Program (`/ai-coach`, `/challenge`)**
   - **AI Financial Coach (`/ai-coach`):** Live **Google Gemini (`gemini-3.5-flash-lite`)** chat assistant (with verified educational fallback when `GEMINI_API_KEY` is blank), grounded strictly in backend-calculated facts. Includes an opt-in **`Profile context`** toggle (properly respects `contextShared: false` without falsely claiming no credit history), bold numbered coaching points, highlighted profile callouts, **`Try asking`** chips, **`Quick Actions`**, and live **`Your Insights`**.
   - **Credit Improvement Program (`/challenge`):** Dynamic **30 / 60 / 90-Day** plan featuring 5 live KPI cards (including `prev → current` utilization change when multiple reports exist), 90-day overall progress bar, phase-specific dynamic action rows, grounded **AI Recommendation** card, and an **`Illustrative`** target score projection chart.

---

## UI & UX Highlights
- **Landing Page (`/`):** Dark glowing navy hero with orbital cyan arcs, laptop + mobile dashboard preview mockups, floating glass KPI cards, wave transition, 6-card **Our Powerful Features** grid, Journey A/B walkthrough, and demo preview modal.
- **Dashboard & App Shell:** Deep-navy sidebar with active indigo/violet pill and bottom **Improve Your Credit in 90 Days** card, **`Ctrl + K`** quick command search, notification bell dropdown, profile menu, crisp high-contrast `Plus Jakarta Sans` typography, steady hover states, and contained inner scrolling.
- **Responsive Design:** Smooth layout across desktop, laptop, tablet, and mobile viewports.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide React, Framer Motion, React Hook Form
- **Backend:** Node.js, Express.js, JWT, `bcryptjs`, Multer (`10 MB` PDF limit), `pdf-parse`, `node-cron`, Nodemailer, Helmet, `express-rate-limit`
- **Database:** MongoDB & Mongoose (`9` collections)
- **AI:** Google Gemini API (`@google/genai`, default model `gemini-3.5-flash-lite`, backend only)

---

## Project Structure

```text
CreditWiseAI/
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection
│   │   └── gemini.js              # Google Gemini SDK client (gemini-3.5-flash-lite)
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification & role authorization
│   │   ├── errorMiddleware.js     # Safe centralized error handler
│   │   └── uploadMiddleware.js    # Multer PDF validation (10 MB limit)
│   ├── models/                    # 9 Mongoose schemas (User, CreditReport, FinancialAssessment,
│   │                              # Recommendation, EMI, FinancialGoal, Challenge, ScenarioSimulation, ChatHistory)
│   ├── routes/                    # 10 REST API route modules
│   ├── services/
│   │   ├── aiService.js           # Grounded Gemini coach & report explainer (+ fallback)
│   │   ├── creditAnalysisService.js # Universal PDF parser & deterministic analyzer
│   │   ├── dummyCreditAPI.js      # Clearly labeled SIMULATED_DEMO bureau adapter
│   │   ├── goalPlannerService.js  # Goal templates (incl. personal_loan, credit_card_upgrade)
│   │   ├── goalProgressEngine.js  # Dynamic MongoDB-backed Goal Mode calculator
│   │   ├── loanReadinessService.js # Apply or Wait? rule engine
│   │   ├── reminderService.js     # Branded HTML email templates, SMTP/Ethereal & node-cron
│   │   ├── repaymentCalculator.js # Minimum Due Trap monthly loop & target payoff
│   │   └── riskSimulationService.js # 6 life-event cash-flow stress tests
│   ├── utils/                     # Pure EMI, utilization, cash-flow & validation helpers
│   ├── tests/calculations.test.js # 8 automated unit tests (math + PDF parser)
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── public/ai-robot.jpg        # 3D AI coach mascot
│   ├── src/
│   │   ├── components/            # BrandLogo, CreditGauge, HealthRing, Illustrations
│   │   ├── context/               # AuthContext, ToastContext
│   │   ├── layouts/               # DashboardLayout (sidebar, Ctrl+K, notifications, profile menu)
│   │   ├── pages/                 # Landing, Auth, Onboarding, Dashboard & all module pages
│   │   ├── services/api.js        # Axios client with JWT interceptor
│   │   ├── utils/formatters.js    # INR currency, date, greeting formatters
│   │   ├── App.jsx
│   │   └── index.css
│   └── .env.example
├── doc.md                         # Complete product, fintech domain & architecture spec
├── .gitignore
└── README.md
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd backend
npm install
# Copy .env.example to .env and configure MONGODB_URI, JWT_SECRET, and optional GEMINI_API_KEY / SMTP_*
npm test               # Runs all 8 unit tests (calculations + universal PDF parser)
npm run dev            # Or: node server.js  -> http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev            # -> http://127.0.0.1:5173 (proxies /api -> localhost:5000)
```

### Seeded Demo Account (Local)
- **Email:** `mayur.demo@creditwise.ai`
- **Password:** `CreditWise2026!`
- Preloaded with a clearly labeled `SIMULATED_DEMO` profile (`720` score, `60%` utilization, `Home Loan` goal, `₹8,000` demo EMI, and challenge data).

---

## Environment Variables (`backend/.env.example`)

| Variable | Description |
| --- | --- |
| `PORT` | Backend server port (`5000`) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Allowed frontend CORS origin (`http://localhost:5173`) |
| `MONGODB_URI` | MongoDB local or Atlas connection URI |
| `JWT_SECRET` | Strong random secret for signing JWT tokens |
| `JWT_EXPIRES_IN` | Token expiration (`7d`) |
| `GEMINI_API_KEY` | Optional Google Gemini API key (backend only; falls back to educational guides when blank) |
| `GEMINI_MODEL` | Gemini model name (`gemini-3.5-flash-lite`) |
| `SMTP_HOST` | SMTP host (e.g., `smtp.gmail.com`, `smtp.office365.com`, `smtp.mail.yahoo.com`) |
| `SMTP_PORT` | SMTP port (`587` for TLS, `465` for SSL) |
| `SMTP_USER` | SMTP email username (leave blank to use Ethereal live preview mode in dev) |
| `SMTP_PASS` | 16-character Google App Password (never your normal Gmail login password) |
| `SMTP_FROM` | Sender header (e.g., `"CreditWise AI <your_email@gmail.com>"`) |
| `MAX_UPLOAD_MB` | Maximum PDF credit report upload size (`10`) |

### Frontend (`frontend/.env.example`)
| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend API base URL (`http://localhost:5000/api`) |

---

## Universal PDF Parser Highlights
`backend/services/creditAnalysisService.js` (`parseCreditReportText`) reliably handles multiple credit report layouts:
- Both **label-first** (`Credit Score: 680`, `Credit score shown: 680`) and **value-before-label** (`680 Illustrative credit score`, `680 Credit score band`) scores.
- **Revolving card utilization separation:** Prioritizes explicit `Credit card limit` & `Credit card outstanding balance` / `Reported card balance` instead of mixing long-term home loans into card utilization.
- Standard `₹`, `Rs.`, `INR` markers **and** missing-glyph fallback characters (`■`, `□`, `▪`, stray `n` prefixes) with Indian comma formatting (`5,00,000`, `2,18,000`).
- Parenthetical ranges (`Recent enquiries (6 months) 3`, `Missed payments (last 12 months) 0`) and stated late markers (`Two 30-day late markers`).
- Two common account-table formats (`AccountType · Lender · Masked · Status · Limit · Outstanding` and `Lender · AccountType · Opened · Limit · Outstanding · Status`).
- Simulated/sample report detection so test disclaimers mentioning bureau names are never mislabeled as official bureau reports.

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
| **Goal Mode (Dynamic)** | `GET /api/goals/templates`, `POST /api/goals`, `GET /api/goals`, `PATCH /api/goals/:id`, `PATCH /api/goals/:id/progress`, `DELETE /api/goals/:id` |
| **EMI & Email Alerts** | `POST /api/emi`, `GET /api/emi`, `GET /api/emi/email-status`, `POST /api/emi/send-summary-alert`, `POST /api/emi/run-sweep-now`, `PATCH /api/emi/:id/status`, `POST /api/emi/:id/send-test-reminder`, `DELETE /api/emi/:id` |
| **AI Financial Coach** | `POST /api/ai/chat`, `GET /api/ai/history`, `DELETE /api/ai/history` |
| **30-60-90 Day Program** | `GET /api/challenges`, `PATCH /api/challenges/:id/progress` |

---

## Testing & Verification
```bash
# Backend unit tests (utilization, EMI, zero-interest, minimum-due trap, risk simulation, loan readiness, PDF parser)
cd backend && npm test       # 8 pass, 0 fail

# Frontend production build
cd frontend && npm run build # Compiles cleanly via Vite
```

---

## Security & Privacy
- Passwords hashed with `bcryptjs` (`select: false` on `passwordHash`).
- Strict `userId: req.user._id` ownership checks isolate every user's financial data.
- Uploaded PDFs validated for `.pdf` MIME + extension + `10 MB` limit, stored with randomized names, and securely deleted on request (both DB record and file).
- Rate limiting on auth endpoints (`express-rate-limit`), Helmet security headers, and explicit CORS allowlist.
- Never requests PAN, Aadhaar, card PINs, CVVs, or banking passwords.
- Explicit user consent required before report processing; payments are never auto-marked as paid without user confirmation.
- Secrets (`backend/.env`), `node_modules/`, `dist/`, and `backend/uploads/` are excluded via `.gitignore`.

---

## Deployment
- **Frontend (Vercel):** Root `frontend`, Build `npm run build`, Output `dist`, Env `VITE_API_URL=https://<your-backend-url>/api`.
- **Backend (Render):** Root `backend`, Build `npm install`, Start `npm start`, configure all environment variables from `backend/.env.example`.
- **Database:** MongoDB Atlas cluster URI in `MONGODB_URI`.

---

## Documentation
- See [doc.md](doc.md) for the complete Senior PM, Fintech Domain, and Full-Stack Architecture specification (personas, formulas, Mongoose schemas, API contracts, security posture, and roadmap).
