# Fleetaro

**Move people. Move goods. Pay cashless.**

Nigeria ride & logistics PWA built for the Interswitch Hackathon.

- **Fleetaro Ride** – book car, bike, keke, or bus
- **Fleetaro Cargo** – parcels & freight with escrow until delivery code is confirmed
- One driver profile + wallet for both rides and cargo

## Tech Stack

- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Supabase (Auth, Postgres, Realtime, RLS)
- Leaflet + OpenStreetMap (no paid map keys)
- Interswitch sandbox (payments, payouts, BVN/license, airtime) with full mock mode
- Vercel deployment
- Mobile-first PWA (installable)

## Quick Start

1. Create Supabase project, run `supabase/migrations/001_initial.sql`
2. Copy `.env.example` → `.env.local` (set `INTERSWITCH_MOCK=true`)
3. `npm install && npm run dev`
4. Deploy on Vercel and set the same env vars

Built for Interswitch Hackathon · Nigeria
