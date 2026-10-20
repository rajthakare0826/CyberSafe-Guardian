# CyberGuard — Cyber Threat Defense Workstation

CyberGuard is an educational cyber threat defense workstation and security readiness web application. Built for modern ethical-hacking awareness and security operations center (SOC) workflows, the platform provides client-side heuristic link inspection, zero-storage password entropy evaluation, threat readiness assessments, structured defensive doctrine briefings, and adaptive security remediation recommendations.

---

## 1. System Architecture Overview

```
┌────────────────────────────────────────────────────────┐
│               CyberSafe Guardian Client                │
│       React 18 + Vite + Lucide Icons + SOC Theme       │
│                                                        │
│  [Heuristic Link Scanner]      [Zero-Storage Auditor]  │
│  [Threat Readiness Quiz]       [Safety Knowledge Hub]  │
│  [Awareness Scorecard]         [Adaptive Guidance]     │
└───────────────▲────────────────────────▲───────────────┘
                │                        │
       Local In-Browser           HTTP REST / JSON
     Cryptographic Checks          (Vite Proxy)
                │                        │
                │         ┌──────────────▼──────────────┐
                │         │     Express.js REST API     │
                │         │   - Input Validation        │
                │         │   - Centralized Errors      │
                │         │   - Question Bank Engine    │
                │         │   - URL Heuristic Verifier  │
                │         └──────────────┬──────────────┘
                │                        │
                │            PostgreSQL Connection
                │             (Graceful Fallback)
                │                        │
                │         ┌──────────────▼──────────────┐
                │         │     Supabase PostgreSQL     │
                │         │   - quiz_questions          │
                │         │   - quiz_submissions        │
                │         │   - Row Level Security (RLS)│
                └─────────┴─────────────────────────────┘
```

### Component Responsibilities

1. **Frontend (`/frontend`)**
   - Implements a dedicated dark SOC / threat workstation user interface adhering to strict cybersecurity design standards (`#05080D` base, `#00F5A0` neon green, `#00D9FF` cyber cyan).
   - Renders interactive security tools with accessible form controls and responsive layouts for mobile, tablet, and desktop viewports.
   - Executes client-side cryptographic and heuristic evaluations directly in volatile browser memory.

2. **Backend (`/backend`)**
   - Node.js & Express REST API server listening on port 5000.
   - Provides structured endpoints with request logging, CORS restriction, and strict input validation.
   - Serves sanitized quiz questions (stripping answer keys), grades submitted answers securely, and persists submissions.
   - Includes graceful database fallback: if Supabase credentials are not provided, runs seamlessly in local memory-cache mode so features never break during evaluation or viva presentations.

3. **Database (`/supabase/migrations`)**
   - Supabase PostgreSQL schema with primary keys, indexes, and Row Level Security (RLS) policies.
   - Stores questions, timestamps, scoring breakdowns, and user submissions.

---

## 2. Security Tools & Technical Mechanics

### A. Suspicious Link Scanner
- **Zero-Visit Principle**: The analyzer never sends an HTTP request or connects to the destination URL. Analysis is strictly structural and syntactic to protect the user's workstation against malicious payloads.
- **Heuristic Indicators Inspected**:
  - Transport protocol encryption (HTTPS vs. unencrypted HTTP).
  - Bare IP address hostnames (e.g. `http://192.168.1.105:8080/login`).
  - Phishing userinfo deception using `@` delimiters (e.g. `http://google.com@evil-site.com`).
  - High-risk, disposable Top-Level Domains (TLDs: `.xyz`, `.top`, `.loan`, `.work`, `.tk`, etc.).
  - Excessive subdomain stacking designed to deceive mobile browser viewports.
  - Credential harvesting keywords (`login`, `verify`, `account`, `banking`, `token`).
  - Hyphen-saturated domain names used in brand spoofing.
  - Non-standard port exposure (e.g. `:8080`, `:8443`).
- **Caveat**: Heuristic syntax pattern matching complements, but does not replace, live threat intelligence feeds, DNS blocklists, or sandbox detonation.

