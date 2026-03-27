# Visitation Tracker

A visitor management system with AI-powered face recognition. Tracks visitor check-ins, employee identification, and visit analytics through a web dashboard backed by a REST API and a machine learning service.

## Architecture

```
Web (Angular:8080)  -->  API (Express:3000)  -->  PostgreSQL (:5432)
                                              -->  ML Service (FastAPI:8000)
                                              -->  MinIO Object Storage (:9000)
```

| Service | Tech Stack | Directory |
|---------|-----------|-----------|
| **Web** | Angular 16, ng-zorro-antd, SCSS, ngrx, nginx | `apps/web/` |
| **API** | Express.js (ESM), Sequelize, PostgreSQL, JWT | `apps/api/` |
| **ML** | Python 3.8, FastAPI, face_recognition, OpenCV | `apps/ml/` |

## Features

- Visitor registration with face capture and QR code generation
- Employee face enrollment and recognition
- Real-time face recognition for check-in (visitor vs employee identification)
- Visit status tracking with email notifications
- Dashboard with analytics charts (ApexCharts)
- Role-based access control (admin/user)
- Camera management and face training setup

## Project Structure

```
visitation-tracker/
  docker-compose.yml         # Production-like orchestration
  docker-compose.dev.yml     # Development overrides (hot-reload)
  .env.example               # Environment variable template
  apps/
    web/                     # Angular 16 frontend
      src/app/
        modules/
          dashboard/         # Analytics dashboard
          home/              # Landing page
          management/        # Visitor/Employee/Camera/User management
          report/            # Visit reports
          user/              # Login, password reset
          visitor/           # Visitor registration flow (OTP, uploads, tracking)
        shared/              # Guards, services, components
    api/                     # Express.js REST API
      src/
        config/              # DB, CORS, credentials
        controllers/         # Route handlers
        middlewares/          # JWT verify, role check, email verify
        models/              # Sequelize models (User, Visitor, Employee, etc.)
        routes/              # Express routes
        schemas/             # Joi validation schemas
        utils/               # Email, storage, logging, error handling
    ml/                      # Python ML service
      main.py                # FastAPI endpoints (recognize, add/delete faces)
      model.py               # Pydantic request models
```

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development without Docker)
- Python 3.8+ (for ML service local development)
- PostgreSQL 15+ (for local development without Docker)

## Quick Start

```bash
# 1. Clone and enter
git clone https://github.com/aldovadev/visitation-tracker.git
cd visitation-tracker

# 2. Create environment file
cp .env.example .env
# Edit .env with your database credentials, JWT secret, etc.

# 3. Start all services
docker compose up --build

# Services available at:
# Web:  http://localhost:8080
# API:  http://localhost:3000
# ML:   http://localhost:8000
# DB:   localhost:5432
# MinIO API: http://localhost:9000
# MinIO Console: http://localhost:9001
# MinIO bucket is auto-created and seeded with the company logo on startup
```

## Development

```bash
# Start with hot-reload
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Web (Angular dev server): http://localhost:4200
# API (nodemon): http://localhost:3000
# ML (uvicorn --reload): http://localhost:8000
```

### Running Services Individually

```bash
# Web
cd apps/web && npm install && npm start

# API
cd apps/api && npm install && npm run dev

# ML
cd apps/ml && pip install -r requirements.txt && uvicorn main:app --reload --port 8000
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/login` | User login (JWT) |
| POST | `/auth/register` | User registration |
| GET | `/user` | List users |
| GET | `/visitor` | List visitors |
| POST | `/visitor` | Create visitor |
| GET | `/employee` | List employees |
| POST | `/employee` | Create employee |
| POST | `/recognize/setup` | Train ML model with today's visitors |
| POST | `/recognize` | Recognize face from image |
| GET | `/option` | Get dropdown options |

## ML Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Health check |
| POST | `/recognize` | Identify face (visitor or employee) |
| POST | `/visitor/add` | Add visitor face embedding |
| POST | `/employee/add` | Add employee face embedding |
| DELETE | `/visitor/reset` | Clear visitor face data |
| DELETE | `/employee/reset` | Clear employee face data |
| DELETE | `/visitor/delete` | Delete specific visitor face |
| DELETE | `/employee/delete` | Delete specific employee face |

## Environment Variables

See `.env.example` for the full list. Key variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_NAME` | PostgreSQL database name | `visitation_tracker` |
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASS` | PostgreSQL password | `postgres` |
| `DB_HOST` | PostgreSQL host | `db` |
| `APP_PORT` | API server port | `3000` |
| `ML_URL` | ML service URL | `http://ml:8000` |
| `JWT_SECRET` | JWT signing secret | (required) |

## Database Models

- **User** - Admin/operator accounts with role-based access
- **Visitor** - Visitor records with face image, visit details
- **Employee** - Employee profiles with face enrollment
- **Tracking** - Visit tracking entries
- **VisitStatus** - Visit status lookup (pending, approved, completed, etc.)
- **Role** - User role definitions
- **Service** - Service type configurations
- **OTP** - One-time password records for visitor email verification

## Development Rules

1. All comments must be single-line (`//` or `#`). No multi-line comment blocks.
2. Follow existing module pattern when adding new features.
3. API routes go in `apps/api/src/routes/`, controllers in `apps/api/src/controllers/`.
4. Validate all request input with Joi schemas in `apps/api/src/schemas/`.
5. Angular components follow module-based organization under `apps/web/src/app/modules/`.
6. Use environment files for all configurable values. Never hardcode URLs or credentials.

## Bug Fix Guidelines

1. Reproduce the bug locally using `docker compose up`.
2. Check API logs (`docker compose logs api`) and ML logs (`docker compose logs ml`).
3. For face recognition issues, verify ML service is running and face embeddings exist.
4. For database issues, check Sequelize model definitions match the actual schema.
5. Test the fix end-to-end before committing.

## License

MIT
