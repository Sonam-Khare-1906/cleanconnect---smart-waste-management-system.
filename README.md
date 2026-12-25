# CleanConnect – Smart Waste Management System

## Overview
CleanConnect is a Smart Waste Management System designed to improve communication between citizens and municipal authorities. Citizens can report waste-related issues, authorities can verify and assign complaints, cleaning staff can submit cleanup evidence, and administrators can monitor the overall system.

## Key Features
- Citizen registration and login.
- Waste complaint reporting with photo evidence.
- Location-based complaint reporting.
- Complaint tracking and status updates.
- Municipal authority dashboard.
- Cleaning staff task management.
- Before-and-after cleanup verification.
- NGO dashboard for authorized community activities.
- Admin dashboard for user and complaint management.

## Technology Stack

**Frontend**
- React 19
- Vite
- TypeScript
- Tailwind CSS
- React Router DOM
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Cloudinary (optional image storage)

## Project Structure

```text
cleanconnect/
├── src/                  # React frontend
├── public/               # Public assets
├── server/               # Express backend
├── package.json
├── README.md
└── .gitignore
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Sonam-Khare-1906/cleanconnect---smart-waste-management-system.git
cd cleanconnect---smart-waste-management-system
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Start frontend

```bash
npm run dev
```

Frontend URL: http://localhost:3000

### 4. Install backend dependencies

Open another Terminal tab:

```bash
cd server
npm install
```

Configure the backend environment variables using `server/.env.example`. Add your own MongoDB connection string and required secrets to `server/.env`. Never commit `.env` or credentials to GitHub.

### 5. Start backend

```bash
npm run dev
```

Backend URL: http://localhost:5000

Health check: http://localhost:5000/api/health

## Demo Login Credentials

All frontend demo accounts use the password `password123`.

| Role | Demo Mobile |
|---|---|
| Citizen | 9876543210 |
| Municipal Authority | 9876543211 |
| Cleaning Staff | 9876543212 |
| NGO Partner | 9876543213 |
| Admin | 9876543214 |

## Project Status

**Under Development**

The frontend currently includes a demo experience using mock data and browser localStorage. The backend API foundation is included. MongoDB configuration and complete frontend-backend integration are pending.

## Security Note

Frontend demo authentication is for demonstration only. Production deployment requires server-side authentication, authorization, input validation, and secure environment configuration.

## Vision

Building cleaner communities through smart technology, transparency, and citizen participation.s