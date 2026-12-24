# CleanConnect — Smart Waste Management System (Frontend)

CleanConnect is a responsive React + Tailwind CSS civic-tech web application designed to help citizens report waste issues with photo evidence, enable municipal authorities to verify and assign cleanup tasks, let cleaning staff upload after-cleaning proof, allow NGOs to coordinate authorized drives without exposing citizen personal data, and give administrators system-wide oversight.

> **Frontend-Only Demo Mode:** This repository currently implements the complete frontend using React state, mock data, and browser `localStorage`. No backend server, MongoDB database, JWT auth, or Cloudinary upload runs yet. Frontend route guards (`ProtectedRoute`) are for UI navigation only and **do not** replace real server-side authorization.

## Tech Stack
- **React 19** + **Vite**
- **Tailwind CSS v4** (centralized civic teal & slate design system in `src/index.css`)
- **React Router DOM**
- **Lucide React** icons

## Getting Started
```bash
npm install
npm run dev
```

To verify build & types:
```bash
npm run build
npm run lint
```

## Demo Login Credentials (All 5 Roles)
All demo accounts use the password **`password123`** (or click any **Sign in** button on `/login`):

| Role | Demo Mobile | Default Route |
| :--- | :--- | :--- |
| Citizen | `9876543210` | `/dashboard` |
| Municipal Authority | `9876543211` | `/authority` |
| Cleaning Staff | `9876543212` | `/staff` |
| NGO Partner | `9876543213` | `/ngo` |
| Admin | `9876543214` | `/admin` |

## Folder Structure
```text
src/
├── assets/images/          # Generated local sample photos (before/after & hero imagery)
├── components/
│   ├── common/             # Button, Card, FormField, EvidenceImage, EmptyState, LoadingState, StatusStepper, ProtectedRoute
│   ├── complaints/         # ComplaintForm, ComplaintSummaryCards, ComplaintTable, ComplaintDetailPanel, CompletionEvidenceSection
│   └── layout/             # Navbar (role-aware + mobile drawer), Footer
├── context/                # AuthContext.jsx (demo auth + role mgmt), ComplaintContext.jsx (shared lifecycle state)
├── data/                   # constants.js, designTokens.js, mockUsers.js, sampleComplaints.js
├── hooks/                  # useAuth.js, useComplaints.js, useMediaQuery.js
├── layouts/                # MainLayout.jsx
├── pages/                  # All 15 public, citizen, and role-based dashboard pages
├── routes/                 # AppRoutes.jsx
├── services/               # apiClient.js (future Express wrapper), complaintService.js (localStorage repo)
├── utils/                  # validation.js, exportUtils.js
├── App.jsx
├── index.css
└── main.tsx
```

## Completed Frontend Modules
1. **Main Website:** Home (`/`), About (`/about`), How It Works (`/how-it-works`), Contact (`/contact`), Demo Login (`/login`), Citizen Registration (`/register`).
2. **Citizen Portal & Complaint Submission (`/report`):** Validated 6-category form, GPS coordinate helper, drag-and-drop JPG/PNG (<= 5 MB) upload with preview, `Empty` / `Loading` / `Populated` states, duplicate-submit guard, Copy ID / JSON, Export CSV, clickable table, 8-state lifecycle stepper, and full audit history.
3. **Citizen Dashboard & Tracking:** Dashboard (`/dashboard`), My Complaints (`/complaints` with 9 status filters + ID search), Complaint Details (`/complaints/:complaintId`), Track ID (`/track`), conditional Before & After Completion Evidence, and Notifications (`/notifications`).
4. **Municipal Authority Dashboard (`/authority`):** 6 KPIs, All Complaints table, Verify, Reject with required reason, Assign to Cleaning Staff, monitor progress, review after-cleaning photo, Approve & Resolve, and toggle NGO visibility authorization.
5. **Cleaning Staff Dashboard (`/staff`):** 4 KPIs, Assigned Tasks table, Accept Task, Start Cleaning, add progress notes, upload after-cleaning photograph (JPG/PNG <= 5 MB), add completion remarks, and submit for authority verification.
6. **NGO Dashboard (`/ngo`):** 4 KPIs, privacy-scoped Authorized Complaints table (**excludes citizen name, ID, and phone**), and Community Cleaning Activities tracker with creation & completion toggle.
7. **Admin Dashboard (`/admin`):** 8 KPIs, User Management (masked mobiles), Complaint Management, Role Management, Basic Analytics bar charts, Activity Monitoring feed, and Reset Demo Data control.

## End-to-End Test Workflow
1. Log in as **Citizen** (`9876543210`) → submit a complaint on `/report` (generates e.g. `CC-2026-0005`).
2. Switch to **Authority** (`9876543211`) → on `/authority`, click **Review** on the new complaint → **Verify Complaint** → assign to **Vikram Shinde** (and optionally check *Authorize for NGO Partner View*).
3. Switch to **Cleaning Staff** (`9876543212`) → on `/staff`, open the task → **Accept Task** → **Start Cleaning** → attach an after-cleaning photo (or *Use sample clean photo*) → add remarks → **Submit Evidence**.
4. Switch back to **Authority** (`9876543211`) → inspect before/after photos → **Approve Completion & Resolve**.
5. Switch to **Citizen** (`9876543210`) → check `/notifications`, `/dashboard`, and `/complaints/:id` to view the resolved status, full audit trail, and side-by-side **Completion Evidence**.

## Planned Future Backend API Endpoints (SRS Section 9)
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Complaints:** `POST /api/complaints`, `GET /api/complaints`, `GET /api/complaints/:id`, `GET /api/complaints/track/:trackingId`, `PATCH /api/complaints/:id/status`, `POST /api/complaints/:id/images`
- **Assignments:** `POST /api/assignments`, `GET /api/assignments/my-tasks`, `PATCH /api/assignments/:id`
- **Notifications:** `GET /api/notifications`, `PATCH /api/notifications/:id/read`
- **Dashboards:** `GET /api/dashboard/admin`, `GET /api/dashboard/authority`, `GET /api/dashboard/staff`
- **Admin / NGO Additions:** `GET /api/users`, `PATCH /api/users/:id/role`, `PATCH /api/complaints/:id/ngo-access`, `GET/POST/PATCH /api/ngo/activities`
