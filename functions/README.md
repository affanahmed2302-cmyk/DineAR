# DineAR Cloud Functions — server-side order validation

## Why

Browser-calculated prices are **not secure**. Real kitchens/payments must use server totals.

## Function: `createOrder`

Callable HTTPS function. Client sends only:

```json
{ "tableId": "T01", "items": [ { "menuItemId": "burger", "quantity": 2 } ] }
```

Server loads `menu_items/{id}`, rejects unknown/unavailable items, computes `serverTotal`, writes the order with Admin SDK.

## Deploy (manual — requires your Firebase project)

```bash
# From repo root, once
npm install -g firebase-tools
firebase login
firebase init functions   # if not already linked; use existing functions/ folder

cd functions
npm install
npm run build
cd ..
firebase deploy --only functions
```

Seed `menu_items` in Firestore (same IDs/prices as `src/data/menu.ts`) before calling the function.

## Wire the web app

1. Set `VITE_USE_CLOUD_ORDERS=true` in `.env` / Vercel env.
2. Deploy rules that set `match /orders/{id} { allow create: if false; }` so only the function (Admin SDK) can create orders.
3. Keep staff update rules as-is.

Until deployed, the app falls back to client `addDoc` with `clientTotal` and remains **demo-grade** for money.

## Status

| Item | Status |
|------|--------|
| Function source | In repo (`functions/src/index.ts`) |
| Deployed to a live project | **Not deployed from this environment** |
| Client wired when `VITE_USE_CLOUD_ORDERS=true` | Yes |
