# LunchBox — School Cafeteria Payment System

## Overview

A full-scale school cafeteria payment system with three apps:
- **Parent mobile app** (Expo) — link NFC student ID cards, top up credit, monitor spending
- **Vendor web dashboard** — manage menus, view daily sales
- **Admin web panel** — generate/register NFC student IDs, manage vendor readers

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Validation**: Zod (`zod/v4`)
- **API codegen**: Orval (from OpenAPI spec → `lib/api-spec/openapi.yaml`)
- **Generated client**: `@workspace/api-client-react` (TanStack Query hooks)
- **Generated validators**: `@workspace/api-zod` (Zod schemas)
- **Build**: esbuild (ESM bundle)
- **Mobile**: Expo (React Native) with expo-router
- **Storage**: In-memory (API server) + AsyncStorage (Expo) + localStorage (web apps)

## Artifacts

- **`artifacts/school-pay`** — Parent mobile app (Expo)
- **`artifacts/vendor-app`** — Vendor dashboard (React + Vite) at `/vendor-app/`
- **`artifacts/admin-panel`** — Admin panel (React + Vite) at `/admin-panel/`
- **`artifacts/api-server`** — Express API server at `/api/`
- **`artifacts/mockup-sandbox`** — Design prototyping sandbox (internal)

## API Endpoints

All routes prefixed with `/api`:

| Method | Path | Description |
|--------|------|-------------|
| GET | `/healthz` | Health check |
| GET | `/vendors` | List all vendor readers + menu items |
| GET | `/students` | List all registered student NFC cards |
| POST | `/students` | Register a new student NFC card |
| GET | `/students/nfc/:token` | Look up student by NFC token |
| POST | `/nfc/tap` | Simulate/record a card tap at a vendor reader |

## NFC Flow

1. **Admin registers a card**: Admin Panel → "Generate & Register ID Card" → POST `/api/students` → card stored in-memory with unique NFC token
2. **Parent scans card**: Parent Expo app → NFC scan modal → GET `/api/students` → picks a registered student → links to parent account
3. **Student taps at reader**: Admin Panel NFC test → POST `/api/nfc/tap` → validates token + vendor → returns student info + available menu items

## Parent App Features (`artifacts/school-pay`)

- **Login**: Demo credentials: sarah@example.com / password123
- **Home**: Linked cards, total balance, today's spending, recent activity
- **NFC Card Linking**: Scans NFC → resolves via API → links card
- **Top-Up**: Instant balance top-up
- **Transaction History**: Per-card and all-card views
- **Card Detail**: Spending chart, vendor blocking, card freeze
- **Alerts**: Real-time notifications with unread badge
- **API base URL**: Set via `EXPO_PUBLIC_API_URL` in `artifacts/school-pay/.env`

## Vendor Dashboard (`artifacts/vendor-app`)

- Vendor selection login
- Overview: Revenue, top sellers, 7-day chart
- Menu management: toggle availability, add/edit/delete items
- Sales tab with per-day item breakdown
- Data stored in localStorage under `@lunchbox:vendor_sales`

## Admin Panel (`artifacts/admin-panel`)

- **Student IDs tab**: Generate + register NFC-enabled ID cards via API
- **Vendor NFC Readers tab**: View all readers from API, NFC tap test form

## Context & State (Expo app)

- `AuthContext`: User session, linked cards, card management
- `TransactionContext`: Transactions, notifications, spending summaries
- `VendorContext`: Vendor list, per-card vendor blocking

## Key Commands

```bash
# Regenerate API client and Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Run individual apps
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/school-pay run dev
pnpm --filter @workspace/vendor-app run dev
pnpm --filter @workspace/admin-panel run dev

# Typecheck all
pnpm run typecheck
```

## Design Tokens

- Primary: `#0369a1` (deep sky blue) / HSL: 201 96% 32%
- Accent: `#0ea5e9` (light blue)
- Background: `#f8fafc`
- Border radius: 12px (mobile) / 0.75rem (web)
- Font: Inter (400/500/600/700)

## Auth

- Parent app demo login: sarah@example.com / password123
- Vendor app demo login: select any vendor from the list
- Admin panel: no auth (open access)
