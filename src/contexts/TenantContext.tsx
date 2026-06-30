import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getTenantBySlug, getTenantSettings } from '../services/tenantService'
import type { TenantConfig, TenantSettings } from '../types'

interface TenantContextValue {
  tenant: TenantConfig | null
  settings: TenantSettings | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

const TenantContext = createContext<TenantContextValue | null>(null)

export function TenantProvider({ slug, children }: { slug: string; children: ReactNode }) {
  const [tenant, setTenant]     = useState<TenantConfig | null>(null)
  const [settings, setSettings] = useState<TenantSettings | null>(null)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const t = await getTenantBySlug(slug)
      if (!t) {
        setError('Store not found. Check the link and try again.')
        setTenant(null)
        setSettings(null)
      } else {
        setTenant(t)
        setSettings(await getTenantSettings(t.id))
        applyBrandColors(t.primaryColor, t.secondaryColor)
      }
    } catch (e) {
      setError('Failed to load store. Please check your connection.')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [slug])

  return (
    <TenantContext.Provider value={{ tenant, settings, loading, error, refresh: load }}>
      {children}
    </TenantContext.Provider>
  )
}

function applyBrandColors(primary: string, secondary: string) {
  document.documentElement.style.setProperty('--color-primary', primary)
  document.documentElement.style.setProperty('--color-secondary', secondary)
}

export function useTenant() {
  const ctx = useContext(TenantContext)
  if (!ctx) throw new Error('useTenant must be used within TenantProvider')
  return ctx
}
