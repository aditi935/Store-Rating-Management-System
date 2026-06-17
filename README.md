# Store Rating Platform

Full-stack coding challenge implementation using NestJS, PostgreSQL, and React.

## Features

- Single JWT login system for Admin, Normal User, and Store Owner.
- Normal user signup, login, password update, store search, and 1-5 rating submit/update.
- Admin dashboard with user/store/rating counts.
- Admin can add users, admins, store owners, and stores.
- Admin listings include filtering and sorting by key fields.
- Store owner dashboard shows average rating and users who rated their store.
- Backend validation matches the challenge rules.

## Prerequisites

Install these first:

- Node.js 20 or newer
- npm
- Docker Desktop, or a local PostgreSQL server

## 1. Start PostgreSQL

Using Docker:

```bash
docker compose up -d
```

This starts PostgreSQL on port `5432` with:

- Database: `store_ratings`
- User: `postgres`
- Password: `postgres`

## 2. Configure environment files

Default development `.env` files are already included. If you want to recreate or customize them, copy the examples.

Backend:

```bash
copy backend\.env.example backend\.env
```

Frontend:

```bash
copy frontend\.env.example frontend\.env
```

If your PostgreSQL credentials are different, update `backend/.env`.

## 3. Install dependencies

From the project root:

```bash
npm install
npm run install:all
```

## 4. Seed demo data

```bash
npm run seed --prefix backend
```

Default accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `Admin@123` |
| Store Owner | `owner@example.com` | `Owner@123` |
| Normal User | `user@example.com` | `User@123` |

## 5. Run the app

Start backend and frontend together:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

API runs at:

```text
http://localhost:3001
```

## Useful Commands

Backend only:

```bash
npm run start:dev --prefix backend
```

Frontend only:

```bash
npm run dev --prefix frontend
```

Build backend:

```bash
npm run build --prefix backend
```

Build frontend:

```bash
npm run build --prefix frontend
```

## Validation Rules

- Name: 20-60 characters.
- Address: maximum 400 characters.
- Password: 8-16 characters, at least one uppercase letter and one special character.
- Email: standard email format.

## API Summary

- `POST /auth/register`
- `POST /auth/login`
- `PATCH /users/me/password`
- `GET /dashboard/stats`
- `POST /users`
- `GET /users`
- `GET /users/:id`
- `POST /stores`
- `GET /stores`
- `GET /owner/dashboard`
- `POST /ratings`
- `PATCH /ratings/:id`
