# Academic ERP Frontend

**Role-based web client for a multi-institute academic ERP — admins, teachers, students, and parents.**

<p align="center">
  <img src="https://img.shields.io/badge/React-18-00ffc6?style=for-the-badge&logo=react&logoColor=00ffc6&labelColor=0d1117" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-6-00ffc6?style=for-the-badge&logo=vite&logoColor=00ffc6&labelColor=0d1117" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-State-00ffc6?style=for-the-badge&logo=redux&logoColor=00ffc6&labelColor=0d1117" alt="Redux Toolkit" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-00ffc6?style=for-the-badge&logo=tailwindcss&logoColor=00ffc6&labelColor=0d1117" alt="Tailwind CSS 3" />
  <img src="https://img.shields.io/badge/React_Router-7-00ffc6?style=for-the-badge&logo=reactrouter&logoColor=00ffc6&labelColor=0d1117" alt="React Router 7" />
</p>

## Overview

This repository is the **frontend only** for an Academic ERP. It is a Vite + React SPA that authenticates against a REST API (`VITE_API_URL`) and routes people into role-specific portals. Institute features can be turned on or off through a module catalog and route guards. A separate backend is required; it is not included here.

## Features

**Authentication**

- Login, forgot-password, and access-denied pages
- Bearer access token in `localStorage`, cookies (`withCredentials`), and refresh handling in the API client
- Subscription-expired institute admins are sent to the subscription page

**Super Admin portal (`/sa`)**

- Dashboard, institutes (list, create, detail), users, subscriptions, plans, invoices
- Reports, analytics, support tickets, activity logs, permissions, settings, and profile

**Institute Admin portal (`/admin`)**

- Shared by institute admin and staff roles: Principal, Exam Controller, Accountant, HR, Librarian, Receptionist, and Staff (module-gated)
- Academic setup, students, teachers, individual courses, degree programs, course library
- Exams, results, attendance, fees & finance, timetable
- Student ID cards, reports, notifications, portal logins, profile settings, subscription, and support tickets

**Teacher portal (`/teacher`)**

- Dashboard, assigned classes, attendance, mark entry, students, timetable, salary slips, leave requests, tickets, and documents

**Student portal (`/student`)**

- Dashboard, profile, my courses, results, attendance, fees, timetable, notifications, tickets, and document downloads

**Parent portal (`/parent`)**

- A parent dashboard route is present (currently a welcome landing page)

**Shared UI**

- Module picker / entitlements, paginated tables, filters, modals, image upload, grade policy panel, document manager, and PDF download helpers
- Charts via Recharts

Modules such as library, hostel, or LMS appear in the entitlement catalog; only the portals and pages listed above are implemented as screens in this frontend.

## Tech stack

| Area | Technology |
|------|------------|
| UI | React 18, Vite 6, Tailwind CSS 3 |
| Routing | React Router 7 |
| State | Redux Toolkit |
| HTTP | Axios |
| Charts | Recharts |

## Project structure

```
├── index.html
├── vite.config.js           # Dev server on 5173, proxies /api → localhost:5000
├── .env.example
├── src/
│   ├── main.jsx
│   ├── router/AppRouter.jsx # Role and module-gated routes
│   ├── portals/             # SuperAdmin, InstituteAdmin, Teacher, Student, Parent
│   ├── components/          # Layout, guards, common UI, documents
│   ├── features/auth/       # Auth slice
│   ├── services/api.js      # Axios client
│   └── utils/               # Module catalog, grading, PDF helpers
└── vercel.json              # SPA fallback rewrites
```

## Getting started

This app expects a backend API. In local dev, Vite proxies `/api` to `http://localhost:5000`.

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

```bash
npm run build
npm run preview
```

## Environment variables

Copy `.env.example` to `.env` (or set the same name in the host dashboard). Names only.

| Name | Used for |
|------|----------|
| `VITE_API_URL` | API base path (example in `.env.example` points at a local `/api/v1` origin). If unset, the client falls back to `/api/v1`. |

## Author

**Moaz Munawar**

- Portfolio: [moazmalik.com](https://moazmalik.com)
- GitHub: [@Moaz007Malik](https://github.com/Moaz007Malik)
- LinkedIn: [linkedin.com/in/moaz-munawar](https://www.linkedin.com/in/moaz-munawar/)
