import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, where, type Unsubscribe,
} from 'firebase/firestore'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from '../firebase'
import type { Product } from '../types'

const col = (tenantId: string) => collection(db, 'Tenants', tenantId, 'Products')
const d   = (tenantId: string, id: string) => doc(db, 'Tenants', tenantId, 'Products', id)

function toProduct(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    name:            data.name as string,
    description:     (data.description as string)     ?? '',
    price:           data.price as number,
    categoryId:      (data.categoryId as string)      ?? '',
    imageUrl:        (data.imageUrl as string)        ?? '',
    available:       (data.available as boolean)      ?? true,
    preparationTime: (data.preparationTime as number) ?? 20,
    sortOrder:       (data.sortOrder as number)       ?? 0,
  }
}

export async function getProducts(tenantId: string): Promise<Product[]> {
  const q = query(col(tenantId), where('available', '==', true), orderBy('sortOrder'))
  const snap = await getDocs(q)
  return snap.docs.map((s) => toProduct(s.id, s.data() as Record<string, unknown>))
}

export async function getAllProducts(tenantId: string): Promise<Product[]> {
  const q = query(col(tenantId), orderBy('sortOrder'))
  const snap = await getDocs(q)
  return snap.docs.map((s) => toProduct(s.id, s.data() as Record<string, unknown>))
}

export function subscribeToProducts(tenantId: string, cb: (products: Product[]) => void): Unsubscribe {
  const q = query(col(tenantId), orderBy('sortOrder'))
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((s) => toProduct(s.id, s.data() as Record<string, unknown>)))
  })
}

export async function createProduct(tenantId: string, data: Omit<Product, 'id'>): Promise<string> {
  const ref = await addDoc(col(tenantId), data)
  return ref.id
}

export async function updateProduct(tenantId: string, id: string, data: Partial<Product>): Promise<void> {
  await updateDoc(d(tenantId, id), data as Record<string, unknown>)
}

export async function deleteProduct(tenantId: string, id: string): Promise<void> {
  await deleteDoc(d(tenantId, id))
}

export async function uploadProductImage(tenantId: string, productId: string, file: File): Promise<string> {
  const path = `tenants/${tenantId}/products/${productId}/${Date.now()}_${file.name}`
  const r = storageRef(storage, path)
  await uploadBytes(r, file)
  return getDownloadURL(r)
}

export async function uploadLogoImage(tenantId: string, file: File): Promise<string> {
  const path = `tenants/${tenantId}/branding/logo_${Date.now()}_${file.name}`
  const r = storageRef(storage, path)
  await uploadBytes(r, file)
  return getDownloadURL(r)
}
