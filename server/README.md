# CleanConnect Backend API (`server/`)

REST API backend for **CleanConnect – Smart Waste Management System**, built with **Node.js**, **Express.js**, **MongoDB Atlas (Mongoose)**, **JWT**, **bcrypt**, **Multer**, and **Cloudinary**.

## Prerequisites
- Node.js 20.19+ (tested on Node v22)
- MongoDB Atlas cluster connection string
- Cloudinary account (for uploading before/after complaint photographs)

## Installation & Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and provide your own values (never commit `server/.env`):

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | No | `development` (default) or `production` |
| `PORT` | No | Server port (default `5000`) |
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `JWT_SECRET` | Yes (production) | Strong random secret (32+ chars) for signing HS256 JWTs |
| `JWT_EXPIRES_IN` | No | Token lifetime (default `1d`) |
| `CLIENT_ORIGIN` | No | Comma-separated allowed frontend origins (`http://localhost:3000,http://localhost:5173`) |
| `CLOUDINARY_CLOUD_NAME` | For image uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For image uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For image uploads | Cloudinary API secret |

## Starting the Server

```bash
# Development mode (auto-reload with nodemon)
npm run dev

# Production mode
npm start
```

Verify the server is running:

```bash
curl http://localhost:5000/api/health
```

## Complete API Endpoint Reference

### Health
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service uptime and database status |

### Authentication
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new `citizen` account (blocks privileged roles) |
| `POST` | `/api/auth/login` | Public | Authenticate with mobile + password, returns Bearer JWT |
| `GET` | `/api/auth/me` | Authenticated | Return current logged-in user profile |

### Waste Complaints
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/complaints` | Citizen | Submit complaint + optional `beforeImages`, generates `CC-YYYY-NNNN` |
| `GET` | `/api/complaints` | Authenticated | List complaints scoped to user role with filters & pagination |
| `GET` | `/api/complaints/:id` | Authenticated | View complaint details, history, and authorized completion evidence |
| `GET` | `/api/complaints/track/:trackingId` | Public | Track complaint by `CC-YYYY-NNNN` (no personal contact data exposed) |
| `PATCH` | `/api/complaints/:id/verify` | Authority, Admin | Move to `under_review`, `verify`, or `reject` (requires `rejectionReason`) |
| `PATCH` | `/api/complaints/:id/status` | Authority, Staff, Admin | Update complaint lifecycle status with role/transition checks |
| `POST` | `/api/complaints/:id/images/before` | Citizen owner, Authority, Admin | Upload additional before-cleaning photos (`beforeImages`) |
| `POST` | `/api/complaints/:id/images/after` | Assigned Staff, Authority, Admin | Upload after-cleaning completion photos (`afterImages`) |
| `PATCH` | `/api/complaints/:id/review-completion` | Authority, Admin | Approve completion evidence (`resolved`) or request rework (`in_progress`) |

### Staff Assignments
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/assignments` | Authority, Admin | Assign a verified complaint to an active cleaning staff member |
| `GET` | `/api/assignments/my-tasks` | Staff, Admin | View cleaning tasks assigned to the logged-in staff account |
| `PATCH` | `/api/assignments/:id` | Staff (own), Authority, Admin | Accept task, start cleaning, mark completed, or cancel |

### Notifications
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/notifications` | Authenticated | List logged-in user's notifications with `unreadCount` |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Mark all of the user's notifications as read |
| `PATCH` | `/api/notifications/:id/read` | Authenticated (owner) | Mark a single notification as read |

### Dashboards
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/admin` | Admin | System-wide user & complaint status counts |
| `GET` | `/api/dashboard/authority` | Authority, Admin | Verification, assignment, review, and resolution counts |
| `GET` | `/api/dashboard/staff` | Staff, Admin | Personal assigned, pending, in-progress, and completed task counts |

## End-to-End Complaint Workflow
`Citizen Register/Login → POST /api/complaints (CC-2026-0001) → Authority Verify → POST /api/assignments → Staff GET /api/assignments/my-tasks → Staff PATCH /api/assignments/:id (accepted → in_progress) → Staff POST /api/complaints/:id/images/after → Staff PATCH /api/assignments/:id (completed) → Authority PATCH /api/complaints/:id/review-completion (approve / rework) → Citizen GET /api/notifications & GET /api/complaints/track/CC-2026-0001`

## Postman Collection
Import `server/CleanConnect_Postman_Collection.json` into Postman and fill in the collection variables (`baseUrl`, tokens, IDs) as you run each step.

## Security Notes
- Never commit `server/.env` or real database/Cloudinary/JWT credentials.
- Passwords are stored exclusively as `bcrypt` hashes and `passwordHash` is stripped from all API responses.
- Image uploads validate JPG/PNG MIME type, extension, magic bytes, and 5 MB max size before streaming to separate Cloudinary folders (`before` / `after`).
- Public tracking removes all personal citizen and staff contact data; NGO and staff views mask citizen mobile numbers.
