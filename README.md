# Furniro — Furniture eCommerce

Full-stack furniture store: React + Vite frontend, Express + MongoDB backend.

## Structure

```
frontend/   React + Vite app (src/, public/, own package.json)
backend/    Express API + MongoDB (controllers/, models/, routes/, seed/)
```

## Getting started

```bash
# backend (port 5000)
cd backend
npm install
npm run seed      # optional: demo data + admin/customer accounts
npm run dev

# frontend (port 5173)
cd frontend
npm install
npm run dev
```

Demo accounts (after seeding): `admin@furniro.com` / `Admin1234`,
`customer@furniro.com` / `Customer123`.

## Scripts

- `npm run dev` — dev server (both folders)
- `npm run build` — production build (frontend)
- `npm run lint` — oxlint (frontend)