### B. Password Strength & Entropy Auditor
- **Zero-Storage Cryptographic Guarantee**: Password evaluation is strictly client-side. Keystrokes are never transmitted across the network, logged to server consoles, or stored in databases.
- **Shannon Entropy Calculation**:
  $$\text{Entropy (bits)} = L \times \log_2(R)$$
  Where $L$ is password length and $R$ is character keyspace pool size (lowercase: 26, uppercase: 26, digits: 10, symbols: 33).
- **Vulnerability Checks**:
  - Length threshold verification ($\ge 12$ recommended, $\ge 16$ strong).
  - Common dictionary wordlist cross-referencing (`password`, `admin`, `qwerty`, `123456`).
  - Character repetitions and sequential keystroke detection.
- **Passphrase Generator**: Generates high-entropy multi-word passphrases using `window.crypto.getRandomValues()`.

### C. Cyber Threat Readiness Quiz
- Multi-vector threat scenarios covering Spear-Phishing, Credential Stuffing, Public Wi-Fi risks, Social Engineering OTP theft, Ransomware recovery, and CVE Patch Management.
- Sanitized API delivery: answers are evaluated on the backend without leaking answer keys in advance.
- Post-submission debrief: provides defense rationales explaining why the correct answer stops the attack vector.

### D. Safety Knowledge Hub
- 8 structured SOC security briefings with category filters and search:
  1. Phishing & Social Engineering Countermeasures
  2. Password Management & High-Entropy Passphrases
  3. Multi-Factor Authentication (MFA & Passkeys)
  4. Suspicious Attachments & Drive-by Downloads
  5. Safe Web Browsing & DNS Hygiene
  6. Patch Management & Zero-Day Vulnerability Cycles
  7. Account Protection & Session Token Hijacking
  8. First-Responder Incident Containment Playbook
- Interactive reading completion tracking that feeds directly into the Awareness Score dashboard.

### E. Awareness Score Dashboard
- Transparent mathematical formula:
  $$\text{Composite Awareness Score} = (\text{Assessment Score \%} \times 0.60) + (\text{Doctrine Completion \%} \times 0.40)$$
- Real audit log table displaying timestamped historical attempts and storage source.
- Clear educational notice clarifying that the metric evaluates hygiene comprehension rather than certifying commercial systems.

### F. Adaptive Personalized Recommendations
- Deterministic rule engine that inspects specific quiz mistakes and completed modules to generate prioritized defensive remediation tasks with direct navigation links.

---

## 3. REST API Documentation

| Method | Endpoint | Description | Request Body | Status Codes |
|---|---|---|---|---|
| `GET` | `/api/health` | Service health, uptime & DB status | None | `200` |
| `GET` | `/api/quiz/questions` | Sanitized assessment questions | None | `200` |
| `POST` | `/api/quiz/submit` | Evaluates answers & records submission | `{ answers: { "1": 2, ... } }` | `200`, `400` |
| `GET` | `/api/quiz/history` | Chronological assessment history | None | `200` |
| `POST` | `/api/tools/analyze-url` | Server-side URL heuristic inspection | `{ url: "http://..." }` | `200`, `400` |
| `GET` | `/api/knowledge` | Master knowledge briefings list | None | `200` |

---

## 4. Local Installation & Setup Guide

