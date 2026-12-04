# AgriNova

A visual, photo-first workspace for Indian chilli farmers and direct farm buyers. Built from [Vinay-debug606/Krishitech](https://github.com/Vinay-debug606/Krishitech), with a redesigned React interface—not a replacement for its backend or farming workflow.

## The redesigned experience

- **A minimal entry:** one cinematic farm landscape, one short heading, one main action and a compact glass dock. No metric cards, weather claims, sensor numbers or explanatory walls on the entry page.
- **2.5D depth:** layered scenic imagery, subtle pointer parallax and mist. The landscape is generated decorative artwork, not a map of a user's property.
- **A compact glass menu:** clear destinations, restrained spring-like motion, keyboard focus trapping, Escape dismissal and focus restoration.
- **One step at a time:** a separate three-screen visual guide explains photo upload, practical guidance and direct harvest trading.
- **A light working space:** photo history, visual AI action cards, marketplace and account forms remain separate from the scenic home. Page changes use short fade/blur/slide transitions and respect reduced-motion preferences.
- **3D only when wanted:** an interactive procedural field loads on demand, with rotation, reset and keyboard controls. No GPU-heavy farm renderer loads at entry.
- **English/Kannada:** entry, menu and visual guide, with bundled fonts. Some inherited detailed forms and copy remain English.

## Public link and deployment status

The Arena live preview is temporary. The source is saved on branch `arena/ef786b85-agrinova` of this repository.

**GitHub Pages is not enabled:** GitHub returned a permissions error when this session tried to activate it. The built interface in `docs/` is ready for the owner to enable Pages, but Pages still needs a separate API for accounts, uploads and Gemini. Do not confuse a source-code push with a full app deployment.

A root Dockerfile and `render.yaml` provide a single-service deployment option with persistent data storage. No paid hosting has been provisioned. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for exact owner steps and limitations.

## Preserved Krishitech features

Farmer/vendor accounts; batch field-photo upload (up to 30); separate optional soil photo; optional moisture, temperature, humidity and pH; crop naming and photo intervals; side-by-side history; Gemini assessments and re-assessment; harvest listings in INR/kg; vendor purchase requests; contact sharing; acceptance/cancellation/completion and stock handling; CSV reports; SQLite/MySQL persistence; Docker Compose.

There are **no seeded accounts, crop records, diagnoses, sensor values, weather readings, health scores or market prices**. Without Gemini, photos are saved and clearly marked as unassessed. Photo-based guidance is not a confirmed diagnosis or a laboratory soil test. Consult a local agronomist/KVK before treatment.

## Run locally

Requirements: Python 3.11+ and Node 22.12+.

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

In another terminal:

```bash
cd frontend
npm ci
npm run dev -- --port 3000
```

Open port **3000**. Vite proxies `/api` and `/media` to the backend; the browser uses same-origin relative URLs. Override `API_PROXY_TARGET` when running a separate QA API.

The local database is `backend/sustain_iq.db`; uploaded photos live in `backend/storage/`. These paths, database identifiers and existing browser-session keys retain the upstream names for compatibility. User data, secrets, dependencies and build output are ignored by Git.

### Gemini

Set `GEMINI_API_KEY` and an image-capable `GEMINI_MODEL` available to your own project in `backend/.env`. Restart FastAPI and open **Account settings → Test Gemini connection**. The test checks basic text API access; an actual photo upload is needed to verify image inference. See [GEMINI_SETUP.md](GEMINI_SETUP.md).

The upstream model default is retained, not independently verified. The supplied key was saved only to the ignored local server environment; a connection attempt failed because this workspace could not reach Google. No successful live Gemini inference is claimed. Rotate the chat-exposed key before public use. Browser read-aloud uses installed device voices; Kannada speech is only available when the device provides a Kannada voice.

### MySQL / Docker

```bash
cp .env.example .env
# Set your own database passwords and optional Gemini configuration.
docker compose up --build
```

Or set `DATABASE_URL` in `backend/.env` to your own MySQL connection URL. The supplied Compose services and persistent volumes retain upstream database names. For an existing older schema, back up the database before using `backend/migrate_optional_sensors.py`. Docker/MySQL deployment has not been exercised in this environment.

## Verification

```bash
.venv/bin/python tests/test_api.py
cd frontend && npm run build
```

- **61 isolated API checks passed**: ownership, authentication, optional data, photo/soil uploads, batch and Kannada fallbacks, trading, stock, contacts and reports.
- **32 browser checks passed**: minimal cinematic entry, on-demand WebGL, glass navigation, separate visual guide, language switching, mobile overflow, real signup, multi-photo upload, optional sensors, honest unavailable AI state, listing, CSV download, vendor contact, request acceptance/completion and logout.
- **20 signed-in layout checks passed**: farmer and vendor home screens at 390, 768, 1024, 1335, 1440 and 1920 px, plus full-width guide, working and account screens. These guard against legacy sidebar gutters, not just horizontal overflow. Run `node tests/browser-layout.mjs` against the same isolated QA services.
- **9 deployment checks passed**: same-origin static serving, health, authenticated API routing, explicit CORS and no public environment file.
- Production build passes. Vite reports a size advisory for the lazy-loaded Three.js scene (roughly 136 KB gzipped).

### Browser tests — isolated environment only

Do not run these against a real-user database. Start a separate API:

```bash
cd backend
DATABASE_URL=sqlite:////absolute/path/to/AgriNova/tests/browser-qa.db \
UPLOAD_DIR=/absolute/path/to/AgriNova/tests/browser-photos \
GEMINI_API_KEY='' ../.venv/bin/uvicorn main:app --host 0.0.0.0 --port 8001
```

And a separate frontend:

```bash
cd frontend
API_PROXY_TARGET=http://127.0.0.1:8001 npm run dev -- --port 3001 --bypass-lock
```

Then:

```bash
cd frontend && npx playwright install chromium && cd ..
node tests/browser-smoke.mjs
```

The test also supports `BASE_URL`, `CHROMIUM_PATH` and a JSON array in `CHROMIUM_ARGS` for an already-installed browser. Tests create only isolated QA records; none are added to the main preview database.

## Before production

The inherited application is an MVP. Add HTTPS, rate limiting, email verification/password recovery, privacy and AI-processing consent controls, authenticated media storage, backups, monitoring and production migrations. Review localStorage session-token handling, concurrent trading and agricultural guidance before public deployment. No online payments, logistics, automatic IoT ingestion, outgoing reminders, geospatial farm measurements or weather feed are implemented.

## Source and layout

See [docs/UPSTREAM.md](docs/UPSTREAM.md) for provenance.

- `frontend/src/Cinematic.jsx`: minimal scenic entry, layered landscape and three-step farmer guide.
- `frontend/src/cinematic.css`: scenic, glass-menu, transition, guide and authentication presentation.
- `frontend/src/Dashboard.jsx`: shared navigation, visual insight cards and prior dashboard components.
- `frontend/src/config.js`: base-path aware assets and configurable public API origin.
- `frontend/src/FieldScene.jsx`: procedural Three.js farm; no external models or image service needed.
- `frontend/src/dashboard.css`: AgriNova design system and responsive presentation.
- `frontend/src/main.jsx`: existing API-connected authentication, crop, upload, market, requests and account workflows.
- `backend/`: Krishitech FastAPI/data/assessment/trading implementation, with display branding updated.
- `tests/`: isolated API and browser regression checks.
