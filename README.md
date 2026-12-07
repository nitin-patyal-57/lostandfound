# CampusFind

A campus Lost & Found management system (MERN) with AI-assisted matching, claim workflow, and notifications.

Built for: BCA Project Synopsis — IKG PTU

## Stack

| Layer    | Tech                          |
|----------|-------------------------------|
| Frontend | React 19 + Vite + React Router|
| Backend  | Node.js + Express             |
| Database | MongoDB + Mongoose            |
| Auth     | JWT + bcrypt                  |
| Matching | Rule-based weighted scoring   |

## Features

- Register / login (students + admin)
- Report lost or found items (category, brand, colour, location, date, image)
- Search & filters
- AI-assisted matching (90% threshold → notification + Potential Match status)
- Claim request → approve/reject → Claimed → Returned
- Notifications, dashboard stats, admin panel

## Local development

```bash
# 1. MongoDB must be running locally
# 2. API
cd server
cp .env.example .env   # edit if needed
npm install
node seed.js           # optional: create admin@campusfind.edu / admin123
npm run dev            # http://localhost:4000

# 3. Frontend (new terminal)
cd client
npm install
npm run dev            # http://localhost:5173  (proxies /api → :4000)
```

Open **http://localhost:5173** (or **http://\<your-LAN-IP\>:5173** from another PC on the same network).

### Demo logins

| Role  | Email                 | Password |
|-------|-----------------------|----------|
| Admin | admin@campusfind.edu  | admin123 |
| Student | harshit@college.edu | pass123  |
| Student | priya@college.edu   | pass123  |

## Deploy

### Frontend — Vercel

1. Import this GitHub repo: https://github.com/nitin-patyal-57/lostandfound
2. Settings (handled by `vercel.json`):
   - Build: `npm run build`
   - Output: `client/dist`
3. Env var:
   - `VITE_API_URL` = your Render API base URL (no trailing slash)

### Backend — Render

1. Use `render.yaml` (Blueprint) or create a Web Service manually:
   - **Root Directory:** `server`
   - **Build:** `npm install`
   - **Start:** `npm start`
2. Environment:
   - `MONGO_URI` — MongoDB Atlas connection string
   - `JWT_SECRET` — long random string
3. Health check: `GET /api/health`

### Database — MongoDB Atlas

1. Create a free M0 cluster at cloud.mongodb.com
2. Database Access → create user
3. Network Access → allow `0.0.0.0/0` (or Render IPs)
4. Copy the connection string into `MONGO_URI`

## API overview

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login → JWT |
| GET | `/api/auth/me` | ✓ | Current user |
| GET | `/api/items` | ✓ | List/search items |
| GET | `/api/items/stats` | ✓ | Dashboard counts |
| GET | `/api/items/:id` | ✓ | Item + claims + match |
| POST | `/api/items` | ✓ | Report item (+ matching) |
| PATCH | `/api/items/:id` | ✓ | Update (owner/admin) |
| DELETE | `/api/items/:id` | ✓ | Delete (owner/admin) |
| POST | `/api/claims` | ✓ | Submit claim |
| GET | `/api/claims/received` | ✓ | Claims on my items |
| GET | `/api/claims/mine` | ✓ | Claims I made |
| PATCH | `/api/claims/:id` | ✓ | Approve/reject |
| POST | `/api/claims/:id/return` | ✓ | Mark returned |
| GET | `/api/notifications` | ✓ | List + unread count |
| PATCH | `/api/notifications/read-all` | ✓ | Mark all read |
| POST | `/api/upload` | ✓ | Image upload |
| GET | `/api/admin/*` | admin | User/item management |

## Project structure

```
├── client/           # React + Vite frontend
│   ├── public/art/   # SVG illustrations
│   └── src/
│       ├── pages/    # Dashboard, Report, Search, Claims, …
│       └── components/
├── server/           # Express API
│   ├── src/
│   │   ├── models/   # User, Item, Claim, Notification
│   │   ├── routes/
│   │   └── services/matching.js
│   └── seed.js
├── render.yaml       # Render blueprint
└── vercel.json       # Vercel config
```

## Matching algorithm

Weighted compatibility (0–100): category 30 · location 16 · description 16 · date 14 · brand 12 · colour 12.  
Fields empty on both sides are excluded (weights renormalized). Score ≥ `MATCH_THRESHOLD` (default 90) → notify both parties and set status to **Potential Match**.
