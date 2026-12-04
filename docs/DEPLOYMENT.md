# AgriNova hosting

## What is live, and what is not

- The Arena live preview runs the interface and API in this development workspace. Its public URL is temporary and depends on the workspace staying available. It is not permanent production hosting.
- The current GitHub integration returned **403: Resource not accessible by integration** when enabling GitHub Pages. Pushing code does not automatically publish a website.
- `docs/` contains a built GitHub Pages interface. The repository owner must enable Pages in repository settings before the expected Pages address will exist.
- GitHub Pages cannot run Python, store accounts/uploads, or securely run Gemini. A backend service is required.
- No Render service has been created. `render.yaml` and the root Dockerfile are deployment templates, not evidence of a live production deployment.

## Option A — one complete app on a backend host (recommended)

The root `Dockerfile` builds React and serves it through FastAPI. The interface, API and uploaded images share one HTTPS origin. A persistent disk stores SQLite and images.

1. In Render, create a Blueprint from this repository and select branch `arena/ef786b85-agrinova`, or create a Docker web service from that branch.
2. Review the supplied `render.yaml` before confirming. **The `starter` service and persistent disk are paid resources. No purchase has been made or authorized by this coding session.** Choose another provider with equivalent persistent storage if preferred.
3. Store a **new, rotated** Gemini key as the server-side `GEMINI_API_KEY` environment secret. Do not put it in GitHub files, frontend settings, build arguments or a chat message.
4. Set `GEMINI_MODEL` to an image-capable model available to your Google project. The existing upstream default is preserved in the template but has not been independently validated.
5. Deploy. The provider assigns the actual public app address. Use `/api/health` for health checks.
6. Create your account and use Account settings → Test Gemini connection. Also upload a real crop photo to verify image assessment, not just text connectivity.

Server paths in the supplied image:

- `/data/agrinova.db` — SQLite database
- `/data/storage/` — uploaded photos
- `/app/web/` — built frontend

Mount persistent storage at `/data`. Back it up. An ephemeral filesystem will lose user data on redeploy. Review the security/production caveats in the README before collecting real users' data.

## Option B — GitHub Pages interface plus a separate HTTPS API

1. Deploy the API with durable storage.
2. Set `CORS_ORIGINS=https://unikhil-codes.github.io` on the API server. Only explicit origins are allowed.
3. Build the Pages artifact with the real public API origin:

```bash
cd frontend
npm ci
VITE_API_ORIGIN=https://YOUR-ACTUAL-API-HOST npm run build:pages
```

4. Commit and push the generated `docs/` files on the current branch.
5. As repository owner, open GitHub → Settings → Pages → **Deploy from a branch**. Select **`arena/ef786b85-agrinova`**, folder **`/docs`**, and save.
6. Wait for GitHub to report a successful deployment. The expected address is `https://unikhil-codes.github.io/AgriNova/`; it is **not live merely because it is listed here**.

The checked-in Pages artifact initially targets the temporary Arena API. Replace that origin with a durable backend and rebuild before relying on it. The API origin is public configuration, not a private key. No Gemini key is included in the built interface.

## Current Gemini limitation

The supplied key was placed only in the ignored local backend environment. A connection test failed because this workspace could not establish a connection to Google's Gemini API. No successful live Gemini inference is claimed. Treat the key shared in chat as exposed and rotate it before deployment.

## Verification performed

- Production frontend build.
- Isolated API and browser regression suites.
- Built single-origin frontend serving, static assets, API authentication, health endpoint, explicit CORS preflight, rejected unlisted origins, and no public `.env` route.

Docker/Render infrastructure has not been launched here; provider credentials, billing approval and a valid verified Gemini connection are still required for a permanent, fully live deployment.
