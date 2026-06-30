import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  query, orderBy, where,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Category } from '../types'

const col = (tenantId: string) => collection(db, 'Tenants', tenantId, 'Categories')
const d   = (tenantId: string, id: string) => doc(db, 'Tenants', tenantId, 'Categories', id)

function toCategory(id: string, data: Record<string, unknown>): Category {
  return {
    id,
    name:      data.name as string,
    icon:      (data.icon as string)      ?? '🛍️',
    sortOrder: (data.sortOrder as number) ?? 0,
    active:    (data.active as boolean)   ?? true,
  }
}

export async function getCategories(tenantId: string): Promise<Category[]> {
  const q = query(col(tenantId), where('active', '==', true), orderBy('sortOrder'))
  const snap = await getDocs(q)
  return snap.docs.map((s) => toCategory(s.id, s.data() as Record<string, unknown>))
}

export async function getAllCategories(tenantId: string): Promise<Category[]> {
  const q = query(col(tenantId), orderBy('sortOrder'))
  const snap = await getDocs(q)
  return snap.docs.map((s) => toCategory(s.id, s.data() as Record<string, unknown>))
}

export async function createCategory(tenantId: string, data: Omit<Category, 'id'>): Promise<string> {
  const ref = await addDoc(col(tenantId), data)
  return ref.id
}

export async function updateCategory(tenantId: string, id: string, data: Partial<Category>): Promise<void> {
  await updateDoc(d(tenantId, id), data as Record<string, unknown>)
}

export async function deleteCategory(tenantId: string, id: string): Promise<void> {
  await deleteDoc(d(tenantId, id))
}
