# Visitation Tracker - Copilot Instructions

## Project Overview

Monorepo containing three services for a visitor management system with AI face recognition.

## Tech Stack

- **Web**: Angular 16, ng-zorro-antd, SCSS, ngrx/store
- **API**: Express.js (ESM, vanilla JavaScript), Sequelize ORM, PostgreSQL
- **ML**: Python 3.8, FastAPI, face_recognition, OpenCV

## Monorepo Layout

- `apps/web/` -- Angular frontend
- `apps/api/` -- Express.js REST API
- `apps/ml/` -- Python FastAPI ML service
- Root `docker-compose.yml` orchestrates all services

## Code Conventions

- All comments must be single-line (`//` or `#`). No multi-line comment blocks.
- No emojis in code, comments, or documentation.
- API uses ESM (`import`/`export`) -- not CommonJS.
- API models use Sequelize v6 syntax.
- Web follows Angular module-based architecture (`modules/<feature>/`).
- ML uses FastAPI with Pydantic models.

## Working Rules

- Always read this file and `README.md` before making changes.
- Run `docker compose build` to verify changes before committing.
- Never hardcode URLs, credentials, or environment-specific values.
- Validate all external input (Joi for API, Pydantic for ML).
- New API routes: add route file in `src/routes/`, controller in `src/controllers/`, schema in `src/schemas/`.
- New Angular features: create module under `src/app/modules/<feature>/`.

## Inter-Service Communication

- Web calls API via `environment.baseURL` (configured in `src/environments/`).
- API calls ML via `process.env.ML_URL` (defaults to `http://ml:8000` in Docker).
- API connects to PostgreSQL via `process.env.DB_*` environment variables.

## Security

- Never commit `.env` files or credential JSON files.
- JWT tokens are used for API authentication (`verifyToken` middleware).
- Role-based access via `verifyRoles` middleware.
- CORS whitelist in `apps/api/src/config/allowedOrigins.js`.
