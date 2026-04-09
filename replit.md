# SchoolPay — Cafeteria Payment System

## Overview

A full-scale school cafeteria payment system. The primary product is a **parent-facing mobile app** (Expo) that lets parents link their children's NFC student ID cards, top up credit, monitor spending, block vendors, and freeze cards.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Mobile**: Expo (React Native) with expo-router
- **Storage**: AsyncStorage (client-side persistence)

## Artifacts

- **`artifacts/school-pay`** — Parent mobile app (Expo) — the main product
- **`artifacts/api-server`** — Shared Express API server
- **`artifacts/mockup-sandbox`** — Design prototyping sandbox (internal tool)

## Mobile App Features

### Parent App (`artifacts/school-pay`)

- **Login**: Email or phone number authentication (demo: sarah@example.com / password123)
- **Home Dashboard**: Overview of all linked student cards, total balance, today's spending, quick actions, recent activity
- **NFC Card Linking**: Simulated NFC scan to link a child's student ID card to the parent account
- **Top-Up**: Instant credit top-up without needing the physical card present (cloud-based)
- **Transaction History**: Full history per card or all cards, filtered by purchases/top-ups
- **Card Detail Screen**:
  - Spending chart (last 7 days)
  - Daily/monthly spending stats
  - Transaction history
  - Vendor blocking (per-card, per-vendor toggle)
  - Card controls (block/unblock entire card)
- **Notifications**: Real-time alerts for purchases, top-ups, with unread badge
- **Admin Panel**:
  - Generate student ID cards (name + grade → unique student ID + NFC token)
  - View/manage vendor NFC readers with online/offline status
  - Test NFC reader connections

### Context & State
- `AuthContext`: User session, linked cards, card management
- `TransactionContext`: Transactions, notifications, spending summaries
- `VendorContext`: Vendor list, per-card vendor blocking

## NFC Flow

- **Student Purchase**: Student taps card at vendor's NFC reader → balance deducted → parent notification sent
- **Card Linking**: Parent opens NFC scan modal → holds child's card to phone → card linked to account
- **Top-Up**: Parent selects amount in app → balance updated instantly in cloud (no physical card needed)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/school-pay run dev` — run Expo mobile app

## Design Tokens

- Primary: `#0369a1` (deep sky blue)
- Accent: `#0ea5e9` (light blue)
- Background: `#f8fafc`
- Font: Inter (400/500/600/700)
