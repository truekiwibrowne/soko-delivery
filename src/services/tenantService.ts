import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { TenantConfig, TenantSettings, VendorAccount, PaymentMethod } from '../types'

const tenantsCol = () => collection(db, 'Platform_Tenants')
const tenantDoc  = (id: string) => doc(db, 'Platform_Tenants', id)
const settingsDoc = (tenantId: string) => doc(db, 'Tenants', tenantId, 'Settings', 'main')
const vendorDoc  = (uid: string) => doc(db, 'Vendor_Accounts', uid)

function toTenantConfig(id: string, data: Record<string, unknown>): TenantConfig {
  return {
    id,
    slug:            data.slug as string,
    name:            data.name as string,
    tagline:         (data.tagline as string)         ?? '',
    logoUrl:         (data.logoUrl as string)         ?? '',
    bannerUrl:       (data.bannerUrl as string)       ?? '',
    primaryColor:    (data.primaryColor as string)    ?? '#16a34a',
    secondaryColor:  (data.secondaryColor as string)  ?? '#f59e0b',
    currency:        (data.currency as string)        ?? 'KES',
    currencySymbol:  (data.currencySymbol as string)  ?? 'KSh',
    phone:           (data.phone as string)           ?? '',
    whatsappNumber:  (data.whatsappNumber as string)  ?? '',
    address:         (data.address as string)         ?? '',
    active:          (data.active as boolean)         ?? true,
    ownerId:         (data.ownerId as string)         ?? '',
    createdAt:       (data.createdAt as Timestamp)?.toDate() ?? new Date(),
  }
}

export async function getTenantBySlug(slug: string): Promise<TenantConfig | null> {
  const q = query(tenantsCol(), where('slug', '==', slug), where('active', '==', true))
  const snap = await getDocs(q)
  if (snap.empty) return null
  const d = snap.docs[0]
  return toTenantConfig(d.id, d.data() as Record<string, unknown>)
}

export async function getTenantById(id: string): Promise<TenantConfig | null> {
  const snap = await getDoc(tenantDoc(id))
  if (!snap.exists()) return null
  return toTenantConfig(snap.id, snap.data() as Record<string, unknown>)
}

export async function isSlugAvailable(slug: string): Promise<boolean> {
  const q = query(tenantsCol(), where('slug', '==', slug))
  const snap = await getDocs(q)
  return snap.empty
}

export async function createTenant(
  ownerId: string,
  data: Omit<TenantConfig, 'id' | 'createdAt' | 'active' | 'ownerId'>
): Promise<string> {
  const ref = doc(tenantsCol())
  await setDoc(ref, { ...data, ownerId, active: true, createdAt: serverTimestamp() })
  await setDoc(settingsDoc(ref.id), defaultSettings())
  return ref.id
}

export async function updateTenant(id: string, data: Partial<TenantConfig>): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, createdAt: _c, ...rest } = data
  await updateDoc(tenantDoc(id), rest as Record<string, unknown>)
}

export async function getTenantSettings(tenantId: string): Promise<TenantSettings> {
  const snap = await getDoc(settingsDoc(tenantId))
  if (!snap.exists()) return defaultSettings()
  return snap.data() as TenantSettings
}

export async function updateTenantSettings(tenantId: string, settings: Partial<TenantSettings>): Promise<void> {
  await setDoc(settingsDoc(tenantId), settings, { merge: true })
}

export async function getVendorAccount(uid: string): Promise<VendorAccount | null> {
  const snap = await getDoc(vendorDoc(uid))
  if (!snap.exists()) return null
  return { uid, ...(snap.data() as Omit<VendorAccount, 'uid'>) }
}

export async function createVendorAccount(account: VendorAccount): Promise<void> {
  const { uid, ...rest } = account
  await setDoc(vendorDoc(uid), rest)
}

function defaultSettings(): TenantSettings {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  const openingHours = Object.fromEntries(
    days.map((d) => [d, { open: '08:00', close: '20:00', closed: d === 'sunday' }])
  )
  return {
    openingHours,
    deliveryFee: 50,
    minimumOrder: 200,
    estimatedDeliveryTime: 45,
    paymentMethods: ['cash', 'mpesa'] as PaymentMethod[],
    deliveryRadius: 5,
    autoConfirm: false,
  }
}
