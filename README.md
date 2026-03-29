# VISITRACK

VISITRACK is a visitation platform that combines visit scheduling, OTP-based visitor verification, QR delivery, and face-recognition workflows across a web app, REST API, and ML service.

## What the app does

VISITRACK supports two main flows.

The public visitor flow:
1. A guest fills out visit details from the public registration page.
2. The API sends an OTP email and the guest confirms the request from the `/visitor/otp` screen.
3. After verification, the guest uploads a selfie so the recognition service can match the visit later.
4. The API stores visitor assets in MinIO, generates a QR-based confirmation email, and saves the visit in PostgreSQL.
5. The guest can later track the visit from the public tracking page by visitor ID.

The operator flow:
1. Company users log in from the web dashboard.
2. They manage visitor queues, employees, users, and camera-based recognition screens.
3. Employee photos can be uploaded and prepared for recognition.
4. The API can reset and train the ML service with current visitor data.
5. Camera and QR flows identify visitors or employees during onsite processing.

## Architecture

```
Angular Web (:8080)
  -> Express API (:3000)
     -> PostgreSQL (:5432)
     -> FastAPI ML service (:8000)
     -> MinIO object storage (:9000/:9001)
```

## Services

| Service | Stack | Responsibility | Directory |
|---|---|---|---|
| Web | Angular 16, ng-zorro-antd, SCSS, ngrx | Public visit flow, operator dashboard, tracking UI | `apps/web` |
| API | Express.js ESM, Sequelize, Joi, JWT, Nodemailer | Business logic, DB access, email flow, MinIO integration, ML orchestration | `apps/api` |
| ML | FastAPI, face_recognition, OpenCV | Face registration, reset, delete, and recognition endpoints | `apps/ml` |

## Repository layout

```
visitation-tracker/
  docker-compose.yml
  docker-compose.dev.yml
  .env.example
  apps/
    web/
      src/app/modules/
        home/
        visitor/
        user/
        dashboard/
        management/
        report/
    api/
      src/
        controllers/
        routes/
        models/
        schemas/
        utils/
    ml/
      main.py
      model.py
```

## Core functional flow

### Visitor request flow

- Public registration starts in the Angular visitor module under `apps/web/src/app/modules/visitor/`.
- The request payload is submitted to the API visitor endpoints under `apps/api/src/routes/visitor.route.js` and its controller.
- OTP verification is handled through the email utility and the `/visitor/otp` UI route.
- After verification, the selfie upload step sends a file to the API upload handler.
- The API stores files in MinIO and records visitor data in PostgreSQL.
- The QR email includes a tracking link and a QR image path served from MinIO.

### Recognition flow

- Employee and visitor image assets are used by the recognition setup endpoints under `apps/api/src/routes/recognize.route.js`.
- The API streams files from MinIO into the ML service as needed.
- The ML service stores and resets face encodings under its own local data folders.
- Recognition can run from face capture or QR scanning in the camera management UI.

### Tracking flow

- Public users can open the tracking page and submit a visitor ID.
- The API returns visitor details, current status, and tracking history.
- The UI renders the current state and the visitation timeline without requiring authentication.

## Local setup

## Prerequisites

- Docker and Docker Compose for full-stack local orchestration
- Node.js 18+ for local frontend and API work outside Docker
- Python 3.8+ for local ML work outside Docker
- PostgreSQL 15+ if running the API locally without Docker

## Environment

Copy `.env.example` to `.env` and fill in values before startup.

Important variables:

| Variable | Purpose | Default |
|---|---|---|
| `DB_NAME` | PostgreSQL database | `visitation_tracker` |
| `DB_USER` | PostgreSQL user | `postgres` |
| `DB_PASS` | PostgreSQL password | `postgres` |
| `DB_HOST` | PostgreSQL host | `db` |
| `APP_PORT` | Express API port | `3000` |
| `ML_URL` | FastAPI service URL | `http://ml:8000` |
| `MINIO_ENDPOINT` | MinIO hostname | `minio` |
| `MINIO_PORT` | MinIO port | `9000` |
| `MINIO_USE_SSL` | MinIO SSL toggle | `false` |
| `MINIO_ACCESS_KEY` | MinIO access key | `minioadmin` |
| `MINIO_SECRET_KEY` | MinIO secret key | `minioadmin` |
| `MINIO_BUCKET` | Asset bucket | `visitation-assets` |
| `MINIO_BASE_PATH` | Asset prefix inside bucket | `visitrack` |
| `WEB_APP_URL` | Public app base URL | `http://localhost:8080` |
| `STORAGE_PUBLIC_BASE_URL` | Public MinIO asset base URL | `http://localhost:9000/visitation-assets` |
| `ADMIN_SEED_EMAIL` | Default seeded admin email | `admin@visitrack.com` |
| `ADMIN_SEED_PASSWORD` | Default seeded admin password | `admin12345` |
| `COMPANY_SEED_EMAIL` | Default seeded company email | `company@visitrack.com` |
| `COMPANY_SEED_PASSWORD` | Default seeded company password | `company12345` |

