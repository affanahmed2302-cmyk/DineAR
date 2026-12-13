# Firebase setup — DineAR Bistro

The app runs in **demo mode** until Firebase env vars are set. Demo mode is clearly labelled and does **not** use Firestore.

## 1. Create project

1. Open [Firebase Console](https://console.firebase.google.com/).
2. Create a project (e.g. `dinear-bistro`).
3. Add a **Web** app. Copy the config object.

## 2. Enable Authentication

1. Authentication → Sign-in method.
2. Enable **Anonymous** (customers).
3. Enable **Email/Password** (staff).

## 3. Create Firestore

1. Firestore Database → Create database (production mode).
2. Deploy rules and indexes from this repo:

```bash
npm i -g firebase-tools
firebase login
firebase use <your-project-id>
firebase deploy --only firestore
```

Or paste `firestore.rules` into the Rules tab and publish, then create the composite indexes listed in `firestore.indexes.json` when the console prompts you (or deploy indexes via CLI).

## 4. Staff user

1. Authentication → Users → Add user (email + password).
2. Copy the user's **UID**.
3. Firestore → collection `staff_users` → document ID = **that UID**:

```json
{
  "email": "staff@dinearbistro.demo",
  "role": "admin",
  "displayName": "Bistro Manager"
}
```

Only UIDs present in `staff_users` can use the admin dashboard against live data.

## 5. Optional seed documents

**Restaurant** — collection `restaurants`, doc `dinear-bistro`:

```json
{
  "name": "DineAR Bistro",
  "tagline": "Order in AR · Taste in reality",
  "tables": ["T01", "T02", "T03", "T04", "T05"]
}
```

**Tables** — collection `restaurant_tables`, docs `T01`…`T05`:

```json
{ "id": "T01", "label": "Table 1", "active": true }
```

**Menu** (optional; client already has seed menu) — collection `menu_items`, one doc per dish id (`burger`, `pizza`, …) with `name`, `price`, `available`.

## 6. Local env

Copy `.env.example` → `.env`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_DEMO_MODE=false
VITE_USE_CLOUD_ORDERS=false
```

Never commit `.env`. Restart `npm run dev` after changing env.

## 7. Vercel

Project → Settings → Environment Variables → add the same `VITE_*` keys for Production (and Preview if needed). Redeploy.

## 8. Verify

1. Banner shows **Connected to Firebase** (green).
2. Customer `/?table=T01` → order → refresh → order still loads.
3. Staff login with the Email/Password user that has a `staff_users` doc.
4. Dashboard lists the order; change status; customer status page updates without refresh.
5. Service request appears on staff “Service requests” tab.

## Security summary

| Actor | Can do |
|-------|--------|
| Anonymous customer | Create own orders/requests; read only own |
| Staff (`staff_users/{uid}`) | Read all; update status only |
| Anyone else | No admin actions |

Client totals are **not** payment-grade. Deploy `functions/createOrder` and set `VITE_USE_CLOUD_ORDERS=true` before real money.
