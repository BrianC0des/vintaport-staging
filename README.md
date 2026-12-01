# VintaPort — Zamboanga Ferry Information Hub

**VintaPort** is a Zamboanga City inter-island ferry information hub built for **Buildathon 2026**. It gives passengers, port staff, and island communities one reliable, timestamped source for ferry schedules, live service disruptions, Coast Guard sea travel advisories, alternative sailings, and verified official ticketing channels across **Basilan (Isabela & Lamitan)**, **Sulu (Jolo)**, **Tawi-Tawi (Bongao)**, and **Zamboanga Sibugay (Olutanga)**.

---

## Problem Statement

Inter-island ferry travel out of the Port of Zamboanga is critical for passengers and basic goods across Zambasulta, yet information is severely fragmented:
- **2026 Aleson Shipping Disruption:** Following the January 2026 *M/V Trisha Kerstin-3* tragedy and fleet suspension (with partial *MV Ciara Joie 5* resumption to Lamitan in August 2026), travelers had to piece together DOTr-designated alternative operators across scattered announcements.
- **Frequent Timetable Shifts & PCG Weather Holds:** Operators (such as Weesam Express) update schedules frequently, while Philippine Coast Guard (PCG) gale holds are issued separately from operator pages.
- **Fixers & Ticketing Confusion:** Passengers face sidewalk fixers, markup fees, and unclear walk-in vs. online booking channels.

VintaPort does **not** resell tickets or compete with booking platforms—it acts as the trusted, Zamboanga-focused status and official-channel directory.

---

## SDG Alignment

- **SDG 11.2 (Anchor):** *Safe, affordable, accessible, and sustainable transport for all* — measurable outcome tracking the share of Zamboanga ferry routes with a published, timestamped status and at least one verified official purchase channel.
- **SDG 9:** *Resilient infrastructure and reliable logistics* — surfacing active alternative RoRo/fast craft links when a primary fleet is suspended.
- **SDG 17:** *Partnerships for the goals* — structured around operator updates, MARINA/DOTr bulletins, PCG sea travel advisories, and community verification.

---

## Architecture

```text
+---------------------------------------------------------------+
|  Frontend (React + Vite + Tailwind + Lucide Icons)            |
|  frontend/  --->  Vercel Static Build (frontend/dist)         |
|  - Schedules & Disruption Alternatives Panel                  |
|  - Official-First Where-to-Book Directory                     |
|  - Advisories Feed & Community/Staff Update Forms             |
|  - EN / Chavacano / Filipino Language Switcher                |
+-------------------------------+-------------------------------+
                                |
          VITE_API_URL unset    |    VITE_API_URL set
        (Vercel zero-config)    |   (Dedicated backend)
                                v
+-------------------------------+-------------------------------+
|  Vercel Serverless Fallback   |  Render Node Web Service      |
|  api/index.js (ESM)           |  backend/ (Express + TS)      |
|  /tmp/vintaport-vercel-store  |  backend/data/store.json      |
+-------------------------------+-------------------------------+
```

---

## Operators & Routes Covered

- **Weesam Express** — Zamboanga ↔ Isabela, Jolo (Fast craft)
- **Montenegro Shipping Lines** — Zamboanga ↔ Isabela, Jolo (RoRo)
- **Aleson Shipping Lines** — Zamboanga ↔ Lamitan (*MV Ciara Joie 5* resumed), Jolo & Bongao (fleet suspension status + alternatives)
- **FastCat** — Zamboanga ↔ Isabela, Lamitan (RoRo)
- **Ever Shipping Lines** — Zamboanga ↔ Bongao, Olutanga (RoRo)
- **Ibnerizam Shipping Lines** — Zamboanga ↔ Jolo (DOTr-designated alternative RoRo)

---

## Local Development

```powershell
# 1. Install dependencies for both backend and frontend
npm run install:all

# 2. Start the Express + TypeScript backend on http://localhost:3001
npm run dev:backend

# 3. In another terminal, start the Vite frontend on http://localhost:5173
npm run dev:frontend
```

Build both workspaces:

```powershell
npm run build
```

---

## Deployment

See [DEPLOY.md](DEPLOY.md) for the 5-minute **Vercel + Render** (including Render CLI) deployment guide and demo walkthrough.

## Project Documents

- [DEPLOY.md](DEPLOY.md) — Vercel, Render Blueprint, and Render CLI fast-publish instructions.
- [STATUS_REPORT.md](STATUS_REPORT.md) — Buildathon 2026 ideation notes, selected direction, MVP scope, and progress log.
- [.env.example](.env.example) — Environment variable reference (`VITE_API_URL`, `PORT`, `CORS_ORIGIN`, `STAFF_PIN`).
