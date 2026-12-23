# CreditWise AI — Complete Product, Fintech Domain & Architecture Documentation

> **Document Owner:** Senior Product Manager · Fintech Domain Expert · Full-Stack Product Architect  
> **Product:** CreditWise AI (`Understand Your Credit. Improve Your Financial Future.`)  
> **Version:** 1.0 (Production-Style Full-Stack Prototype)  
> **Stack:** MongoDB · Express.js · React 18 (Vite) · Node.js · Tailwind CSS · Recharts · Google Gemini API

---

## Table of Contents

1. [Executive Summary & Product Vision](#1-executive-summary--product-vision)
2. [Problem Statement & Market Context](#2-problem-statement--market-context)
3. [Target Personas & Two Core User Journeys](#3-target-personas--two-core-user-journeys)
4. [System Architecture & Data Flow](#4-system-architecture--data-flow)
5. [Design System & UX Principles](#5-design-system--ux-principles)
6. [Deep-Dive Feature Specifications](#6-deep-dive-feature-specifications)
   - [6.1 Landing Page & Product Positioning](#61-landing-page--product-positioning)
   - [6.2 Authentication, Sessions & Access Control](#62-authentication-sessions--access-control)
   - [6.3 Post-Registration Onboarding (3-Step Stepper)](#63-post-registration-onboarding-3-step-stepper)
   - [6.4 Main Credit Health Dashboard](#64-main-credit-health-dashboard)
   - [6.5 Module 1 — AI Credit Health Analyzer & PDF Parser](#65-module-1--ai-credit-health-analyzer--pdf-parser)
   - [6.6 Module 2 — What-If Credit Health Simulator](#66-module-2--what-if-credit-health-simulator)
   - [6.7 Module 3 — AI Credit Risk Early Warning & Life Event Simulator](#67-module-3--ai-credit-risk-early-warning--life-event-simulator)
   - [6.8 Module 4 — Minimum Due Trap Calculator](#68-module-4--minimum-due-trap-calculator)
   - [6.9 Module 5 — Apply or Wait? Loan Application Readiness Checker](#69-module-5--apply-or-wait-loan-application-readiness-checker)
   - [6.10 Module 6 — Goal Mode: Credit Goal Planner](#610-module-6--goal-mode-credit-goal-planner)
   - [6.11 Module 7 — Smart EMI & Payment Reminder System](#611-module-7--smart-emi--payment-reminder-system)
   - [6.12 Module 8A — AI Financial Coach](#612-module-8a--ai-financial-coach)
   - [6.13 Module 8B — 30-60-90 Day Credit Improvement Challenge](#613-module-8b--30-60-90-day-credit-improvement-challenge)
   - [6.14 First Credit Path (Beginner Journey)](#614-first-credit-path-beginner-journey)
   - [6.15 Profile & Notification Settings](#615-profile--notification-settings)
7. [Deterministic Financial Calculation Engine](#7-deterministic-financial-calculation-engine)
8. [Simulated Credit Bureau Adapter](#8-simulated-credit-bureau-adapter)
9. [AI Integration & Anti-Hallucination Architecture](#9-ai-integration--anti-hallucination-architecture)
10. [Database Design & Indexing Strategy](#10-database-design--indexing-strategy)
11. [REST API Contract Reference](#11-rest-api-contract-reference)
12. [Security, Privacy, Ethics & Regulatory Posture](#12-security-privacy-ethics--regulatory-posture)
13. [Testing Strategy & Quality Gates](#13-testing-strategy--quality-gates)
14. [Deployment & Scaling Blueprint](#14-deployment--scaling-blueprint)
15. [Product Metrics (KPIs) & Future Roadmap](#15-product-metrics-kpis--future-roadmap)

---

## 1. Executive Summary & Product Vision

**CreditWise AI** is not a passive credit-score viewer. It is an **action-oriented, explainable credit health and financial risk-prevention platform** built around one foundational principle:

> **Deterministic math computes the numbers. AI explains the meaning.**

In consumer fintech, many apps either display a single opaque bureau number with aggressive loan upsells, or let generative AI improvise inaccurate interest and eligibility figures. CreditWise AI separates concerns strictly:

- Every utilization ratio, EMI amount, revolving interest loop, cash-flow buffer, health index, and loan-readiness verdict is computed by **audited, unit-tested backend services**.
- **Google Gemini** (`@google/genai`) runs exclusively on the backend with a strict grounding prompt—explaining verified user numbers in plain English and never inventing bureau scores or promising guaranteed loan approvals.
- Both **credit-experienced users** and **first-time credit users (NTC — New to Credit)** receive honest, tailored experiences. First-time users are never shown a fabricated score; they see `"No established credit history"` paired with a cash-flow-based readiness index.

---

## 2. Problem Statement & Market Context

Across emerging and mature credit markets (including India's rapidly growing retail credit ecosystem), consumers routinely suffer avoidable financial harm from five systemic gaps:

| User Pain Point | Real-World Consequence | How CreditWise AI Solves It |
| --- | --- | --- |
| **Opaque credit reports** | Users see a 3-digit score without knowing *why* it is fair or weak. | **Module 1** parses PDF reports, extracts accounts, flags utilization/enquiries/overdues, and explains each factor plainly. |
| **The Minimum Due misconception** | Cardholders believe paying ~5% minimum due clears or protects them from expensive debt; compounding interest traps them for years. | **Module 4** visualizes the true month-by-month cost of Minimum Due vs. Fixed Monthly Payment vs. Full Repayment, plus an unpayable-debt alert. |
| **Reactive financial stress** | Households commit to EMIs assuming income and expenses never change, defaulting after one shock. | **Module 3** stress-tests 6 unexpected life events *before* they affect repayment habits. |
| **Impulsive credit applications** | Repeated applications during high utilization or overdue status stack hard enquiries and trigger rejections. | **Module 5** delivers a transparent rule-based `APPLY` / `FIX FIRST` / `WAIT` readiness check with tenure comparisons. |
| **Exclusion of New-to-Credit (NTC) users** | Students and young earners have no credit history and either get ignored or fall into risky starter debt. | **First Credit Path** provides a zero-fake-score readiness assessment and structured beginner education. |

---

## 3. Target Personas & Two Core User Journeys

### Target Personas
1. **The Active Borrower / Cardholder (Journey A)** — Salaried or self-employed professional (e.g., ages 24–40) holding 1+ credit cards or personal/auto loans, managing EMIs, planning a larger goal like a home loan, and seeking clarity on utilization and repayment optimization.
2. **The Over-Leveraged / Stressed Borrower (Journey A — Risk Focus)** — User carrying >50% utilization, multiple recent enquiries, or tight cash flow who needs early warning stress tests and a realistic payoff plan.
3. **The New-to-Credit Beginner (Journey B)** — Student or first-time earner with no credit report or score who wants to evaluate affordability, understand billing cycles and EMIs, and prepare safely for their first credit card.

### Journey Comparison Flow

```mermaid
flowchart TD
    A["Visitor on Landing Page (/)"] --> B["Register / Login"]
    B --> C{"Onboarding: Choose Journey (/onboarding)"}
    C -->|"Journey A: Existing Credit History"| D{"Data Source Choice"}
    D -->|"Upload PDF (max 10 MB) or Manual Entry"| E["AI Credit Health Analyzer (/analyzer)"]
    D -->|"Try Demo Report"| F["Load SIMULATED_DEMO Profile (101)"]
    F --> G["Dashboard (/dashboard)"]
    E --> G
    G --> H["Modules 2–8: Simulators, Risk, Trap, Apply/Wait, Goals, EMIs, AI Coach, Challenge"]
    C -->|"Journey B: No Credit History"| I["First Credit Path (/first-credit-path)"]
    I --> J["Financial Readiness Assessment (No Fake Score)"]
    J --> K["6 Beginner Credit Lessons + Starter Goal"]
    K --> G
```

---

## 4. System Architecture & Data Flow

CreditWise AI uses a clean **3-tier decoupled MERN architecture** designed for maintainability, horizontal scalability, and future authorized credit bureau integration.

```mermaid
flowchart LR
    subgraph Client["Frontend (React 18 + Vite + Tailwind)"]
        UI["Pages & Reusable Components"]
        CTX["AuthContext & ToastContext"]
        AX["Axios Client (JWT Interceptor)"]
    end

    subgraph Server["Backend (Node.js + Express REST API)"]
        MW["Helmet · CORS · Rate Limit · JWT Auth · Multer"]
        RT["10 Domain Route Modules"]
        SV["Deterministic Services Layer"]
        CRON["Node-Cron Scheduler (09:00 Daily)"]
    end

    subgraph Data["Persistence & External Services"]
        DB[("MongoDB / Mongoose (9 Collections)")]
        FS["Local PDF Storage (/uploads)"]
        GEM["Google Gemini API (Backend Only)"]
        SMTP["Nodemailer SMTP (Dev Dry-Run Fallback)"]
    end

    UI --> CTX --> AX
    AX -->|"HTTPS / JSON (Proxy: /api)"| MW --> RT --> SV
    SV --> DB
    SV --> FS
    SV -->|"Grounded Context Only"| GEM
    CRON --> DB
    CRON --> SMTP
```

### Architectural Separation of Concerns
- **`config/`**: Database lifecycle (`db.js`) and Gemini SDK initialization (`gemini.js`).
- **`middleware/`**: Stateless JWT verification & role authorization (`authMiddleware.js`), centralized safe error handling (`errorMiddleware.js`), and MIME/extension/size-validated PDF upload handling (`uploadMiddleware.js`).
- **`models/`**: 9 Mongoose schemas with compound indexes and strict user-ownership keys (`userId`).
- **`utils/`**: Pure, side-effect-free financial math helpers (`emiCalculator.js`, `creditCalculations.js`, `validators.js`).
- **`services/`**: Orchestration and domain logic (`creditAnalysisService.js`, `repaymentCalculator.js`, `loanReadinessService.js`, `riskSimulationService.js`, `goalPlannerService.js`, `dummyCreditAPI.js`, `aiService.js`, `reminderService.js`).
- **`routes/`**: REST endpoints validating inputs, enforcing `userId` isolation, invoking services, and persisting results.

---

## 5. Design System & UX Principles

CreditWise AI maintains a cohesive, trust-first **modern fintech design language**:

| Token / Pattern | Specification | Purpose |
| --- | --- | --- |
| **Brand Navigation Chrome** | Deep navy vertical sidebar (`#0f163b → #080d25`) with glowing indigo-violet active pill (`#5a67f2 → #7467f0`) | Creates visual hierarchy and keeps 11 core tools one click away. |
| **Workspace Canvas** | Soft airy lavender-tinted neutral (`#f3f5fc`) with white `rounded-2xl` cards & subtle shadows | Reduces cognitive fatigue during data-dense financial analysis. |
| **Hero / Marketing Surface** | Deep midnight navy (`#020817 → #05112c`) with cyan orbital arcs and `#19e8e8` accents | High-impact, credible fintech landing presence. |
| **Semantic Status Colors** | Emerald (`Positive / Healthy / APPLY / On Time`), Amber (`Warning / Fair / Medium / FIX FIRST`), Rose (`Critical / High / Overdue / WAIT`) | Instant pre-attentive risk comprehension. |
| **Typography** | `Plus Jakarta Sans` + `Inter` with bold weights (`font-extrabold` / `font-black`) and `#080d24` high-contrast ink | Ensures KPIs, currency amounts, and advice scan effortlessly. |
| **Motion & Scroll Stability** | Contained inner scrolling (`overscroll-contain`), non-jumping scroll inside chat window (`scrollTo`), no vertical hover-bounce on interactive cards | Prevents layout jitter and cursor-edge oscillation. |
| **Command Palette** | Global `Ctrl + K` shortcut modal | Lets power users jump to any tool or ask the AI Coach instantly. |
| **Trust Signifiers** | Inline `SIMULATED DEMO` badges, `Single Report Snapshot` labels, `Your Data is Safe` card, explicit consent checkboxes | Eliminates dark patterns and reinforces transparency. |

---

## 6. Deep-Dive Feature Specifications

### 6.1 Landing Page & Product Positioning
- **Route:** `/` (`LandingPage.jsx`)
- **Objective:** Communicate value in under 5 seconds, build trust, and route users into registration/login.
- **Key Sections:**
  - **Navbar:** Ascending 3-bar **CreditWise AI** SVG logo, anchor navigation (`Home`, `Features`, `How It Works`, `About`), `Login`, and `Get Started →`.
  - **Hero:** Eyebrow badge (`AI-Powered Credit Assistant`), headline with cyan brush underline, CTAs (`Get Started Free →`, `Watch Demo` modal), trust strip (`Secure & Private | AI-Powered Insights | For Students & Professionals`), and a rich laptop + mobile preview surrounded by floating glass metric cards (`Credit Utilization 60%`, `Credit Score 720 (Demo)`, `Monthly EMI ₹8,000`, `Financial Health Good`).
  - **Wave Transition → `Our Powerful Features`:** 6 feature cards summarizing core tools.
  - **How It Works:** Side-by-side breakdown of Journey A (Existing Credit History) vs. Journey B (First Credit Path).
  - **Built for Trust Banner & Footer:** Explicit statement on deterministic calculations, zero fabricated scores, and zero collection of PAN/Aadhaar/PIN/CVV.

### 6.2 Authentication, Sessions & Access Control
- **Routes:** `/login` (`LoginPage.jsx`), `/register` (`RegisterPage.jsx`)
- **Backend:** `authRoutes.js`, `authMiddleware.js`, `User.js`
- **Capabilities:**
  - Registration validates full name, email format, password length (`≥ 8` chars), and password confirmation.
  - Passwords are salted (`genSalt(10)`) and hashed via `bcryptjs`. The `passwordHash` field carries `select: false` so it is never accidentally serialized.
  - Stateless JWT tokens (default expiry `7d`) stored and attached via Axios request interceptor (`Authorization: Bearer <token>`).
  - Automatic session cleanup and redirect to `/login` on `401` responses for protected pages.
  - Rate limiting via `express-rate-limit` (`40` requests per `15` minutes per IP on auth endpoints).
  - Prototype-safe **Forgot / Reset Password** flow using cryptographically random tokens (`crypto.randomBytes(20)`), stored SHA-256-hashed with a `30`-minute expiration window and non-leaking response messaging.
  - Automatic seeding of a **30-60-90 Day Challenge** on user registration (plus a starter `first_credit_card` goal if registered via Journey B).
  - Role field (`user` | `admin`) with reusable `authorize(...roles)` middleware ready for administrative extensions.

### 6.3 Post-Registration Onboarding (3-Step Stepper)
- **Route:** `/onboarding` (`OnboardingPage.jsx`)
- **Rendered Inside:** `DashboardLayout` (light canvas + full sidebar tabs visible immediately—no jarring dark detour).
- **Visual Components:**
  - Centered 3-step horizontal stepper: **`1 Choose Journey`** (active purple) → `2 Set up Profile` → `3 Get Insights`.
  - Headline: *`Let’s personalize your credit journey`* with curved purple brush underline.
  - **Left Card (`For Existing Users`):** Lavender pill, custom 3D-style `720` credit report + purple credit card SVG (`ExistingHistoryArt`), 3 green-check bullets, and dual actions:
    - **`Upload Report / Enter Manually →`** — persists `journeyType: 'existing'` and routes to `/analyzer`.
    - **`▷ Try Demo Report`** — loads `SIMULATED_DEMO` profile `101`, seeds a sample `Home Loan in 6 Months` goal and a sample `₹8,000` EMI reminder, and routes to `/dashboard`.
  - **Right Card (`For New Users`):** Mint pill, custom isometric lavender steps + green sprout + purple flag SVG (`NewUserStepsArt`), 3 green-check bullets, and full-width navy CTA **`Start First Credit Path →`** (persists `journeyType: 'first_time'` and routes to `/first-credit-path`).

### 6.4 Main Credit Health Dashboard
- **Route:** `/dashboard` (`DashboardPage.jsx`)
- **Backend Aggregation:** `GET /api/credit/dashboard` queries 6 collections in parallel (`CreditReport`, `FinancialAssessment`, `Recommendation`, `EMI`, `Challenge`, `FinancialGoal`).
- **4-Row Layout:**
  - **Row 1 (Primary Intelligence):**
    - *Your Credit Score:* Semicircular `300–900` gauge (`CreditScoreGauge`). If historical readings (`scoreHistory.length >= 2`) exist, shows the `▲/▼ pts vs last month` badge and Recharts purple area trend chart. If a single PDF snapshot was uploaded, honestly renders **`Single Report Snapshot`**. If no report exists, displays **`No established credit history`** (`First Credit Path`).
    - *Financial Health:* Circular progress ring (`HealthRing`, `0–100%`) showing the internal habit index (or NTC readiness index) with explicit tooltip clarifying it is **not** a bureau score.
    - *Ask CreditWise AI:* Lavender promo card with generated 3D robot mascot (`/ai-robot.jpg`) and **`Chat Now →`** button.
  - **Row 2 (6 KPI Cards):** Credit Utilization (exact 1-decimal `%` + `Low`/`Medium`/`High` pill + progress bar), Outstanding Balance, Active Loans, Monthly EMI, Payment History, Recent Enquiries.
  - **Row 3 (Action & Progress):**
    - *Top Factors Affecting Your Credit:* Up to 3 active recommendations from the rule engine with priority pills (`High`/`Medium`/`Low`).
    - *Your 30-60-90 Day Challenge:* Live task completion ratio, gradient progress bar, and 4 directly interactive checkboxes persisted to MongoDB.
    - *Your Goal:* Active goal title, percentage complete, house illustration (`GoalHouse`), and 4-phase timeline (`Plan → Improve → Stabilize → Apply`).
  - **Row 4 (Explore Financial Tools):** 5 pastel-tinted shortcut cards linking to Minimum Due Calculator, Apply or Wait?, Life Event Simulator, What-If Simulator, and EMI Reminders.

### 6.5 Module 1 — AI Credit Health Analyzer & PDF Parser
- **Route:** `/analyzer` (`CreditAnalyzerPage.jsx`)
- **Backend:** `creditRoutes.js`, `creditAnalysisService.js`, `uploadMiddleware.js`
- **Core Capabilities:**
  - **3 Segmented Pill Tabs:** `Upload Report` (default), `Manual Entry`, `Simulated Profile`.
  - **Privacy & Security Panel (`Your Data is Safe`):** Highlights encrypted transfer, read-only analysis, and insight-only usage, backed by a mandatory user consent checkbox (`userConsented`).
  - **Multer PDF Validation:** Accepts strictly `.pdf` MIME + extension up to `MAX_UPLOAD_MB` (`10 MB` default). Generates randomized server filenames (`report-<timestamp>-<hex>.pdf`).
  - **Hardened PDF Text Parser (`parseCreditReportText`):**
    - Converts replacement square characters (`■`, `□`, `▪`, `\uFFFD`) to `₹`.
    - Handles standard currency prefixes (`₹`, `Rs.`, `INR`) **and** missing-glyph stray `n` prefixes produced by some PDF generators immediately before digits (e.g., `Total credit limitn5,00,000` → `500000`).
    - Parses Indian comma-formatted numbers (`5,00,000`, `2,18,000`, `82,000`).
    - Supports parenthetical label ranges (`Recent enquiries (6 months) 3`, `Missed payments (last 12 months) 0`).
    - Extracts individual **account rows** (`Credit card`, `Personal loan`, `Consumer loan`, `Home loan`, `Auto loan`, `Car loan`, `Education loan`) and sums them as a fallback if summary lines are absent.
    - Checks for simulated/sample test-report wording *before* checking bureau names in disclaimers—preventing sample PDFs from being falsely tagged as `CIBIL`.
  - **Visualizations & Output:**
    - `Your Credit Score` gauge + trend chart (or `Single Report Snapshot` panel).
    - `Credit Summary` card (Total Credit Limit, Outstanding Balance, exact Credit Utilization + pill, Active Loans, Recent Enquiries).
    - `Debt / Limit Breakdown` purple/lavender donut chart with centered utilization `%`.
    - `Key Factors Affecting Your Score` indicative educational weights (`Payment History 35%`, `Credit Utilization 30%`, `Credit Age 15%`, `Credit Mix 10%`, `New Enquiries 10%`).
    - `AI Insights` (color-coded positive/warning/info bullets + Gemini/backend summary).
    - `Recommended Actions` (interactive checkboxes).
    - `Extracted Credit Accounts` table & `Saved Report History` with **secure deletion** (removes both the MongoDB document and the physical PDF file from disk).

### 6.6 Module 2 — What-If Credit Health Simulator
- **Route:** `/simulator` (`SimulatorPage.jsx`)
- **Backend:** `POST /api/simulator/scenario`, `GET /api/simulator/history`
- **Inputs:** Credit Limit (`₹`), Current Outstanding Balance (`₹`), Proposed Repayment (`₹`), Planned Additional Spend (`₹`). Includes interactive sliders, direct numeric inputs, and 3 one-click presets (`Pay ₹15,000`, `Bring to 30%`, `Pay in Full`).
- **Outputs:** Current vs. Simulated Utilization `%`, delta percentage points, New Available Credit, Balance Reduction, Remaining Amount to Reach `30%`, and a Recharts comparison bar chart with a dashed green **`30% Target`** reference line.
- **Persistence:** Saves every run to `ScenarioSimulation` (`scenarioType: 'credit_utilization'`).
- **Guardrail:** Displays simulated utilization & available credit changes only—never claims guaranteed future score-point gains.

### 6.7 Module 3 — AI Credit Risk Early Warning & Life Event Simulator
- **Route:** `/risk-warning` (`RiskWarningPage.jsx`)
- **Backend:** `riskRoutes.js`, `riskSimulationService.js`
- **Pre-Filled Defaults:** `GET /api/risk/summary` pulls the user's latest `FinancialAssessment` and active `EMI` obligations automatically.
- **6 Supported Life-Event Scenarios:**
  1. `income_decrease` — Reduces monthly income by `shockAmount`.
  2. `medical_expense` — Deducts one-time medical shock from savings.
  3. `household_emergency` — Deducts one-time repair/emergency cost from savings.
  4. `new_loan` — Adds proposed monthly EMI to existing EMI burden.
  5. `temporary_income_loss` — Sets income to `0` and deducts `(EMI + Essentials + Other) × shockMonths` (capped 1–24 months) from savings.
  6. `expense_increase` — Raises monthly essential expenses by `shockAmount`.
- **Traffic-Light Risk Classification:**
  - **Red (`Potential Cash-Flow Shortfall`):** `simulatedBuffer < 0` OR `simulatedSavings < 0`.
  - **Amber (`Reduced Financial Buffer`):** `simulatedBuffer < monthlyIncome × 0.15` OR `(oneTimeImpact > 0 && emergencyMonthsCovered < 2)`.
  - **Green (`Comfortable Estimated Cash Flow`):** All other positive cases.
- **Guardrail:** Explicitly estimates cash-flow stress strictly from user inputs; never claims to predict actual loan defaults or bureau score drops.

### 6.8 Module 4 — Minimum Due Trap Calculator
- **Route:** `/minimum-due` (`MinimumDuePage.jsx`)
- **Backend:** `POST /api/repayment/calculate`, `repaymentCalculator.js`
- **Inputs:** Outstanding Card Balance, Monthly Interest Rate (`%`, annualized approx shown as `r × 12`), Minimum Due `%` (default `5%`), Minimum Floor Amount (`₹`), Custom Fixed Monthly Payment (`₹`), Target Debt-Free Timeline (`months`).
- **3-Way Comparison:**
  - **Option A — Pay Minimum Due:** Monthly payment `= max(minFloor, preBalance × minPct / 100)`.
  - **Option B — Pay Fixed Amount:** Constant monthly payment until balance clears.
  - **Option C — Pay in Full:** Clears in 1 cycle with `₹0` revolving interest assumed; displays interest avoided vs. Option A & Option B.
- **Safety Protections:**
  - Hard loop cap of `MAX_MONTHS = 600` (50 years) prevents infinite loops.
  - Detects unpayable debt immediately on Month 1 (`intendedPayment <= firstMonthInterest && monthlyRate > 0`) and projects 12 months to visually prove how the balance grows or stagnates with a clear warning banner.
- **Bonus Target-Date Calculator:** Computes the exact monthly annuity payment required to reach `₹0` in `targetMonths`.
- **Visualization:** Dual-line Recharts projection comparing remaining balance trajectories over time.
- **Disclaimer:** States that real bank statements vary by daily compounding, GST, taxes, late fees, billing dates, and new purchases, and that minimum payments do not always prevent interest or fees.

### 6.9 Module 5 — Apply or Wait? Loan Application Readiness Checker
- **Route:** `/apply-or-wait` (`ApplyOrWaitPage.jsx`)
- **Backend:** `POST /api/loan-readiness/evaluate`, `POST /api/loan-readiness/emi-simulation`, `loanReadinessService.js`
- **Rule-Based Evaluation Matrix:**

| Factor | Green | Amber | Red |
| --- | --- | --- | --- |
| **Overdue Payments** | None reported | — | Yes (`hasOverduePayments === true`) |
| **Credit Utilization** | `≤ 30%` | `30.01% – 50%` | `> 50%` |
| **Recent Enquiries** | `0 – 1` | `2` | `≥ 3` |
| **Total EMI-to-Income Ratio** *(Existing + New)* | `≤ 40%` | `40.01% – 50%` | `> 50%` |

- **Verdict Aggregation Logic:**
  - **`WAIT` (Red):** `redCount >= 2` OR `hasOverduePayments === true`.
  - **`FIX FIRST` (Amber):** `redCount === 1` OR `amberCount >= 2`.
  - **`APPLY` (Green):** Otherwise (*explicitly notes this is not a lender approval*).
- **Additional Features:** Estimated new monthly EMI, multi-tenure comparison table (`baseYears - 2`, `baseYears`, `baseYears + 2` clamped `≥ 12` months) showing monthly EMI, total interest, total repayment, and resulting EMI-to-income ratio, plus prioritized next actions.

### 6.10 Module 6 — Goal Mode: Credit Goal Planner
- **Route:** `/goals` (`GoalsPage.jsx`)
- **Backend:** `goalRoutes.js`, `goalPlannerService.js`, `FinancialGoal.js`
- **5 Built-In Goal Templates:**
  1. `home_loan` — *6-Month Home Loan Preparation Roadmap* (`Plan → Improve → Stabilize → Apply`)
  2. `car_loan` — *4-Month Car Loan Preparation Roadmap*
  3. `reduce_utilization` — *3-Month Paydown Below 30% Roadmap*
  4. `build_habits` — *3-Month Responsible Credit Habits Roadmap*
  5. `first_credit_card` — *3-Month First Credit Card Preparation Roadmap*
- **Functionality:** Users pick a template, optional custom title, and target date; check off tasks inside month-by-month milestones; backend recalculates `progress %` and transitions goal status (`active → completed`) automatically; supports deleting goals. Active goal renders on the main Dashboard's 4-step timeline.

### 6.11 Module 7 — Smart EMI & Payment Reminder System
- **Route:** `/emi-reminders` (`EmiRemindersPage.jsx`)
- **Backend:** `emiRoutes.js`, `reminderService.js`, `EMI.js`
- **Categories Supported:** `credit_card`, `personal_loan`, `car_loan`, `home_loan`, `education_loan`, `other`.
- **Scheduler (`node-cron`):** Runs daily at **`09:00 AM`** server time:
  - Flags past-due `pending` items as `overdue` for visibility (**never** marks as `paid`).
  - Finds pending/overdue items within the user's configured `daysBefore` window (0–14 days) that haven't been reminded in the last 20 hours and belong to users with `emailRemindersEnabled: true`.
  - Sends formatted HTML reminder emails via `nodemailer` SMTP (or logs safely as `[Reminder DRY-RUN]` in dev when SMTP credentials are absent).
- **Explicit Confirmation Rule:** `PATCH /api/emi/:id/status` **rejects** `status: 'paid'` unless `userConfirmed: true` is sent from the explicit confirmation modal (*"Yes, I Paid It"*). Every confirmed payment appends an immutable entry to `paymentLogs[]`.
- **Testing Action:** Per-item **Send Test Reminder** email trigger button (`POST /api/emi/:id/send-test-reminder`).

### 6.12 Module 8A — AI Financial Coach
- **Route:** `/ai-coach` (`AiCoachPage.jsx`)
- **Backend:** `aiRoutes.js`, `aiService.js`, `ChatHistory.js`
- **UI Structure:**
  - Bold high-contrast header with `Profile context` consent toggle (lets users control whether verified profile metrics are shared with the coach) and clear-history button.
  - Fixed-height self-scrolling chat card (`overscroll-contain`) preventing page jump.
  - Permanent friendly greeting bubble + lavender user pills + rich assistant formatting (**purple numbered circular badges `1`–`5`**, bold lead-ins, and embedded **profile EMI callout strips**).
  - **`Try asking`** chip strip + attachment icon shortcut to `/analyzer` PDF upload.
  - Right panel: `Your AI Financial Coach (Available 24 × 7)` robot card, `Quick Actions` navigation card, and live `Your Insights` snapshot card (Score, Utilization, Monthly EMI, Active Loans).
- **Conversation Persistence:** Stored per user in `ChatHistory` (rolling cap of latest `80` messages).
- **Source Tagging:** Every assistant reply records `source: 'gemini' | 'educational_fallback'` for full transparency.

### 6.13 Module 8B — 30-60-90 Day Credit Improvement Challenge
- **Route:** `/challenge` (`ChallengePage.jsx`)
- **Backend:** `GET /api/challenges`, `PATCH /api/challenges/:id/progress`, `Challenge.js`
- **3 Structured Phases (10 Total Actionable Tasks):**
  - **First 30 Days — Audit & Organize** (4 tasks: *Report Reader*, *Reminder Pro*, *Budget Mapper*, *30-Day Starter*)
  - **Next 60 Days — Reduce Pressure** (3 tasks: *Balance Cutter*, *Enquiry Guard*, *60-Day Builder*)
  - **Next 90 Days — Sustain & Reassess** (3 tasks: *Risk Ready*, *Streak Keeper*, *90-Day Finisher*)
- **Gamification:** Progress bar, phase counters, earned achievement badges persisted in `earnedBadges[]`, and live preview sync on the main Dashboard.

### 6.14 First Credit Path (Beginner Journey)
- **Route:** `/first-credit-path` (`FirstCreditPathPage.jsx`)
- **Backend:** `POST /api/credit/assessment`, `FinancialAssessment.js`
- **Core Honesty Rule:** Displays a prominent dark banner: **`Credit Status: No established credit history`**. No fake bureau score is ever created.
- **Financial Readiness Assessment (`0–100` Readiness Index):** Evaluates monthly income, essential expenses, existing EMIs, emergency savings, and profile type (`salaried`, `student`, `self_employed`, `freelancer`, `other`) into:
  - Monthly Cash-Flow Surplus (`monthlyBuffer`)
  - Emergency Months Covered
  - EMI-to-Income Ratio & Savings Rate
  - Actionable plain-English insights
  - Readiness Tier: `Ready to Start Responsibly` (`≥75`), `Building Readiness` (`50–74`), `Strengthen Basics First` (`<50`).
- **6 Interactive Beginner Lessons:** What is a Credit Score?, How Do Credit Cards Work?, What is an EMI?, Why Repayment History Matters, Common Beginner Mistakes, Smart First Credit Habits.

### 6.15 Profile & Notification Settings
- **Routes:** `/profile`, `/settings` (`ProfileSettingsPage.jsx`)
- **Functionality:** Update display name, switch between Journey A (`existing`) and Journey B (`first_time`) anytime, enable/disable scheduled email reminders, configure reminder lead days (`0–14`), and review the privacy commitment banner.

---

## 7. Deterministic Financial Calculation Engine

All formulas live in `backend/utils/` and `backend/services/` and guard against `NaN`, negative inputs, missing values, extreme numbers (`MAX_SAFE_MONEY = ₹1,00,00,00,000`), and division by zero.

| Metric | Formula / Algorithm | Edge-Case Handling |
| --- | --- | --- |
| **Credit Utilization** | `(Outstanding Balance ÷ Credit Limit) × 100` | Returns `0` if `creditLimit <= 0`. Rounded to 2 decimals. |
| **Available Credit** | `max(0, Credit Limit − Outstanding Balance)` | Never negative even if balance exceeds limit. |
| **Standard EMI** | $EMI = P \cdot r \cdot \frac{(1+r)^n}{(1+r)^n - 1}$, where $r = \frac{\text{annualRate}}{12 \times 100}$ | Zero-interest loans (`r <= 0`) compute $P \div n$ separately to prevent division by zero. |
| **EMI-to-Income Ratio** | `(Existing EMI + Proposed EMI) ÷ Monthly Income × 100` | Returns `0` when `monthlyIncome <= 0`. |
| **Cash-Flow Buffer** | `Monthly Income − Existing EMI − Essential Expenses − Other Obligations` | Negative values preserved to reveal true shortfall. |
| **Credit Card Minimum Due Loop** | Per month: `interest = balance × (monthlyRate/100)`, `balance += interest`, `payment = min(balance, intendedPayment)`, `balance -= payment` | Caps iterations at `600` months; flags `unpayable: true` immediately if Month 1 `intendedPayment <= interest`. |
| **Target Payoff Payment** | Standard annuity payment for `targetMonths` using monthly rate `r` | Zero-rate falls back to `balance ÷ targetMonths`. |
| **Financial Health Indicator (0–100)** | Starts at `100`; deducts for utilization (`>30%: -6`, `>50%: -12`, `>70%: -22`), EMI ratio (`>30%: -5`, `>40%: -15`, `>50%: -25`), missed payments (`min(30, count×12)`), enquiries (`>=2: -4`, `>=4: -12`), low emergency buffer (`-10`) | Clamped to `[15, 100]`. Explicitly labeled internal habit indicator, **never** a bureau score. |

---

## 8. Simulated Credit Bureau Adapter

Real credit bureau APIs (CIBIL, Experian, Equifax, CRIF High Mark) require formal business onboarding, regulatory compliance, and signed commercial agreements.

CreditWise AI implements an **adapter-ready simulated service** (`backend/services/dummyCreditAPI.js`):

- **Public Demo Endpoint:** `GET /api/dummy-credit-report/:id`
- **Available Demo Profiles:**
  - `101`: Balanced Profile (`Score: 720`, `Utilization: 60%`, `2` enquiries, `0` missed, `3` accounts including `₹8,000` personal loan EMI)
  - `102`: Stressed Profile (`Score: 668`, `Utilization: 73%`, `4` enquiries, `1` missed payment, `1` overdue credit card)
- **Swapping to a Real Bureau Later:** Because `creditRoutes.js` consumes a normalized report DTO, replacing `dummyCreditAPI.js` with an authorized bureau adapter requires **zero frontend changes**.

---

## 9. AI Integration & Anti-Hallucination Architecture

`backend/services/aiService.js` wraps `@google/genai` (`GEMINI_MODEL`, default `gemini-2.5-flash`) with strict guardrails:

1. **Backend-Only Execution:** `GEMINI_API_KEY` never leaves Node.js.
2. **Strict Grounding System Prompt:**
   - Instructs Gemini to explain **only** backend-calculated JSON context passed into the prompt.
   - Forbids inventing scores, interest totals, or bureau records.
   - Enforces `"No established credit history"` messaging for Journey B users.
   - Forbids guaranteeing credit score increases or loan approvals.
   - Forbids requesting PAN, Aadhaar, card PINs, CVVs, or banking passwords.
3. **Graceful Educational Fallback:** If `GEMINI_API_KEY` is blank, invalid, or rate-limited, `buildFallbackAnswer()` returns accurate, structured, context-aware explanations covering utilization, minimum due traps, missed EMIs, score drops, managing multiple EMIs (with the crisp 5-point list + tracked EMI callout), and loan preparation—tagged honestly as `source: 'educational_fallback'`.
4. **Opt-In Context Sharing:** Users can toggle `Profile context` off in the AI Coach header at any time to ask general educational questions without attaching their financial data.

---

## 10. Database Design & Indexing Strategy

All 9 Mongoose collections live in MongoDB (`creditwise_ai`). Every personal record stores `userId` (`ObjectId` ref `'User'`) and every query scopes strictly by `{ userId: req.user._id }` to prevent horizontal privilege escalation (IDOR).

| Collection | Key Fields | Indexes | Purpose |
| --- | --- | --- | --- |
| **`users`** | `name`, `email` (unique), `passwordHash` (`select: false`), `role`, `journeyType`, `emailRemindersEnabled`, `monthlyReminderDaysBefore`, `resetPasswordToken/Expires` | `email` (unique) | Account identity, auth credentials, journey & notification preferences. |
| **`creditreports`** | `userId`, `bureau`, `reportType` (`UPLOADED_PDF` / `SIMULATED_DEMO` / `MANUAL_ENTRY`), `creditScore`, `scoreHistory[]`, `creditLimit`, `outstandingBalance`, `creditUtilization`, `activeLoans`, `missedPayments`, `overdueAccounts`, `recentEnquiries`, `accounts[]`, `aiSummary`, `uploadedFileMetadata`, `userConsented` | `{ userId: 1, createdAt: -1 }` | Normalized credit report snapshots & uploaded PDF metadata. |
| **`financialassessments`** | `userId`, `monthlyIncome`, `monthlyExpenses`, `existingEMI`, `savings`, `hasCreditHistory`, `employmentType`, `readinessScore`, `readinessLabel`, `monthlyBuffer`, `emergencyMonthsCovered`, `emiToIncomeRatio`, `savingsRate`, `insights[]` | `{ userId: 1, createdAt: -1 }` | Cash-flow and First Credit Path readiness assessments. |
| **`recommendations`** | `userId`, `reportId`, `category`, `title`, `issue`, `suggestion`, `priority` (`High`/`Medium`/`Low`), `source`, `isResolved` | `{ userId: 1, priority: 1, createdAt: -1 }` | Actionable factor cards derived from credit analyses. |
| **`emis`** | `userId`, `paymentName`, `category`, `amount`, `dueDate`, `recurringDay`, `status` (`pending`/`paid`/`overdue`), `paidAt`, `reminderSettings`, `paymentLogs[]` | `{ userId: 1, dueDate: 1 }`, `{ status: 1, dueDate: 1 }` | Payment reminders, overdue detection & confirmed payment history. |
| **`financialgoals`** | `userId`, `goalType`, `title`, `targetAmount`, `targetDate`, `milestones[]`, `completedTasks[]`, `progress`, `status` | `{ userId: 1, status: 1, createdAt: -1 }` | Structured multi-month financial preparation roadmaps. |
| **`challenges`** | `userId`, `duration` (`90`), `tasks[]`, `completedTasks[]`, `earnedBadges[]`, `progress` | `{ userId: 1 }` | 30-60-90 day habit program & earned achievement badges. |
| **`scenariosimulations`** | `userId`, `scenarioType` (9 enum types), `inputValues`, `calculatedResults`, `recommendations[]` | `{ userId: 1, scenarioType: 1, createdAt: -1 }` | Audit trail of utilization, risk, repayment & loan readiness runs. |
| **`chathistories`** | `userId` (unique), `messages[]` (`role`, `content`, `source`, `timestamp`) | `userId` (unique) | Persistent AI Coach thread (capped at latest 80 messages). |

---

## 11. REST API Contract Reference

All routes except `/api/health`, `/api/dummy-credit-report/:id`, and `/api/auth/{register,login,forgot-password,reset-password}` require `Authorization: Bearer <JWT>`.

| Method & Endpoint | Auth | Request / Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | API health status & server timestamp. |
| `GET /api/dummy-credit-report/:id` | Public | Returns simulated demo report (`101` or `102`) with explicit disclaimer. |
| `POST /api/auth/register` | Public | Registers user, hashes password, seeds 90-day challenge, returns JWT + user. |
| `POST /api/auth/login` | Public | Verifies credentials via bcrypt, returns JWT + user. |
| `GET /api/auth/profile` | JWT | Fetches sanitized current user profile. |
| `PATCH /api/auth/profile` | JWT | Updates name, `journeyType`, email reminder opt-in & lead days. |
| `POST /api/auth/forgot-password` | Public | Generates hashed reset token (returns `devResetToken` only in `development`). |
| `POST /api/auth/reset-password` | Public | Validates token & updates password hash. |
| `GET /api/credit/demo-profiles` | JWT | Lists available simulated demo profiles. |
| `POST /api/credit/load-demo` | JWT | Requires `userConsented: true`; saves demo report, recommendations & AI summary. |
| `POST /api/credit/upload` | JWT | `multipart/form-data` (`report` PDF, `userConsented: true`); parses PDF & analyzes. |
| `POST /api/credit/analyze` | JWT | Manual credit summary validation, analysis & persistence. |
| `POST /api/credit/assessment` | JWT | Saves First Credit Path / cash-flow readiness assessment. |
| `GET /api/credit/reports` | JWT | Lists user's latest 10 credit reports. |
| `GET /api/credit/report/:id` | JWT | Fetches a single report owned by caller. |
| `DELETE /api/credit/report/:id` | JWT | Deletes DB record and unlinks uploaded PDF file from disk. |
| `GET /api/credit/dashboard` | JWT | Unified aggregation powering all 4 rows of the main Dashboard & AI Coach insights. |
| `POST /api/simulator/scenario` | JWT | Calculates current vs. simulated utilization & available credit. |
| `GET /api/simulator/history` | JWT | Latest 10 saved utilization simulations. |
| `POST /api/risk/simulate` | JWT | Runs selected life-event cash-flow stress test & returns Green/Amber/Red risk. |
| `GET /api/risk/summary` | JWT | Returns personalized default inputs, upcoming EMIs & recent stress tests. |
| `POST /api/repayment/calculate` | JWT | Computes Option A/B/C comparison, unpayable warning & target-date plan. |
| `POST /api/loan-readiness/evaluate` | JWT | Returns `APPLY` / `FIX FIRST` / `WAIT` verdict, factors & tenure comparison. |
| `POST /api/loan-readiness/emi-simulation` | JWT | Standalone EMI calculator endpoint. |
| `GET /api/goals/templates` | JWT | Returns 5 goal roadmap templates. |
| `POST /api/goals` | JWT | Instantiates goal roadmap from template. |
| `GET /api/goals` | JWT | Lists user's goals. |
| `PATCH /api/goals/:id/progress` | JWT | Toggles milestone task & recalculates `progress %`. |
| `DELETE /api/goals/:id` | JWT | Deletes goal owned by caller. |
| `POST /api/emi` | JWT | Adds recurring or one-time EMI / card bill reminder. |
| `GET /api/emi` | JWT | Lists payments + computed obligation/pending/overdue/paid summary. |
| `PATCH /api/emi/:id/status` | JWT | Updates status (`paid` requires explicit `userConfirmed: true`). |
| `POST /api/emi/:id/send-test-reminder` | JWT | Fires SMTP reminder email (or logs dry-run if SMTP unset). |
| `DELETE /api/emi/:id` | JWT | Removes payment reminder. |
| `POST /api/ai/chat` | JWT | Answers question via Gemini (or educational fallback) with optional profile context. |
| `GET /api/ai/history` | JWT | Returns persisted conversation history. |
| `DELETE /api/ai/history` | JWT | Clears user's conversation history. |
| `GET /api/challenges` | JWT | Fetches (or initializes) user's 30-60-90 day challenge. |
| `PATCH /api/challenges/:id/progress` | JWT | Toggles challenge task & awards badges. |

---

## 12. Security, Privacy, Ethics & Regulatory Posture

- **Data Minimization:** Never collects PAN numbers, Aadhaar numbers, bank account passwords, UPI PINs, card numbers, CVVs, or OTPs.
- **Explicit Consent:** Credit report PDF uploads and demo loads require `userConsented: true` before processing.
- **Upload Hardening:** Multer restricts MIME type to `application/pdf`, extension to `.pdf`, max file size to `10 MB`, and uses randomized non-guessable filenames. Deleting a report calls `fs.unlinkSync()` via `path.basename()` to prevent path traversal.
- **Transport & App Hardening:** `helmet` security headers, explicit CORS allowlist (`CLIENT_URL` + localhost in dev), `express-rate-limit` on auth endpoints, and centralized safe error responses (`stack` suppressed outside `development`).
- **Financial Honesty & Ethical Guardrails:**
  - Never fabricates credit scores for NTC users.
  - Never mislabels simulated/sample reports as real CIBIL/Experian/Equifax/CRIF reports.
  - Never claims guaranteed score point increases or guaranteed loan approvals.
  - Never auto-marks EMI payments as paid without explicit user confirmation.
  - Clearly notes that credit factor weights and repayment schedules are educational estimates.

---

## 13. Testing Strategy & Quality Gates

### Automated Backend Tests (`backend/tests/calculations.test.js`)
Executed via Node's built-in test runner (`npm test` inside `backend/`):
1. Credit utilization normal & zero-limit safety + available credit math.
2. Standard reducing-balance EMI & zero-interest loan EMI + EMI-to-income ratio safety.
3. Minimum Due Trap unpayable-debt warning (`payment <= monthly interest`).
4. Minimum Due Trap 3-way comparison (`₹1,500` vs `₹3,000` vs full repayment).
5. Cash-flow buffer calculation & Early Warning green/red stress classification.
6. Apply or Wait? verdict (`WAIT` for overdue + high utilization + enquiries).
7. Hardened PDF parser covering fallback rupee glyphs (`n`), Indian comma formatting, parenthetical ranges, simulated sample detection, and tabular account extraction.

**Current Status:** `7 pass, 0 fail`.

### Production Build & Live Integration Verification
- **Frontend Production Build:** `npm run build` compiles cleanly via Vite (`0` errors).
- **Live End-to-End API Smoke Test:** Verified MongoDB persistence across auth register/login, demo bureau report loading, goal creation & progress toggle, EMI seeding, challenge updates, simulator, risk early warning, repayment trap, loan readiness, and AI coach replies.
- **Server Health & Proxy:** Verified HTTP `200` on `http://127.0.0.1:5173`, `ok` on `http://localhost:5000/api/health`, and `ok` through Vite's `/api` proxy.

---

## 14. Deployment & Scaling Blueprint

| Layer | Recommended Host | Key Configuration |
| --- | --- | --- |
| **Frontend** | **Vercel** | Root: `frontend`, Build: `npm run build`, Output: `dist`, Env: `VITE_API_URL=https://<api-domain>/api`. Add SPA rewrite (`/* → /index.html`). |
| **Backend API** | **Render** (Web Service) | Root: `backend`, Build: `npm install`, Start: `npm start`, Env: mirror `backend/.env.example` with strong `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL=https://<frontend-domain>`. |
| **Database** | **MongoDB Atlas** | M0+ cluster with TLS URI in `MONGODB_URI` and restricted IP network access. |
| **Object Storage (Scale-Up)** | **AWS S3 / Cloudflare R2** | Replace local `backend/uploads/` disk storage before horizontal auto-scaling, with encrypted-at-rest buckets and signed short-lived access. |
| **Cron & Email (Scale-Up)** | **Managed Queue / Resend / SES** | Offload daily `node-cron` sweep to a dedicated worker/queue to prevent duplicate emails across multi-instance deployments. |

---

## 15. Product Metrics (KPIs) & Future Roadmap

### Suggested North-Star & Product KPIs
- **Activation Rate:** `%` of registered users who complete onboarding and load/upload at least one report or NTC readiness assessment.
- **Tool Engagement:** Average distinct financial modules used per active user per 30 days.
- **Risk Prevention Impact:** `%` of users running **Apply or Wait?** or **Minimum Due Trap** who adjust target payment/wait behavior.
- **Repayment Discipline:** On-time confirmed EMI payment rate inside **EMI & Reminders**.
- **Retention & Habit Progress:** 30 / 60 / 90-day completion rate on the **Improvement Challenge**.

### Recommended Roadmap (Phase 2 & 3)
1. **Authorized Bureau Integration:** Replace `dummyCreditAPI.js` with an Account Aggregator / licensed bureau API adapter behind user OTP consent.
2. **Multi-Report Historical Tracking:** Diff consecutive uploaded PDFs automatically to build genuine multi-month `scoreHistory` and utilization trends.
3. **Passwordless / OAuth & 2FA:** Add Google OAuth and optional TOTP two-factor authentication for financial accounts.
4. **In-App OCR Fallback:** Add vision/OCR extraction for scanned image-only credit report PDFs.
5. **Interactive Calendar & Push Notifications:** Monthly calendar view inside **EMI & Reminders** plus Web Push / WhatsApp notification channels alongside SMTP email.
6. **Code-Splitting & Bundle Optimization:** Introduce `React.lazy()` route-level splitting in Vite to cut initial JS bundle size below `500 kB`.
7. **Localization:** Multi-language educational guidance (English, Hindi, Marathi, etc.) via Gemini and localized UI strings.
8. **CI/CD & E2E Tests:** GitHub Actions running `npm test`, `npm run build`, and Playwright end-to-end flows on every pull request.

---

*Built with deterministic financial integrity, transparent AI guidance, and user trust at the core.*
