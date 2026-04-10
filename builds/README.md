# LunchBox — Static Builds

Pre-built static files for all three LunchBox front-end applications.

## Folder Structure

```
builds/
├── vendor-dashboard/   → LunchBox Vendor Dashboard  (Vite/React)
├── admin-panel/        → LunchBox Admin Panel        (Vite/React)
└── parent-app/         → LunchBox Parent App         (Expo Web)
```

## Hosting

Each folder is a self-contained static site. Serve any of them with any static
web server — for example:

```bash
# Quick local preview (requires Node.js)
npx serve builds/vendor-dashboard
npx serve builds/admin-panel
npx serve builds/parent-app
```

Or deploy to any static host (Vercel, Netlify, GitHub Pages, S3, etc.) by
pointing it at the relevant subfolder.

> **Note:** The Vendor Dashboard and Admin Panel call `/api/*` relative to the
> host they are served from. They require the LunchBox API Server
> (`artifacts/api-server`) to be running at the same origin under the `/api`
> path for full functionality (student card registration, NFC tap testing, and
> vendor data).

## Rebuilding

From the repo root:

```bash
# Vendor Dashboard
BASE_PATH=/vendor-app/ PORT=9999 pnpm --filter @workspace/vendor-app run build

# Admin Panel
BASE_PATH=/admin-panel/ PORT=9998 pnpm --filter @workspace/admin-panel run build

# Parent App (Expo Web)
cd artifacts/school-pay && npx expo export --platform web --output-dir dist/public

# Then copy to builds/
cp -r artifacts/vendor-app/dist/public/. builds/vendor-dashboard/
cp -r artifacts/admin-panel/dist/public/. builds/admin-panel/
cp -r artifacts/school-pay/dist/public/.  builds/parent-app/
```

## Demo Credentials

| App | Login |
|-----|-------|
| Parent App | sarah@example.com / password123 |
| Vendor Dashboard | Select any vendor from the list |
| Admin Panel | No login required |
