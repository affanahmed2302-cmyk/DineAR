/**
 * DineAR trusted order creation.
 *
 * Deploy with Firebase CLI after linking a project:
 *   cd functions && npm install && npm run build
 *   firebase deploy --only functions
 *
 * Until this is deployed, the web app uses direct Firestore writes with
 * clientTotal (display-only). Do not process real payments on client totals.
 */
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

admin.initializeApp()
const db = admin.firestore()

const TABLES = new Set(['T01', 'T02', 'T03', 'T04', 'T05'])

interface InputItem {
  menuItemId?: string
  quantity?: number
}

export const createOrder = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Sign-in required')
  }

  const tableId = String(data?.tableId || '')
  if (!TABLES.has(tableId)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid table ID')
  }

  const rawItems: InputItem[] = Array.isArray(data?.items) ? data.items : []
  if (rawItems.length === 0 || rawItems.length > 50) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid items list')
  }

  const lines: {
    menuItemId: string
    name: string
    unitPrice: number
    quantity: number
  }[] = []
  let serverTotal = 0

  for (const row of rawItems) {
    const menuItemId = String(row.menuItemId || '').trim()
    if (!menuItemId || menuItemId.length > 64) {
      throw new functions.https.HttpsError('invalid-argument', 'Invalid menuItemId')
    }
    const quantity = Math.min(99, Math.max(1, Math.floor(Number(row.quantity) || 0)))
    if (!Number.isFinite(quantity) || quantity < 1) {
      throw new functions.https.HttpsError('invalid-argument', 'Invalid quantity')
    }

    // Prefer Firestore menu_items; fall back is not allowed — unknown = reject
    const snap = await db.collection('menu_items').doc(menuItemId).get()
    if (!snap.exists) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        `Unknown or missing menu item: ${menuItemId}`
      )
    }
    const doc = snap.data()!
    if (doc.available === false) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        `Item unavailable: ${menuItemId}`
      )
    }
    const unitPrice = Number(doc.price)
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        `Invalid price for: ${menuItemId}`
      )
    }
    const name = String(doc.name || menuItemId)
    lines.push({ menuItemId, name, unitPrice, quantity })
    serverTotal += unitPrice * quantity
  }

  const now = Date.now()
  const ref = await db.collection('orders').add({
    customerId: context.auth.uid,
    tableId,
    items: lines,
    serverTotal,
    clientTotal: serverTotal, // keep field for older client status UI
    status: 'Pending',
    createdAt: now,
    updatedAt: now,
  })

  return { orderId: ref.id, serverTotal }
})
