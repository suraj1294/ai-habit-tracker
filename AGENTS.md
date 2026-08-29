# Repository Guidelines

## Project Structure & Module Organization

- `backend/`: NestJS API, MongoDB models, auth, habit/log modules, AI utilities, and seed script.
- `frontend/ai-habit-tracker/`: React + Vite client; source is in `src/`, assets in `src/assets/` and `public/`.
- `frontend/ai-habit-tracker-vue/`: Vue + Vite client; app code lives under `src/`.
- `deploy/`: VPS and Nginx deployment notes.
- `graphify-out/`: generated graph; do not edit manually.

## Build, Test, and Development Commands

Run commands from each package.

- `cd backend && npm run dev`: start Nest in watch mode.
- `cd backend && npm run build`: compile the API.
- `cd backend && npm run seed`: seed MongoDB using `MONGO_URI`.
- `cd frontend/ai-habit-tracker && npm run dev`: start the React Vite app.
- `cd frontend/ai-habit-tracker && npm run build`: build React.
- `cd frontend/ai-habit-tracker && npm run lint`: run ESLint.
- `cd frontend/ai-habit-tracker-vue && npm run dev`: start the Vue Vite app.
- `cd frontend/ai-habit-tracker-vue && npm run build`: type-check/build Vue.
- `docker compose up --build`: build and run the backend container.

## Coding Style & Naming Conventions

Use TypeScript in the backend and Vue app; use JSX in React. Follow existing naming: Nest files use `*.module.ts`, `*.controller.ts`, `*.service.ts`, DTOs in `dto/`, schemas in `schemas/`; React components use `PascalCase.jsx`; Vue components use `PascalCase.vue`. Prefer 2-space indentation and existing quote style. Do not commit `dist/`, `node_modules/`, `.env`, or cache files.

## Testing Guidelines

The backend has Jest configuration but no committed test files or npm test script yet. Add unit tests as `*.spec.ts` beside the module, and add an npm script before relying on CI. For frontends, add component or utility tests near source once a runner is introduced. Always run available lint/build commands before opening a PR.

## Commit & Pull Request Guidelines

This repo has no commit history, so use Conventional Commit-style messages such as `feat: add habit recovery card` or `fix: validate login payload`. PRs should include a summary, tests run, linked issue/task, screenshots for UI changes, and environment or migration notes.

## Security & Configuration Tips

Copy `.env.example` files to `.env` locally and keep secrets out of git. Backend variables include `MONGO_URI`, `JWT_SECRET`, throttling settings, and optional Gemini keys. Frontends use `VITE_API_URL`.

## Agent-Specific Instructions

When answering architecture or codebase questions, use the existing `graphify-out/` graph first when available. After code changes, run `graphify update .` when practical; do not force overwrite generated graph data unless intentionally refreshing it.
