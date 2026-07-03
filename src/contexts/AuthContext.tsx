import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut, type User,
} from 'firebase/auth'
import { auth } from '../firebase'
import { getVendorAccount } from '../services/tenantService'
import type { VendorAccount } from '../types'

interface AuthContextValue {
  user: User | null
  vendor: VendorAccount | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<User>
  logout: () => Promise<void>
  refreshVendor: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]     = useState<User | null>(null)
  const [vendor, setVendor] = useState<VendorAccount | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      try {
        if (u) {
          setVendor(await getVendorAccount(u.uid))
        } else {
          setVendor(null)
        }
      } catch (e) {
        console.error(e)
        setVendor(null)
      } finally {
        setLoading(false)
      }
    })
  }, [])

  async function signIn(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    setVendor(await getVendorAccount(cred.user.uid))
  }

  async function register(email: string, password: string): Promise<User> {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    return cred.user
  }

  async function logout() {
    await signOut(auth)
    setVendor(null)
  }

  async function refreshVendor() {
    if (!user) return
    setVendor(await getVendorAccount(user.uid))
  }

  return (
    <AuthContext.Provider value={{ user, vendor, loading, signIn, register, logout, refreshVendor }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
