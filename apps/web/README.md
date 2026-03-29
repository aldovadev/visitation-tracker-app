# VISITRACK Web

Angular frontend for the VISITRACK visitor management platform.

## Stack

- **Angular 21** — Standalone components, signals, zoneless change detection
- **Spartan UI (Lyra)** — Headless UI primitives with Tailwind styling
- **Tailwind CSS 4** — Utility-first CSS with OKLch colors
- **Vitest** — Unit testing framework
- **Lucide Angular** — Icon library

## Development

```bash
npm install
npm start
```

Dev server runs at `http://localhost:4200`. Proxies API requests to `http://localhost:3000`.

## Build

```bash
npx ng build
```

Output: `dist/web/browser/`

## Test

```bash
npx ng test
```

Runs Vitest in single-run mode.

## Docker

The Dockerfile uses a multi-stage build (Node 22 build + nginx:alpine serve on port 8080):

```bash
docker build -t visitrack-web:latest .
docker run -d -p 8080:8080 visitrack-web:latest
```

## Project Structure

```
src/
  app/
    layouts/            # Operator and public layout shells
    pages/              # Feature pages (dashboard, visitor, management, etc.)
    components/ui/      # Spartan UI component library
    services/           # Auth, API, and utility services
    guards/             # Route guards (auth, role)
  index.html            # Entry point (SVG favicon)
  styles.css            # Global styles, Spartan overrides
public/
  favicon.svg           # V logo favicon
```
