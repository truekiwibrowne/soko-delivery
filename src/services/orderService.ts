import {
  collection, doc, getDoc, addDoc, updateDoc,
  onSnapshot, query, orderBy, where, serverTimestamp,
  Timestamp, limit, type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Order, OrderStatus, CartItem, CustomerInfo, PaymentMethod } from '../types'

const col = (tenantId: string) => collection(db, 'Tenants', tenantId, 'Orders')
const d   = (tenantId: string, id: string) => doc(db, 'Tenants', tenantId, 'Orders', id)

function toOrder(id: string, tenantId: string, data: Record<string, unknown>): Order {
  return {
    id,
    tenantId,
    orderNumber:      (data.orderNumber as string)      ?? id.slice(-6).toUpperCase(),
    items:            (data.items as Order['items'])     ?? [],
    subtotal:         (data.subtotal as number)          ?? 0,
    deliveryFee:      (data.deliveryFee as number)       ?? 0,
    total:            (data.total as number)             ?? 0,
    status:           (data.status as OrderStatus)       ?? 'pending',
    customer:         (data.customer as Order['customer']) ?? { name: '', phone: '', address: '', notes: '' },
    paymentMethod:    (data.paymentMethod as PaymentMethod) ?? 'cash',
    paymentReference: data.paymentReference as string | undefined,
    createdAt:        (data.createdAt as Timestamp)?.toDate() ?? new Date(),
    updatedAt:        (data.updatedAt as Timestamp)?.toDate() ?? new Date(),
  }
}

export async function placeOrder(
  tenantId: string,
  items: CartItem[],
  customer: CustomerInfo,
  paymentMethod: PaymentMethod,
  deliveryFee: number
): Promise<Order> {
  const orderItems = items.map((ci) => ({
    productId: ci.product.id,
    name:      ci.product.name,
    price:     ci.product.price,
    quantity:  ci.quantity,
  }))
  const subtotal    = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const total       = subtotal + deliveryFee
  const orderNumber = generateOrderNumber()

  const payload = {
    orderNumber, items: orderItems, subtotal, deliveryFee, total,
    status: 'pending' as OrderStatus, customer, paymentMethod,
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }
  const ref = await addDoc(col(tenantId), payload)
  return { id: ref.id, tenantId, ...payload, createdAt: new Date(), updatedAt: new Date() }
}

export async function getOrder(tenantId: string, orderId: string): Promise<Order | null> {
  const snap = await getDoc(d(tenantId, orderId))
  if (!snap.exists()) return null
  return toOrder(snap.id, tenantId, snap.data() as Record<string, unknown>)
}

export function subscribeToOrder(tenantId: string, orderId: string, cb: (order: Order | null) => void): Unsubscribe {
  return onSnapshot(d(tenantId, orderId), (snap) => {
    cb(snap.exists() ? toOrder(snap.id, tenantId, snap.data() as Record<string, unknown>) : null)
  })
}

export function subscribeToTenantOrders(
  tenantId: string,
  cb: (orders: Order[]) => void,
  statusFilter?: OrderStatus[]
): Unsubscribe {
  let q = query(col(tenantId), orderBy('createdAt', 'desc'), limit(100))
  if (statusFilter && statusFilter.length > 0) {
    q = query(col(tenantId), where('status', 'in', statusFilter), orderBy('createdAt', 'desc'))
  }
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((s) => toOrder(s.id, tenantId, s.data() as Record<string, unknown>)))
  })
}

export async function updateOrderStatus(tenantId: string, orderId: string, status: OrderStatus): Promise<void> {
  await updateDoc(d(tenantId, orderId), { status, updatedAt: serverTimestamp() })
}

export function buildWhatsAppMessage(order: Order, storeName: string, currencySymbol: string): string {
  const itemLines = order.items
    .map((i) => `  • ${i.quantity}x ${i.name} — ${currencySymbol}${(i.price * i.quantity).toLocaleString()}`)
    .join('\n')
  return (
    `🛒 New Order #${order.orderNumber}\n📍 ${storeName}\n\n` +
    `👤 ${order.customer.name}\n📞 ${order.customer.phone}\n📌 ${order.customer.address}\n` +
    (order.customer.notes ? `📝 Note: ${order.customer.notes}\n` : '') +
    `\nItems:\n${itemLines}\n\n` +
    `Subtotal: ${currencySymbol}${order.subtotal.toLocaleString()}\n` +
    `Delivery: ${currencySymbol}${order.deliveryFee.toLocaleString()}\n` +
    `*Total: ${currencySymbol}${order.total.toLocaleString()}*\n\n` +
    `💳 Payment: ${order.paymentMethod.replace(/_/g, ' ').toUpperCase()}\n\nPlease confirm this order. Thank you! 🙏`
  )
}

function generateOrderNumber(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}
