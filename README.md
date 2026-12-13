# DineAR

**QR-Based Augmented Reality Restaurant Ordering and Service Management System**  
B.Tech CSE Core IDEALAB project.

Customers scan a table QR code (`/?table=T01`), browse a digital menu, view dishes in interactive 3D (Google model-viewer) and AR where supported, place orders, and request waiter/amenities. Staff manage orders and service requests from an admin dashboard backed by Firebase Firestore.

## Features

### Customer
- Table identification via URL query: `/?table=T01` … `T05`
- Categories, search, item details with images and prices
- Interactive 3D viewer (model-viewer) + AR button on compatible devices
- Clear placeholder when GLB assets are missing (does not fake AR)
- Cart, quantity controls, checkout
- Order confirmation and live status tracking
- Service requests: Call Waiter, Water, Tissues, Napkins, Cutlery, General Assistance

### Staff (Admin)
- Secure login (Firebase Auth) or demo mode
- Live orders list with status updates (Pending → Accepted → Preparing → Ready → Served / Cancelled)
- Service request management (Pending → Acknowledged → Completed)
- Overview stats

## Tech stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Firebase Authentication + Cloud Firestore
- Google `<model-viewer>` for 3D / WebAR
- React Router

## Quick start

```bash
git clone https://github.com/affanahmed2302-cmyk/DineAR.git
cd DineAR
npm install
cp .env.example .env
# Edit .env with your Firebase web config (or leave empty for demo mode)
npm run dev
```

Open http://localhost:5173/?table=T01

Admin: http://localhost:5173/admin/login

### Demo mode
If Firebase env vars are missing, the app runs in **demo mode**: orders and service requests are kept in memory and visible on the admin dashboard for the current browser session. No credentials are required.

### Production Firebase setup
1. Create a Firebase project.
2. Enable **Authentication** (Email/Password) and create a staff user.
3. Create a **Firestore** database.
4. Deploy rules from `firestore.rules`.
5. Copy web app config into `.env`.
6. Optionally seed menu from the admin UI (future) or keep the built-in seed in `src/data/menu.ts`.

## 3D / AR models

Expected files under `public/models/`:

- `burger.glb`, `pizza.glb`, `fries.glb`, `curry.glb`, `rice.glb`, `cake.glb`, `donut.glb`

If a file is absent, the UI shows an explicit “3D model not available” placeholder. AR is only offered by model-viewer when a real GLB loads and the device supports Scene Viewer / Quick Look / WebXR.

## Project structure

```
src/
  components/     Header, ModelViewer
  context/        Cart, Auth
  data/           Seed menu
  hooks/          useTableId
  pages/          Customer + admin routes
  services/       Firestore orders & requests
  types/
  firebase.ts
  App.tsx
```

## Security notes

- Never put Firebase Admin SDK keys in the frontend.
- Customers write only to `orders` and `service_requests` (create).
- Staff (authenticated) can update status fields.
- Totals are recalculated server-side in a future Cloud Function; client total is for display only.

## Licence

MIT — original DineAR implementation for academic use.

Attribution: patterns inspired by public QR-ordering and model-viewer documentation; no full third-party repository was copied.
