# AI Habit Tracker

AI Habit Tracker is a full-stack habit tracking app with authenticated habit management, daily completion logs, progress analytics, and AI-powered coaching. The project includes a NestJS + MongoDB API and two Vite frontends: a Vue 3 client used by default in production, plus a React client kept as an alternate implementation.

## Features

- User registration, login, logout, and profile updates with JWT cookie authentication.
- Habit CRUD with archive support and custom ordering.
- Daily habit completion and un-completion tracking.
- Dashboard views for today's habits, streaks, summaries, and motivational prompts.
- Weekly, monthly, category, heatmap, and per-habit statistics.
- AI habit suggestions based on user goals and existing habits.
- AI weekly reports, recovery plans for broken streaks, morning motivation, and chat-style habit analysis.
- Rate limiting and request validation on the backend.
- Docker deployment that serves the API and selected frontend from one container.

## Tech Stack

### Backend

- NestJS
- MongoDB with Mongoose
- Passport JWT authentication
- Cookie-based session token delivery
- Class Validator DTO validation
- Google Gemini integration with development fallbacks

### Frontend

- Vue 3 + TypeScript + Vite
- Pinia and Vue Router
- Tailwind CSS
- Unovis charts
- Alternate React + Vite client with React Router, Recharts, and DnD Kit

## Project Structure

```text
.
├── backend/                         # NestJS API, MongoDB schemas, auth, habit/log/AI modules
├── frontend/
│   ├── ai-habit-tracker/            # React + Vite frontend
│   └── ai-habit-tracker-vue/        # Vue 3 + Vite frontend, default production app
├── deploy/                          # Deployment notes, when present
├── docker-compose.yml               # Production-style app container setup
├── Dockerfile                       # Multi-stage build for backend + both frontends
└── graphify-out/                    # Generated code graph, ignored from git
```

## Prerequisites

- Node.js 22 or newer
- npm
- MongoDB, either local or hosted
- Optional: Google Gemini API key for live AI responses

## Environment Setup

Create local environment files from the examples:

```sh
cp backend/.env.example backend/.env
cp frontend/ai-habit-tracker-vue/.env.example frontend/ai-habit-tracker-vue/.env
cp frontend/ai-habit-tracker/.env.example frontend/ai-habit-tracker/.env
```

Important backend variables:

```env
PORT=8000
MONGO_URI=mongodb://localhost:27017/ai-habit-tracker
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=30d
THROTTLE_TTL_MS=60000
THROTTLE_LIMIT=60
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.6-flash
CLIENT_URL=http://localhost:5173
```

Frontend variables:

```env
VITE_API_URL=http://localhost:8000/api
```

Leave `GEMINI_API_KEY` empty during local development if you want placeholder AI responses.

## Local Development

Install and run the backend:

```sh
cd backend
npm install
npm run dev
```

Install and run the Vue frontend:

```sh
cd frontend/ai-habit-tracker-vue
npm install
npm run dev
```

The Vue app runs on Vite's default development port and calls the API using `VITE_API_URL`.

To run the React frontend instead:

```sh
cd frontend/ai-habit-tracker
npm install
npm run dev
```

## Build

Backend:

```sh
cd backend
npm run build
```

Vue frontend:

```sh
cd frontend/ai-habit-tracker-vue
npm run build
```

React frontend:

```sh
cd frontend/ai-habit-tracker
npm run build
```

## Seed Data

The backend includes a seed script:

```sh
cd backend
npm run seed
```

Make sure `MONGO_URI` is set before running the seed command.

## Docker

Build and run the production-style container:

```sh
docker compose up --build
```

The container exposes the app on:

```text
http://localhost:8000
```

By default, Docker serves the Vue frontend. To serve the React frontend, set:

```env
FRONTEND_APP=react
```

The API is available under `/api`, and the backend serves the selected frontend as static assets in production.

## API Overview

All protected routes require JWT authentication.

- `POST /api/auth/register` - create an account.
- `POST /api/auth/login` - log in.
- `POST /api/auth/logout` - clear the auth cookie.
- `GET /api/auth/me` - get the current profile.
- `PUT /api/auth/profile` - update the current profile.
- `GET /api/habits` - list habits.
- `POST /api/habits` - create a habit.
- `PUT /api/habits/reorder` - reorder habits.
- `PUT /api/habits/:id` - update a habit.
- `DELETE /api/habits/:id` - delete a habit.
- `PUT /api/habits/:id/archive` - archive a habit.
- `POST /api/logs` - mark a habit complete.
- `DELETE /api/logs` - remove a completion.
- `GET /api/logs/today` - get today's completions.
- `GET /api/logs/range` - get completions for a date range.
- `GET /api/logs/heatmap` - get heatmap data.
- `GET /api/logs/stats` - get aggregate stats.
- `GET /api/logs/stats/:habitId` - get per-habit stats.
- `POST /api/ai/weekly-report` - generate a weekly report.
- `POST /api/ai/suggest-habits` - generate habit suggestions.
- `POST /api/ai/recovery-plan` - generate a streak recovery plan.
- `POST /api/ai/chat` - ask habit analysis questions.
- `GET /api/ai/morning` - generate morning motivation.

## Quality Checks

Available checks:

```sh
cd frontend/ai-habit-tracker
npm run lint
```

```sh
cd frontend/ai-habit-tracker-vue
npm run build
```

```sh
cd backend
npm run build
```

The backend has Jest configuration, but no committed test script yet. Add `*.spec.ts` files beside modules and wire a test script before relying on automated backend tests.

## Notes

- `node_modules/`, `dist/`, `.env`, logs, editor files, and generated graph output are ignored.
- Keep secrets in local `.env` files only.
- Use the Vue frontend as the primary app unless you intentionally choose the React client.
- Read `frontend/ai-habit-tracker-vue/CHARTING.md` before changing dashboard charts.
- Read `frontend/ai-habit-tracker-vue/docs/STYLE_GUIDE.md` before changing shared Vue styling.
