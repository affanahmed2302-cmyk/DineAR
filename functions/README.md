# Server-side order validation (required before real ordering)

## Why this exists

Frontend price calculation is **not secure**. Any user can:

- Modify `MENU_ITEMS` in the browser bundle
- Change `unitPrice` or `quantity` in the network request
- Submit a manipulated `clientTotal`

Firestore security rules can check *shape* and *ranges*, but **cannot** look up authoritative menu prices from another document in a reliable, atomic way for every line item on every create. Therefore **client-calculated prices must never be treated as authoritative**.

**Do not deploy real customer ordering until a trusted backend validates orders.**

## Recommended design: Callable Cloud Function `createOrder`

### Input (from client)

```json
{
  "tableId": "T01",
  "items": [
    { "menuItemId": "burger", "quantity": 2 },
    { "menuItemId": "fries", "quantity": 1 }
  ]
}
```

Client sends **only** menu item IDs and quantities — never prices or totals.

### Server steps (Admin SDK)

1. Verify `request.auth` is present (anonymous or signed-in customer).
2. Validate `tableId` against allowed tables (`T01`–`T05` or `restaurant_tables`).
3. For each line:
   - Load `menu_items/{menuItemId}` (or a locked server catalogue).
   - Reject unknown or unavailable items.
   - Clamp quantity to 1–99.
   - Use **server** `price` as `unitPrice`.
4. Compute `serverTotal = sum(unitPrice * quantity)`.
5. Write the order with Admin SDK:

```json
{
  "customerId": "<auth.uid>",
  "tableId": "T01",
  "items": [
    { "menuItemId": "burger", "name": "…", "unitPrice": 249, "quantity": 2 }
  ],
  "serverTotal": 597,
  "clientTotal": null,
  "status": "Pending",
  "createdAt": <server timestamp>,
  "updatedAt": <server timestamp>
}
```

6. Return `{ orderId }` to the client.

### After deployment

- Remove or disable direct client `addDoc` to `orders` for customers.
- Tighten rules: `allow create: if false` on `orders` (only Admin SDK / function writes).
- Keep staff status updates as they are.

### Minimal function sketch (TypeScript)

```ts
// functions/src/createOrder.ts (NOT deployed in this repo yet)
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

admin.initializeApp()
const db = admin.firestore()

const TABLES = new Set(['T01', 'T02', 'T03', 'T04', 'T05'])

export const createOrder = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign in required')
  }
  const tableId = String(data.tableId || '')
  if (!TABLES.has(tableId)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid table')
  }
  const rawItems = Array.isArray(data.items) ? data.items : []
  if (rawItems.length === 0 || rawItems.length > 50) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid items')
  }

  const lines = []
  let serverTotal = 0
  for (const row of rawItems) {
    const menuItemId = String(row.menuItemId || '')
    const quantity = Math.min(99, Math.max(1, Math.floor(Number(row.quantity) || 0)))
    const snap = await db.collection('menu_items').doc(menuItemId).get()
    if (!snap.exists || snap.data()?.available === false) {
      throw new functions.https.HttpsError('failed-precondition', `Unavailable: ${menuItemId}`)
    }
    const price = Number(snap.data()!.price)
    const name = String(snap.data()!.name)
    lines.push({ menuItemId, name, unitPrice: price, quantity })
    serverTotal += price * quantity
  }

  const now = Date.now()
  const ref = await db.collection('orders').add({
    customerId: context.auth.uid,
    tableId,
    items: lines,
    serverTotal,
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
  })
  return { orderId: ref.id, serverTotal }
})
```

### Status in this repository

- Design and documentation: **present**
- Deployed Cloud Function: **not implemented**
- Direct client writes with `clientTotal`: **still used** for local/demo and until the function is added

Until the function is live, treat all monetary figures as **display-only** and unsuitable for real payments or kitchen settlement.
