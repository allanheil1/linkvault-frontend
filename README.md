# LinkVault Frontend

Next.js + TypeScript frontend for LinkVault.

## Requirements

- Node.js 20+ (Node.js 22 recommended)
- Backend API running locally

## Environment

Create `.env.local` with:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5104
```

Adjust the URL if your backend runs on a different port.

## Run locally

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

## Validation scripts

```bash
npm run lint
npm run typecheck
npm run build
```

## OpenAPI types

Generate API types from backend Swagger:

```bash
npm run gen:api
```
