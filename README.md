# DineAR

**QR-Based Augmented Reality Restaurant Ordering and Service Management System**  
B.Tech CSE Core IDEALAB project.

Customers scan a table QR (`/?table=T01`), see a welcome screen, browse the menu, preview dishes in 3D/AR, place orders, and request assistance — **no app install, no customer registration**. Staff manage orders and requests from a secured admin dashboard.

## Security model (important)

| Actor | Identity | Permissions |
|-------|----------|-------------|
| Customer | Firebase **Anonymous Auth** (automatic) | Create own orders/requests; read **only** own orders/requests |
| Staff | Email/password user **and** document in `staff_users/{uid}` | Read all orders/requests; update status fields only |
| Public | — | Read `menu_items`, `restaurant_tables` only |

- Table IDs validated: only `T01`–`T05`. Invalid → dedicated error screen (no silent default).
- Order totals: prices taken from trusted menu data (`clientTotal` stored for display). **Production must recompute totals with a Cloud Function** — do not trust the browser as authoritative.
- `staff_users` documents must be created via Firebase Console or Admin SDK — **never** from the client.
- Demo mode (no Firebase env): in-memory data for the current browser session only; clearly labelled; not presented as live Firebase.

See `firestore.rules` for the full policy.

## Customer journey

1. Scan QR → `https://<host>/?table=T01`
2. Welcome screen (restaurant name + table) → **Explore Menu**
3. Categories / search / food cards
4. Item detail → 3D viewer + AR when GLB present
5. Cart → checkout → unique order ID + status tracking
6. Assistance: waiter, water, tissues, napkins, cutlery, general

## Quick start (demo)

```bash
git clone https://github.com/affanahmed2302-cmyk/DineAR.git
cd DineAR
npm install
npm run dev
```

- Customer: http://localhost:5173/?table=T01  
- Invalid table: http://localhost:5173/  (no query) or `?table=XX`  
- Admin: http://localhost:5173/admin/login  (any credentials in demo mode)

## Firebase setup (production)

1. Create a Firebase project.
2. Enable **Authentication** → Anonymous + Email/Password.
3. Create Firestore database.
4. Deploy rules: copy `firestore.rules` into Firebase Console → Rules, or use Firebase CLI.
5. Create a staff user in Authentication, then add a document:
   - Collection: `staff_users`
   - Document ID: **the user’s UID**
   - Fields: `{ "role": "admin", "email": "..." }`
6. Copy web config into `.env` (see `.env.example`).
7. (Recommended) Cloud Function to recompute order totals from a server-side menu catalogue.

## Required GLB assets

Place under `public/models/`:

| File | Menu item |
|------|-----------|
| `burger.glb` | Classic Beef Burger |
| `pizza.glb` | Margherita Pizza |
| `fries.glb` | Crispy Fries |
| `curry.glb` | Butter Chicken Curry |
| `rice.glb` | Steamed Basmati Rice |
| `cake.glb` | Chocolate Lava Cake |
| `donut.glb` | Glazed Donut |

Until files exist, the UI shows an explicit **placeholder** and does not claim AR works.

## Scripts

```bash
npm run dev      # local development
npm run build    # production build
npm run preview  # preview build
npm run lint     # eslint
```

## Licence

MIT — original DineAR implementation for academic use.
