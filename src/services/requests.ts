import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore'
import { db, isDemoMode } from '../firebase'
import type { RequestStatus, ServiceCategory, ServiceRequest } from '../types'

const COLLECTION = 'service_requests'

/** Demo in-memory store. Admin sees all; customers see only exact session ID. */
const demoRequests: ServiceRequest[] = []

function makeId() {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export async function createServiceRequest(
  tableId: string,
  category: ServiceCategory,
  customerId: string,
  note?: string
): Promise<string> {
  if (!customerId && !isDemoMode) {
    throw new Error('Customer must be authenticated')
  }
  const now = Date.now()
  const payload = {
    customerId,
    tableId,
    category,
    note: note || undefined,
    status: 'Pending' as RequestStatus,
    createdAt: now,
    updatedAt: now,
  }

  if (isDemoMode || !db) {
    const id = makeId()
    demoRequests.unshift({ id, ...payload })
    return id
  }

  const ref = await addDoc(collection(db, COLLECTION), {
    customerId: payload.customerId,
    tableId: payload.tableId,
    category: payload.category,
    note: note || null,
    status: payload.status,
    createdAt: payload.createdAt,
    updatedAt: payload.updatedAt,
  })
  return ref.id
}

/** Staff / demo admin: all requests. */
export function subscribeAllRequests(
  callback: (requests: ServiceRequest[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    callback([...demoRequests])
    const id = setInterval(() => callback([...demoRequests]), 1500)
    return () => clearInterval(id)
  }
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    callback(
      snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ServiceRequest, 'id'>),
      }))
    )
  })
}

/** Customer: exact customerId match only (no demo_ prefix wildcard). */
export function subscribeMyRequests(
  customerId: string,
  callback: (requests: ServiceRequest[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    const filterOwn = () =>
      demoRequests.filter((r) => r.customerId === customerId)
    callback(filterOwn())
    const id = setInterval(() => callback(filterOwn()), 1500)
    return () => clearInterval(id)
  }
  const q = query(
    collection(db, COLLECTION),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snap) => {
    callback(
      snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ServiceRequest, 'id'>),
      }))
    )
  })
}

export async function updateRequestStatus(
  requestId: string,
  status: RequestStatus
): Promise<void> {
  if (isDemoMode || !db) {
    const r = demoRequests.find((x) => x.id === requestId)
    if (r) {
      r.status = status
      r.updatedAt = Date.now()
    }
    return
  }
  await updateDoc(doc(db, COLLECTION, requestId), {
    status,
    updatedAt: Date.now(),
  })
}
