# SchoolMS — School Management + ID Card Builder

A full-stack monorepo:
- **Frontend**: Next.js 14 (App Router, TypeScript, Tailwind CSS)
- **Backend**: Node.js + Express + Prisma + PostgreSQL

---

## Project Structure

```
schoolms/
├── frontend/          # Next.js app
├── backend/           # Express API
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- pnpm (recommended) or npm

### 1. Backend setup

```bash
cd backend
cp .env.example .env        # fill in your DATABASE_URL and other vars
npm install
npx prisma migrate dev      # runs migrations
npm run dev                 # starts on http://localhost:4000
```

### 2. Frontend setup

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                 # starts on http://localhost:3000
```

---

## Environment Variables

### Backend `.env`
```
DATABASE_URL=postgresql://user:password@localhost:5432/schoolms
PORT=4000
JWT_SECRET=your-super-secret
STORAGE_PATH=./uploads
CLIENT_URL=http://localhost:3000
```

### Frontend `.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

---

## Modules

| Module | Status |
|---|---|
| School & Academic Year Management | ✅ Scaffold |
| Classes & Sections | ✅ Scaffold |
| Staff Management + Bulk Import | ✅ Scaffold |
| Student Management + Bulk Import | ✅ Scaffold |
| Photo Upload (ZIP) | ✅ Scaffold |
| ID Card Template Builder | ✅ Scaffold |
| ID Card PDF Generation | ✅ Scaffold |

---

## API Endpoints

See `backend/src/routes/` for full route definitions.

| Method | Path | Description |
|---|---|---|
| GET/POST | `/api/schools` | List / create schools |
| GET/PUT/DELETE | `/api/schools/:id` | Single school |
| GET/POST | `/api/schools/:id/classes` | Classes for a school |
| GET/POST | `/api/students` | List / create students |
| POST | `/api/students/bulk-import` | CSV bulk import |
| POST | `/api/students/photos` | ZIP photo upload |
| GET/POST | `/api/staff` | List / create staff |
| POST | `/api/staff/bulk-import` | CSV bulk import |
| GET/POST | `/api/templates` | List / create templates |
| GET/PUT | `/api/templates/:id` | Template detail |
| POST | `/api/templates/:id/render` | Generate ID card PDF |
