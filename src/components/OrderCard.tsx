import { useState } from 'react'
import type { Order, TenantConfig } from '../types'
import { ORDER_STATUS_LABELS, ORDER_STATUS_NEXT } from '../types'
import { StatusBadge } from './StatusBadge'
import { updateOrderStatus } from '../services/orderService'

interface Props {
  order: Order
  tenant: TenantConfig
}

export function OrderCard({ order, tenant }: Props) {
  const [advancing, setAdvancing] = useState(false)
  const nextStatus = ORDER_STATUS_NEXT[order.status]

  async function handleAdvance() {
    if (!nextStatus) return
    setAdvancing(true)
    try {
      await updateOrderStatus(tenant.id, order.id, nextStatus)
    } finally {
      setAdvancing(false)
    }
  }

  const elapsed = Math.floor((Date.now() - order.createdAt.getTime()) / 60000)

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-gray-900 text-base">#{order.orderNumber}</p>
          <p className="text-xs text-gray-400 mt-0.5">{elapsed < 1 ? 'Just now' : `${elapsed}m ago`}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="space-y-1">
        {order.items.map((item) => (
          <div key={item.productId} className="flex justify-between text-sm">
            <span className="text-gray-700">{item.name} <span className="text-gray-400">×{item.quantity}</span></span>
            <span className="text-gray-900 font-medium">{tenant.currencySymbol} {(item.price * item.quantity).toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 pt-2 flex justify-between text-sm font-bold">
        <span>Total</span>
        <span>{tenant.currencySymbol} {order.total.toLocaleString()}</span>
      </div>

      <div className="bg-gray-50 rounded-xl p-3 space-y-1 text-sm">
        <p className="font-medium text-gray-900">{order.customer.name}</p>
        <p className="text-gray-500">{order.customer.phone}</p>
        {order.customer.address && <p className="text-gray-500">{order.customer.address}</p>}
        {order.customer.notes && <p className="text-amber-700 italic text-xs mt-1">"{order.customer.notes}"</p>}
        <p className="text-gray-400 text-xs capitalize">{order.paymentMethod.replace(/_/g, ' ')}</p>
      </div>

      {nextStatus && (
        <button
          onClick={handleAdvance}
          disabled={advancing}
          className="w-full py-2.5 rounded-xl text-white font-semibold text-sm transition-all active:scale-95 disabled:opacity-60"
          style={{ backgroundColor: tenant.primaryColor }}
        >
          {advancing ? '…' : `Mark as ${ORDER_STATUS_LABELS[nextStatus]}`}
        </button>
      )}

      {order.status === 'delivered' && (
        <div className="text-center text-xs text-green-600 font-medium py-1">Completed</div>
      )}
    </div>
  )
}
