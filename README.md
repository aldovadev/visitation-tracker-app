<div align="center">

<img src="apps/web/public/favicon.svg" alt="VISITRACK" width="80" height="80" />

# VISITRACK

Visitor management platform with OTP verification, QR delivery, and face recognition.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Angular](https://img.shields.io/badge/Angular-21-dd0031.svg)](https://angular.dev)
[![Express](https://img.shields.io/badge/Express-4.18-000000.svg)](https://expressjs.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.87-009688.svg)](https://fastapi.tiangolo.com)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ed.svg)](https://docs.docker.com/compose)

</div>

---

## Table of Contents

- [About](#about)
- [Built With](#built-with)
- [Features](#features)
- [Architecture](#architecture)
- [Repository Layout](#repository-layout)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment](#environment)
  - [Run with Docker Compose](#run-with-docker-compose)
  - [Run Services Individually](#run-services-individually)
  - [Run Locally without Docker](#run-locally-without-docker)
- [Admin Seed](#admin-seed)
- [API Reference](#api-reference)
  - [REST API](#rest-api)
  - [ML Service](#ml-service)
- [Data Model](#data-model)
- [Development Rules](#development-rules)
- [Verification Guidance](#verification-guidance)
- [License](#license)

---

## About

VISITRACK combines visit scheduling, OTP-based visitor verification, QR delivery, and face-recognition workflows across a web app, REST API, and ML service.

**Public visitor flow:**
1. Guest fills out visit details from the public registration page.
2. API sends an OTP email; guest confirms from the `/visitor/otp` screen.
3. Guest uploads a selfie for face recognition matching.
4. API stores assets in MinIO, generates a QR confirmation email, and saves the visit in PostgreSQL.
5. Guest tracks the visit from the public tracking page by visitor ID.

**Operator flow:**
1. Company users log in to the web dashboard.
2. Manage visitor queues, employees, users, and camera-based recognition screens.
3. Upload employee photos for recognition training.
4. API resets and trains the ML service with current visitor data.
5. Camera and QR flows identify visitors or employees during onsite processing.

---

## Built With

| Service | Stack | Directory |
|---------|-------|-----------|
| **Web** | Angular 21, Spartan UI, Tailwind CSS 4, Signals | `apps/web` |
| **API** | Express 4.18, Sequelize 6, Joi, JWT, Nodemailer, MinIO SDK | `apps/api` |
| **ML** | FastAPI 0.87, face_recognition 1.3, OpenCV | `apps/ml` |
| **DB** | PostgreSQL 15 (Alpine) | Docker Compose |
| **Storage** | MinIO (S3-compatible object storage) | Docker Compose |

---

## Features

- OTP-verified visitor registration with email confirmation
- QR code generation and delivery for visit tracking
- Face recognition for visitor and employee identification
- Real-time visitor queue management dashboard
- Camera-based recognition and QR scanning workflows
- Multi-company support with role-based access control
- Employee photo enrollment and ML training pipeline
- Public visit tracking without authentication
- MinIO-backed asset storage for photos, selfies, and QR images
- Idempotent database bootstrap with configurable seed data

---

## Architecture

```
Angular Web (:8080)
  -> Express API (:3000)
     -> PostgreSQL (:5432)
     -> FastAPI ML service (:8000)
     -> MinIO object storage (:9000/:9001)
```

### Core Flows

**Visitor Request** — Registration starts in `apps/web/src/app/modules/visitor/`. Request payload goes to `apps/api/src/routes/visitor.route.js`. OTP verification via email utility and `/visitor/otp` UI route. After verification, selfie upload is stored in MinIO and recorded in PostgreSQL. QR email includes tracking link and QR image path from MinIO.

**Recognition** — Employee and visitor assets feed `apps/api/src/routes/recognize.route.js`. API streams files from MinIO into the ML service. ML stores and resets face encodings locally. Recognition runs from face capture or QR scanning in the camera management UI.

**Tracking** — Public users submit a visitor ID on the tracking page. API returns visitor details, status, and history. UI renders the timeline without authentication.

---

## Repository Layout

```
visitation-tracker/
  docker-compose.yml
  docker-compose.dev.yml
  .env.example
  apps/
    web/                        # Angular 21 frontend
      src/app/
        layouts/                # Operator + public layouts
        pages/                  # Feature pages (dashboard, visitor, management, etc.)
        components/ui/          # Spartan UI components
        services/               # Auth, API, and utility services
    api/                        # Express.js REST API
      src/
        controllers/
        routes/
        models/
        schemas/
        utils/
    ml/                         # FastAPI face recognition service
      main.py
      model.py
```

---

## Getting Started

### Prerequisites

- **Docker + Docker Compose** for full-stack local orchestration
- **Node.js 18+** for local frontend and API work outside Docker
- **Python 3.8+** for local ML work outside Docker
- **PostgreSQL 15+** if running the API locally without Docker

### Environment

Copy `.env.example` to `.env` and fill in values before startup.

<details>
<summary>Environment variables reference</summary>

| Variable | Purpose | Default |
|----------|---------|---------|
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
| `ADMIN_SEED_EMAIL` | Seeded admin email | `admin@visitrack.com` |
| `ADMIN_SEED_PASSWORD` | Seeded admin password | `admin12345` |
| `COMPANY_SEED_EMAIL` | Seeded company email | `company@visitrack.com` |
| `COMPANY_SEED_PASSWORD` | Seeded company password | `company12345` |

</details>

### Run with Docker Compose

```bash
docker compose up --build
```

Local endpoints after startup:

| Service | URL |
|---------|-----|
| Web | `http://localhost:8080` |
| API | `http://localhost:3000` |
| ML | `http://localhost:8000` |
| MinIO API | `http://localhost:9000` |
| MinIO Console | `http://localhost:9001` |

> PostgreSQL stays internal to the Compose network.
> Use `docker compose exec db psql -U postgres` for direct DB access.
> MinIO buckets are created lazily by the API on first upload.
> The API bootstraps tables and seeds default data on startup.

### Run Services Individually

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

### Run Locally without Docker

Use this path when Docker is unavailable or blocked on the machine.

```bash
# from repo root
cp .env.local.example .env

# start infrastructure (PostgreSQL, MinIO, ML)
docker compose -f docker-compose.local.yml up -d db minio ml

# start API
cd apps/api && npm install && npm run dev

# start Web (separate terminal)
cd apps/web && npm install && npm start
```

<details>
<summary>Local environment notes</summary>

- Local Compose PostgreSQL is exposed on `localhost:5543` — keep `DB_PORT` aligned with `.env.local.example`.
- Local Compose MinIO is exposed on `localhost:9000` with console on `localhost:9001`.
- Local Compose ML is exposed on `localhost:8000`, avoiding Python venv setup in WSL.
- The app expects MinIO-compatible object storage for uploads and QR image URLs.
- Full-stack `docker compose build` is available from WSL after Docker group access is configured.

</details>

---

## Admin Seed

The API includes an idempotent startup bootstrap for the database and core seed data.

| Setting | Value |
|---------|-------|
| Admin email | `admin@visitrack.com` |
| Admin password | `admin12345` |
| Company email | `company@visitrack.com` |
| Company password | `company12345` |
| Seeded roles | `Admin`, `Company` |
| Seeded services | `Platform Administration`, `General Meeting`, `Vendor Coordination`, `Executive Session` |

Disable with `ADMIN_SEED_ENABLED=false` or `COMPANY_SEED_ENABLED=false`.
Run manually with `cd apps/api && npm run seed:data`.

---

## API Reference

### REST API

| Method | Path | Purpose |
|--------|------|---------|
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

### ML Service

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/` | Service health check |
| `POST` | `/recognize` | Recognize a visitor or employee |
| `POST` | `/visitor/add` | Add visitor face embedding |
| `POST` | `/employee/add` | Add employee face embedding |
| `DELETE` | `/visitor/reset` | Clear visitor training data |
| `DELETE` | `/employee/reset` | Clear employee training data |
| `DELETE` | `/visitor/delete` | Remove one visitor embedding |
| `DELETE` | `/employee/delete` | Remove one employee embedding |

---

## Data Model

| Entity | Description |
|--------|-------------|
| `User` | Operator and company accounts |
| `Visitor` | Visitor identity, schedule, and uploaded assets |
| `Employee` | Employee enrollment records for recognition |
| `Tracking` | Visitation status history |
| `VisitStatus` | Status lookup used across the visit timeline |
| `Role` | Authorization layer for operator access |
| `Service` | Company service classification |
| `OTP` | One-time-password records for visitor email verification |

---

## Development Rules

1. Use single-line comments only.
2. Keep API code in the existing controller, route, schema, and utility layout.
3. Keep Angular changes inside the existing feature-module structure.
4. Use environment variables for configurable URLs and credentials.
5. Validate incoming API payloads with Joi.

---

## Verification Guidance

1. Run the frontend build after UI changes.
2. Run the API with the current env file and confirm MinIO, DB, and ML connectivity.
3. Use Docker Compose for end-to-end local verification when Docker is available.
4. For visitor flow fixes, verify OTP routing, selfie upload, and public tracking.
5. For recognition fixes, verify the ML service can be reset, trained, and queried from the API.

---

## License

[MIT](LICENSE) - Aldova Guswantri
