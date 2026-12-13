import { isDemoMode, isFirebaseConfigured } from '../firebase'

/**
 * Shows whether the app is using live Firestore or in-memory demo data.
 * Never presents demo mode as production Firebase.
 */
export default function ConnectionBanner() {
  if (!isDemoMode && isFirebaseConfigured) {
    return (
      <div className="bg-emerald-600 px-3 py-1 text-center text-[11px] font-medium text-white">
        Connected to Firebase · orders persist in Cloud Firestore
      </div>
    )
  }

  return (
    <div className="bg-amber-500 px-3 py-1 text-center text-[11px] font-medium text-amber-950">
      Demo mode · orders stay in this browser session only (not Firebase)
    </div>
  )
}