## Run with Docker Compose

```bash
docker compose up --build
```

Expected local endpoints:

- Web: `http://localhost:8080`
- API: `http://localhost:3000`
- ML: `http://localhost:8000`
- MinIO API: `http://localhost:9000`
- MinIO Console: `http://localhost:9001`

Notes for the full Docker path:

- PostgreSQL stays internal to the Compose network and is not published to the host.
- Use `docker compose exec db psql -U postgres` if you need direct access to the container database.
- MinIO buckets are created lazily by the API when uploads occur.
- The API bootstraps missing tables and seeds default admin, company, service, role, and visit-status data on startup unless the corresponding seed flags are disabled.

## Run services individually

```bash
# Web
cd apps/web
npm install
npm start

# API
cd apps/api
npm install
npm run dev

# ML
cd apps/ml
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Admin seed

The API now includes an idempotent startup bootstrap for the database and core seed data.

- Default admin email: `admin@visitrack.com`
- Default admin password: `admin12345`
- Default company email: `company@visitrack.com`
- Default company password: `company12345`
- Seeded roles: `Admin`, `Company`
- Seeded services: `Platform Administration`, `General Meeting`, `Vendor Coordination`, `Executive Session`
- Disable automatic seeding with `ADMIN_SEED_ENABLED=false` and or `COMPANY_SEED_ENABLED=false`
- Run the seeder manually with `cd apps/api && npm run seed:data`

## Run locally without Docker

Use this path when Docker is unavailable or blocked on the machine.

1. Copy `.env.local.example` to `.env`.
2. Start local PostgreSQL, MinIO, and ML from Compose with `docker compose -f docker-compose.local.yml up -d db minio ml`.
3. Keep the local MinIO defaults from `.env.local.example`, or point those vars at an existing MinIO-compatible server.
4. Install the ML dependencies in Python before starting `uvicorn`.
5. Start the services in this order: ML, API, then web.

Recommended local startup sequence:

```bash
# from repo root
cp .env.local.example .env

# terminal 0
docker compose -f docker-compose.local.yml up -d db minio ml

# terminal 1
cd apps/api
npm install
npm run dev

# terminal 2
cd apps/web
npm install
npm start
```

Known local blockers:

- The local Compose PostgreSQL service is exposed on `localhost:5543`, so `DB_PORT` must stay aligned with `.env.local.example`.
- The local Compose MinIO service is exposed on `localhost:9000` with console `localhost:9001`.
- The local Compose ML service is exposed on `localhost:8000` and avoids needing Python `pip` and `venv` packages inside WSL.
- The app expects MinIO-compatible object storage for uploads and QR image URLs.
- Full-stack `docker compose build` is available from WSL after Docker group access is configured.

## Important endpoints

### API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/auth/login` | Operator login |
| `POST` | `/visitor` | Create visitor record |
| `POST` | `/visitor/upload/:id` | Upload visitor selfie |
| `GET` | `/visitor/track/:id` | Track a visit by visitor ID |
| `POST` | `/employee` | Create employee |
| `POST` | `/employee/upload/:id` | Upload employee image |
| `POST` | `/recognize/setup` | Reset and train visitor recognition data |
| `POST` | `/recognize/face` | Recognize a face from image input |
| `GET` | `/recognize/qr/:id` | Resolve a visitor by QR scan |
| `GET` | `/option` | Fetch option lists for the UI |

### ML

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/` | Service health check |
| `POST` | `/recognize` | Recognize a visitor or employee |
| `POST` | `/visitor/add` | Add visitor face embedding |
| `POST` | `/employee/add` | Add employee face embedding |
| `DELETE` | `/visitor/reset` | Clear visitor training data |
| `DELETE` | `/employee/reset` | Clear employee training data |
| `DELETE` | `/visitor/delete` | Remove one visitor embedding |
| `DELETE` | `/employee/delete` | Remove one employee embedding |

## Data model overview

- `User`: operator and company accounts
- `Visitor`: visitor identity, schedule, and uploaded assets
- `Employee`: employee enrollment records for recognition
- `Tracking`: visitation status history
- `VisitStatus`: status lookup used across the visit timeline
- `Role`: authorization layer for operator access
- `Service`: company service classification
- `OTP`: one-time-password records for visitor email verification

## Development rules

1. Use single-line comments only.
2. Keep API code in the existing controller, route, schema, and utility layout.
3. Keep Angular changes inside the existing feature-module structure.
4. Use environment variables for configurable URLs and credentials.
5. Validate incoming API payloads with Joi.

## Verification guidance

1. Run the frontend build after UI changes.
2. Run the API with the current env file and confirm MinIO, DB, and ML connectivity.
3. Use Docker Compose for end-to-end local verification when Docker is available.
4. For visitor flow fixes, verify OTP routing, selfie upload, and public tracking.
5. For recognition fixes, verify the ML service can be reset, trained, and queried from the API.

## License

MIT
