import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore'
import { db, isDemoMode } from '../firebase'
import type { RequestStatus, ServiceCategory, ServiceRequest } from '../types'

const COLLECTION = 'service_requests'

const demoRequests: ServiceRequest[] = []

function makeId() {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export async function createServiceRequest(
  tableId: string,
  category: ServiceCategory,
  note?: string
): Promise<string> {
  const now = Date.now()
  if (isDemoMode || !db) {
    const id = makeId()
    demoRequests.unshift({
      id,
      tableId,
      category,
      note,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    })
    return id
  }

  const ref = await addDoc(collection(db, COLLECTION), {
    tableId,
    category,
    note: note || null,
    status: 'Pending' as RequestStatus,
    createdAt: now,
    updatedAt: now,
  })
  return ref.id
}

export function subscribeRequests(
  callback: (requests: ServiceRequest[]) => void
): Unsubscribe {
  if (isDemoMode || !db) {
    callback([...demoRequests])
    const id = setInterval(() => callback([...demoRequests]), 2000)
    return () => clearInterval(id)
  }

  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    const list: ServiceRequest[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ServiceRequest, 'id'>),
    }))
    callback(list)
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
