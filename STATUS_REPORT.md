# Buildathon 2026 — Status Report & Ideation Notes

**Last Updated:** 2026-12-01  
**Current Phase:** MVP Complete & Ready for Deployment  
**Overall Status:** 🟢 Implemented — Full-stack VintaPort Zamboanga Ferry Hub ready for Vercel & Render

---

## 1. Current Status Summary

- [x] Project workspace created (`Buildathon 2026`)
- [x] Local Git repository initialized
- [x] Status report & ideation template prepared
- [x] Remote GitHub repository linked and pushed (`https://github.com/contactspeared-cmd/buildathon-2026`)
- [x] Problem statement & target user defined (Zamboanga City inter-island ferry passengers & port/operator staff)
- [x] Core solution & MVP scope selected (**VintaPort — Zamboanga Ferry Information Hub**)
- [x] Tech stack & architecture finalized (React + Vite + Tailwind + Lucide frontend, Express + TypeScript backend, Vercel serverless fallback)

---

## 2. Ideation Notes

### Problem Spaces / Themes
- **Theme 1: Inter-Island Ferry Disruption & Fragmented Schedules (Zamboanga City)**
  - **Who experiences this?** Daily commuters, students, families, and small cargo shippers traveling between Zamboanga City and Basilan (Isabela, Lamitan), Sulu (Jolo), Tawi-Tawi (Bongao), and Zamboanga Sibugay (Olutanga).
  - **Why does it matter?** The 2026 Aleson Shipping fleet suspension, frequent Weesam Express timetable updates, and separate Philippine Coast Guard (PCG) weather/gale holds left travelers piecing together scattered Facebook posts and facing sidewalk ticket fixers.
  - **Existing alternatives / gaps:** Third-party aggregators (12Go, PHBus, BusTickets.ph, Pamasahe) often carry stale schedules, omit PCG sea travel advisories, fail to highlight alternative operators during suspensions, and do not prioritize official port counters.

### Idea Candidates

| # | Idea Name | One-Line Pitch | Target Users | Feasibility (1–5) | Impact (1–5) | Notes |
|---|-----------|----------------|--------------|-------------------|--------------|-------|
| 1 | **VintaPort (Zamboanga Ferry Hub)** | All-in-one timestamped ferry status, disruption alternatives, PCG advisories, and official-first booking directory | Zamboanga–Basilan/Sulu/Tawi-Tawi ferry passengers & port staff | 5 | 5 | **Selected.** Zero payment liability; directly addresses 2026 Aleson disruption & SDG 11.2 |
| 2 | City Traffic & Trike Fare Tracker | Crowdsourced Zamboanga city traffic & tricycle fare reporter | Urban commuters | 3 | 4 | Out of scope for 3-hour MVP |

### Key Questions & Assumptions Validated
- [x] *Scope boundary:* Ferries only (no buses/jeepneys/tricycles; no direct ticket resale or payment processing).
- [x] *Data freshness & trust:* Every trip and advisory carries a source label and `verifiedAt` PHT timestamp, plus staff PIN (`ZAMBO2026`) and community confirmation (`>= 3` confirmations auto-verify).
- [x] *Safety sensitivity:* No custom vessel safety scores—links directly to official PCG and DOTr/MARINA advisories.

---

## 3. Selected Direction

- **Chosen Idea:** **VintaPort — Zamboanga City Ferry Information Hub**
- **Problem Statement:** Ferry passengers in Zamboanga City lack a single, verified source of truth for live sailing statuses, PCG weather holds, alternative operators during fleet suspensions, and official anti-fixer ticket channels.
- **MVP Scope (Must-Haves):**
  - **Route Finder & Schedules Board:** Filterable by destination (Isabela, Lamitan, Jolo, Bongao, Olutanga), operator, vessel type (RoRo / Fast craft), and search.
  - **Disruption Alternatives Panel:** Automatically surfaces active alternative operators when a route or trip is suspended or on PCG gale hold.
  - **Advisories Feed:** Categorized Coast Guard, DOTr / MARINA, Operator Notice, and Port Operations bulletins.
  - **Official-First Where-to-Book Directory:** Prioritizes official operator websites and authorized Port of Zamboanga (R.T. Lim Blvd / Cawa-Cawa) & KCC Mall walk-in counters ahead of third-party resellers.
  - **Operator / Port Staff Update & Community Reports:** Live mutations via REST API with staff PIN (`ZAMBO2026`), passenger sighting reports, confirmation voting, and demo board reset.
  - **Local Fit & SDG 11.2 Metric:** English / Chavacano / Filipino UI switcher and live verified-route coverage metric.
- **Out of Scope (Nice-to-Haves / Future):**
  - Payment gateway & ticket checkout
  - Live AIS vessel GPS tracking
  - Custom vessel safety ratings
  - Cargo manifest booking & land transport
- **Implemented Tech Stack:**
  - **Frontend:** React, TypeScript, Vite, Tailwind CSS, `lucide-react` icons (`frontend/`)
  - **Backend / API:** Node.js, Express, TypeScript, JSON file-backed store (`backend/`, Render-ready via `render.yaml`)
  - **Serverless Fallback & Hosting:** Zero-dependency ESM Vercel Serverless handler (`api/index.js`) + `vercel.json`

---

## 4. Progress Log & Next Steps

### Log
- **2026-12-01:** Initialized repository and created `STATUS_REPORT.md` for ideation tracking.
- **2026-12-01:** Built Express + TypeScript backend (`backend/`), React + Vite + Lucide frontend (`frontend/`), Vercel serverless fallback (`api/index.js`), deployment configs (`vercel.json`, `render.yaml`), and documentation (`README.md`, `DEPLOY.md`, `STATUS_REPORT.md`).

### Immediate Next Steps
1. Run end-to-end build and live API/UI verification.
2. Deploy frontend + serverless API to Vercel (`vercel.json`).
3. Deploy dedicated backend to Render (`render.yaml` / Render CLI) and set `VITE_API_URL` in Vercel.
