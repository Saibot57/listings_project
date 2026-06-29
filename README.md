# Landskrona Booli Dashboard

Minimalist Next.js dashboard for tracking commuter-friendly villa listings around Landskrona, Sweden.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Leaflet + React-Leaflet
- Lucide React
- Booli REST API

## Features

- Live server-side Booli fetching with SHA1 auth
- Credentials kept server-side
- Minimalist map with price markers
- Sidebar filters for max price and commute time
- Marker popup with address, price, living area, and listing link
- Lightweight commute estimate to central Landskrona

## 1. Install

```bash
npm install
```

## 2. Configure environment

Copy the example file:

```bash
cp .env.example .env.local
```

Then fill in at least:

```env
BOOLI_CALLER_ID=your_caller_id
BOOLI_PRIVATE_KEY=your_private_key
```

Optional knobs:

- `BOOLI_BBOX` to control the Landskrona outskirts search area
- `BOOLI_MAX_PRICE` to keep the feed affordable by default
- `BOOLI_MIN_LIVING_AREA` to bias toward family villas
- `LANDSKRONA_CENTER_LAT` and `LANDSKRONA_CENTER_LNG` for commute estimates

## 3. Run locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## Notes

- The commute values are currently estimated from coordinates, not real routed travel times.
- The app also exposes `/api/listings` if you want to build client-side refreshing later.
- If Booli responds with a slightly different payload on your account, adjust `src/lib/booli.ts` normalization.

## Important files

- `src/lib/booli.ts` — Booli auth + fetch + normalization
- `src/app/api/listings/route.ts` — server API route
- `src/components/dashboard/property-dashboard.tsx` — filter state + layout
- `src/components/dashboard/property-map.tsx` — Leaflet map
- `src/components/dashboard/property-sidebar.tsx` — list + filters
