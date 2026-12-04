# CAREERAI — AI-Powered Career Intelligence, Placement Training & Recruitment Simulation Platform

> **"Prepare Smarter. Practice Real Interviews. Build Your Career."**

CAREERAI is a full-stack, India-focused placement preparation and recruitment simulation platform built with React, TypeScript, Tailwind CSS, Node.js, Express, MongoDB, Socket.IO, and Monaco Editor.

---

## Key Modules Implemented

1. **Authentication & RBAC** — JWT access & refresh tokens, `bcryptjs` password hashing, Student / Faculty / Admin roles, audit logging, and rate limiting.
2. **12 Indian IT Career Domains & 71+ Job Roles** — Full role descriptions, required skills, programming languages, roadmaps, salary estimates, and side-by-side comparison.
3. **36+ Indian IT Company Intelligence** — Service-based, consulting, and product-based companies (TCS, Infosys, Wipro, Zoho, Amazon, Microsoft, Google, Flipkart, Razorpay, etc.) with transparent provenance badges (`verified`, `historical`, `estimated`) and official career links.
4. **Assessments & Company-Specific Simulator** — Initial Skill Discovery, Quantitative Aptitude, Logical Reasoning, Verbal Ability, Technical MCQs (output prediction, find-the-error, scenario), timed exams, negative marking, tab-switch tracking, and detailed explanations.
5. **Sandboxed Coding Arena** — Monaco Editor supporting Python, JavaScript, Java, C, and C++. Executes untrusted code via external Piston sandbox (`PISTON_API_URL`)—never inside the main Node.js server.
6. **AI Resume Intelligence & ATS Centre** — PDF/DOCX parsing (`pdf-parse`, `mammoth`), section & skill extraction, explainable ATS scoring, and Job Description keyword matching.
7. **AI Live Video & Voice Interview Studio** — Browser `MediaDevices` webcam/mic integration, Web Speech API STT/TTS with camera-free fallback, adaptive AI interviewer turns, and 7-rubric evaluation.
8. **Group Discussion Arena** — Mode A (1 Student + 4 AI Participants + 1 AI Moderator) and Mode B (Real Human GD rooms via Socket.IO & WebRTC signaling) with 8-rubric evaluation.
9. **Indian Job Market & Salary Intelligence** — City-wise & experience-wise benchmarks, Recharts visualizations, and explainable placement readiness score.
10. **AI Mistake Detection & Learning Centre** — Centralized performance reports with real downloadable PDF (`pdfkit`) and 30/60/90-day personalized roadmaps.
11. **Placement Tracker, Faculty Console & Admin Console** — Job application pipeline, department-wise student analytics, AI provider switching, and security audit logs.

---

## Local Development Setup

### Prerequisites
- Node.js v20+ (verified on v24.19.0)
- MongoDB Server running locally on `mongodb://localhost:27017` (or MongoDB Atlas URI)

### 1. Configure Environment
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
By default, `AI_PROVIDER=demo` runs in deterministic **Demo Mode** without requiring paid API keys. To enable a live LLM, set `AI_PROVIDER=gemini` (or `openai` / `groq`) and provide the corresponding API key.

### 2. Install & Seed Database
```bash
npm install
npm run seed
```

### 3. Run Development Servers
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`

### Demo Accounts (Password: `Password@123`)
- **Student**: `student@careerai.in`
- **Faculty**: `faculty@careerai.in`
- **Admin**: `admin@careerai.in`

### 4. Run Automated Tests & Build
```bash
npm test
npm run build
```
