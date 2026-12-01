# VintaPort — 5-Minute Buildathon Deployment Guide (Vercel + Render)

VintaPort is designed for **instant 1-click publishing** during a hackathon:
- **Vercel** hosts the React + Vite frontend (`frontend/dist`) **and** includes a zero-dependency Node ESM serverless API fallback (`api/index.js`) so the full-stack app works live on `/api/*` immediately, even before you link Render.
- **Render** hosts the dedicated Express + TypeScript backend (`backend/`) via `render.yaml` for persistent JSON-backed API hosting.

---

## Option A: Instant Live Demo on Vercel (2 minutes)

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Leave the root directory as `.` (repo root). Vercel automatically reads `vercel.json`:
   - **Install Command:** `npm --prefix frontend install`
   - **Build Command:** `npm --prefix frontend run build`
   - **Output Directory:** `frontend/dist`
   - **Rewrites:** `/api/(.*)` -> `/api/index.js` (live serverless fallback) and SPA fallback to `/index.html`.
4. Click **Deploy**.
   - Without setting any environment variables, your app is immediately live with working `/api/health`, `/api/bootstrap`, `/api/trips`, `/api/advisories`, `/api/portals`, `/api/reports`, and `/api/reset` endpoints!

---

## Option B: Dedicated Backend on Render + Wire to Vercel (3 minutes)

### Method 1: Render CLI (Recommended if you have a Render API token)

0. **Install Render CLI** (if not yet installed, run in a standard user PowerShell):
   ```powershell
   winget install --id Render.CLI --exact
   render --version
   ```
1. **Authenticate Render CLI** (choose one):
   - Interactive browser login:
     ```powershell
     render login
     ```
   - Or using your Render API token in PowerShell (never commit tokens to Git):
     ```powershell
     $env:RENDER_API_KEY = "<your-render-api-token>"
     render whoami
     ```
2. **Validate & launch the Blueprint (`render.yaml`)**:
   ```powershell
   render blueprints validate render.yaml
   render blueprints launch
   ```
   Or deploy/manage services directly from the CLI:
   ```powershell
   render services list
   render deploys create <service-id> --wait
   ```
3. Note your Render service URL, e.g. `https://vintaport-zamboanga-api.onrender.com`, and verify:
   ```powershell
   curl https://vintaport-zamboanga-api.onrender.com/api/health
   ```

### Method 2: Render Dashboard (1-Click Blueprint or Manual Web Service)

- **1-Click Blueprint:** In Render Dashboard, click **New + -> Blueprint**, select this repo, and Render will read `render.yaml` (`vintaport-zamboanga-api`, `rootDir: backend`, `plan: free`).
- **Manual Web Service:**
  - **Root Directory:** `backend`
  - **Runtime:** `Node`
  - **Build Command:** `npm install && npm run build`
  - **Start Command:** `npm start`
  - **Health Check Path:** `/api/health`
  - **Environment Variables:**
    - `NODE_ENV` = `production`
    - `CORS_ORIGIN` = `*`
    - `STAFF_PIN` = `ZAMBO2026`

### Wire Render Backend to Vercel Frontend

1. In your Vercel project, go to **Settings -> Environment Variables**.
2. Add:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com` (no trailing slash)
3. Trigger a **Redeploy** in Vercel so Vite bakes `VITE_API_URL` into the frontend bundle.
4. Open your Vercel URL and confirm the header status badge shows **Live Hub API**.

---

## Environment Variables Reference

See [.env.example](.env.example) at the repo root:

| Variable | Where | Default / Example | Purpose |
|---|---|---|---|
| `VITE_API_URL` | Vercel / Frontend | *(empty -> uses `/api`)* | Points frontend to Render backend URL |
| `PORT` | Render / Backend | `3001` | Express server port |
| `CORS_ORIGIN` | Render / Backend | `*` | Allowed frontend origin(s) |
| `STAFF_PIN` | Render / Backend & `/api/index.js` | `ZAMBO2026` | Verifies operator / port staff updates |

---

## 2-Minute Pitch Demo Flow

1. **Schedules & Disruption Handling:** Filter by **Jolo** or **Bongao** to show the **Aleson Shipping** suspension notice and the **Alternative Sailings on This Route** panel (Montenegro, Ibnerizam Shipping Lines, Ever Shipping Lines) plus the **PCG gale hold** on Weesam fast craft.
2. **Anti-Fixer Official Channels:** Open **Where to Book** (or any trip's booking drawer) to show official operator sites and authorized Port of Zamboanga (R.T. Lim Blvd / Cawa-Cawa) & KCC Mall counters prioritized above third-party resellers.
3. **Live Community & Staff Updates:** Go to **Update**, submit a passenger delay report or switch to **Operator / Port Staff Update** using PIN `ZAMBO2026`, then return to **Schedules** to show the updated timestamped status.
4. **Reset for Next Judge:** Click **Reset demo board** in the Update tab (or `POST /api/reset`) to restore clean seed data.
