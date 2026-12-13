import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured, isDemoMode } from '../firebase'

interface AuthContextValue {
  user: User | null
  loading: boolean
  isStaff: boolean
  staffChecked: boolean
  ensureCustomer: () => Promise<User | null>
  loginStaff: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isStaff, setIsStaff] = useState(false)
  const [staffChecked, setStaffChecked] = useState(false)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      setStaffChecked(true)
      return
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u)
      setLoading(false)
      if (u && db) {
        try {
          const snap = await getDoc(doc(db, 'staff_users', u.uid))
          setIsStaff(snap.exists())
        } catch {
          setIsStaff(false)
        }
      } else {
        setIsStaff(false)
      }
      setStaffChecked(true)
    })
    return unsub
  }, [])

  /** Sign in anonymously so orders can be owned by a UID. Idempotent. */
  const ensureCustomer = async (): Promise<User | null> => {
    if (isDemoMode || !auth) {
      // Demo: fabricate a stable session id stored in sessionStorage
      return null
    }
    if (auth.currentUser) return auth.currentUser
    const cred = await signInAnonymously(auth)
    return cred.user
  }

  const loginStaff = async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase Auth is not configured')
    const cred = await signInWithEmailAndPassword(auth, email, password)
    if (!db) throw new Error('Firestore not configured')
    const snap = await getDoc(doc(db, 'staff_users', cred.user.uid))
    if (!snap.exists()) {
      await signOut(auth)
      throw new Error(
        'This account is not authorised as staff. Ask the restaurant admin to add your UID to staff_users.'
      )
    }
    setIsStaff(true)
  }

  const logout = async () => {
    if (auth) await signOut(auth)
    setIsStaff(false)
  }

  const value: AuthContextValue = {
    user,
    loading,
    isStaff: isDemoMode ? true : isStaff, // demo dashboard accessible; labelled as demo
    staffChecked,
    ensureCustomer,
    loginStaff,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