### Prerequisites
- [Node.js](https://nodejs.org/) v18.0.0 or higher
- [npm](https://www.npmjs.com/) v9.0.0 or higher
- Git

### Step 1: Clone or Navigate to the Workspace
```bash
cd "E:\Raj Thakare\CyberSafe Web App\CyberSafe-Guardian"
```

### Step 2: Install Dependencies
Install dependencies for both frontend and backend:
```bash
# Frontend dependencies
cd frontend
npm install

# Backend dependencies
cd ../backend
npm install
cd ..
```

### Step 3: Run the Application Locally

Open two terminal windows:

**Terminal 1 — Backend REST Server:**
```bash
cd backend
npm run dev
```
*Backend starts on `http://localhost:5000`.*

**Terminal 2 — Frontend Application:**
```bash
cd frontend
npm run dev
```
*Vite dev server starts on `http://localhost:5173`.*

Open your web browser and navigate to `http://localhost:5173`.

---

## 5. Supabase PostgreSQL Configuration (Optional)

The application works immediately out-of-the-box using built-in memory storage. To enable persistent PostgreSQL database storage:

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase project dashboard.
3. Open `supabase/migrations/001_initial_schema.sql` from this repository, copy its entire contents, paste it into the Supabase SQL editor, and click **Run**.
4. Retrieve your project URL and `anon` public key from **Project Settings > API**.
5. Create a `.env` file in the `backend/` folder:
   ```env
   PORT=5000
   NODE_ENV=development
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_KEY=your-anon-public-key
   ```
6. Restart the backend (`npm run dev`). The `/api/health` endpoint and dashboard telemetry will immediately indicate `SUPABASE (CONNECTED)`.

---

## 6. Git & GitHub Version Control Guide

To push this codebase to a GitHub repository:

```bash
# 1. Initialize git repository
git init

# 2. Stage all project files (sensitive .env files are automatically excluded by .gitignore)
git add .

# 3. Create initial meaningful commit
git commit -m "Initial CyberSafe Guardian implementation"

# 4. Set default branch to main
git branch -M main

# 5. Link your remote GitHub repository
git remote add origin YOUR_GITHUB_REPOSITORY_URL

# 6. Push to GitHub
git push -u origin main
```

---

## 7. Project Directory Structure

```text
CyberSafe-Guardian/
├── frontend/                          # Client Application (React + Vite)
│   ├── src/
│   │   ├── components/                # Reusable UI Components
│   │   │   ├── Navbar.jsx             # SOC Navigation & Telemetry Pill
│   │   │   └── Footer.jsx             # Security Disclaimers & Branding
│   │   ├── pages/                     # Feature Modules
│   │   │   ├── Dashboard.jsx          # Home SOC Workstation & Advisories
│   │   │   ├── LinkScanner.jsx        # Heuristic URL Risk Inspector
│   │   │   ├── PasswordAuditor.jsx    # Client-Side Entropy Calculator
│   │   │   ├── Quiz.jsx               # Cyber Threat Readiness Assessment
│   │   │   ├── KnowledgeHub.jsx       # 8 Defensive Doctrine Briefings
│   │   │   ├── AwarenessScore.jsx     # Aggregated Telemetry Dashboard
│   │   │   └── Recommendations.jsx    # Deterministic Remediation Rules
│   │   ├── services/
│   │   │   └── api.js                 # Frontend API Client with Fallback
│   │   ├── App.jsx                    # Root Layout & Routing Controller
│   │   ├── index.css                  # SOC Dark Palette Design Tokens
│   │   └── main.jsx                   # React Entry Point
│   ├── index.html                     # HTML5 Shell with Fonts & Metadata
│   ├── vite.config.js                 # Vite Bundler with API Proxy
│   ├── package.json                   # Frontend Dependencies & Scripts
│   └── .env.example                   # Client Environment Template
│
├── backend/                           # REST API Server (Node.js + Express)
│   ├── src/
│   │   ├── controllers/               # Route Handlers
│   │   │   ├── quizController.js      # Quiz Business Logic
│   │   │   └── toolController.js      # URL Analysis Handler
│   │   ├── middleware/                # Express Middlewares
│   │   │   ├── validationMiddleware.js# Input Sanitization & Verification
│   │   │   └── errorMiddleware.js     # Centralized 404 & 500 Handlers
│   │   ├── routes/                    # API Route Definitions
│   │   │   ├── healthRoutes.js        # Health & Telemetry Status
│   │   │   ├── quizRoutes.js          # Questions & Submissions
│   │   │   ├── toolRoutes.js          # Tool Endpoints
│   │   │   └── knowledgeRoutes.js     # Knowledge Module Endpoints
│   │   ├── services/                  # Business & Database Logic
│   │   │   ├── quizService.js         # Assessment Evaluation Engine
│   │   │   ├── urlService.js          # Server Heuristic Syntax Parser
│   │   │   └── supabaseClient.js      # Resilient Supabase Connector
│   │   └── server.js                  # Express Server & Middleware Setup
│   ├── package.json                   # Backend Dependencies & Scripts
│   └── .env.example                   # Backend Environment Template
│
├── supabase/                          # Database Configuration
│   └── migrations/
│       └── 001_initial_schema.sql     # PostgreSQL Tables, RLS & Seeds
│
├── .gitignore                         # Excludes node_modules, .env & logs
├── package.json                       # Top-Level Monorepo Helper
└── README.md                          # Technical Documentation & Manual
```

---

## 8. Technical Architecture FAQ & Design Principles

Key technical decisions and security rationale:

1. **Why client-side password auditing?**
   - Transmitting raw passwords over the network—even over HTTPS—violates zero-trust principles and introduces unnecessary breach liability. Performing entropy and pattern checks directly in browser memory guarantees zero credential exposure.
2. **Why heuristic link inspection rather than live automated downloading?**
   - Automated sandbox crawling requires specialized isolated hypervisors to prevent drive-by infections. Syntactic heuristic pattern recognition allows users to safely evaluate social engineering deception flags (raw IP, high-risk TLDs, keyword stacking, userinfo `@` trickery) safely on any workstation.
3. **How does the application maintain resilience if Supabase is offline?**
   - The backend includes a dual-mode persistence architecture: it attempts database operations if Supabase is reachable, but automatically degrades to an in-memory audit store if credentials are not configured, preventing runtime server crashes.
4. **How are answer keys secured?**
   - Questions retrieved through `/api/quiz/questions` are sanitized to omit `correctOptionIndex` and explanations. Answer validation occurs on the server upon submission to prevent client-side answer inspection in browser Developer Tools.

---

## 9. Secure Admin Portal & Analytics Implementation

The application includes an authenticated **Admin Portal** (`/admin` / `#/admin`):

### Security & Authentication
- **Initial Administrator Credential**: Password `CyberGuard` (username `admin`).
- **Server-Side Verification**: Authenticated via bcrypt comparison on the backend against `ADMIN_PASSWORD_HASH`.
- **IP-Based Rate Limiting**: Max 5 failed attempts per IP with an automated 15-minute lockout window.
- **Session Security**: Signed JSON Web Tokens (JWT) with 2-hour expiration, transported via HTTP-only session cookies with Bearer header fallback.
- **Zero Raw Password Storage**: Passwords are never stored in plaintext, localStorage, or sent to telemetry stores.

### 6 Verified Performance Indicators (KPIs)
1. **Total Link Checks**: Aggregate count of all suspicious URL analyses.
2. **Suspicious Links Flagged**: Count of moderate and high-risk URL detections.
3. **Total Password Strength Checks**: Aggregate count of all client-side password entropy audits.
4. **Weak Password Results**: Detection count of passwords below 45 bits entropy or dictionary matches.
5. **Total Cybersecurity Quiz Attempts**: Submissions across all threat readiness topics.
6. **Average Security Awareness Score**: Verified composite readiness metric calculated from quiz performance (60%) and doctrine completion (40%).

### Interactive Recharts & Audit Table
- Real-time responsive charts with dynamic theme color switching for Dark and Light mode.
- Audit table featuring real-time keyword search, module category pills, status filters, sorting (newest/oldest), pagination, and log purge capability.

---

## 10. Dark Mode, Light Mode & Print Reports

- **Application-Wide Theme Toggle**: Sun/moon toggle in the header and mobile drawer.
- **Persistence**: Remembers user choice in `localStorage` and honors system `prefers-color-scheme` by default.
- **Dedicated Light Mode**: Clean, high-contrast light theme with white cards, dark typography (`#0F172A`), and crisp borders (`#E2E8F0`).
- **Print & PDF Optimization**: `@media print` rules ensure ink-efficient printing with pure white backgrounds, high-contrast dark text, clean table formatting, and hiding of non-printable navigation/toggle controls.

### Automated Verification Suite
Run the backend verification suite to validate all security checks and endpoints:
```bash
cd backend
node scripts/verifyAdminSystem.js
```
