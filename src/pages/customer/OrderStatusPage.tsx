import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTenant } from '../../contexts/TenantContext'
import { subscribeToOrder } from '../../services/orderService'
import type { Order, OrderStatus } from '../../types'
import { ORDER_STATUS_LABELS } from '../../types'
import { StatusBadge } from '../../components/StatusBadge'
import { Spinner } from '../../components/Spinner'

const STEPS: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'delivering', 'delivered']

export function OrderStatusPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const { tenant, error } = useTenant()
  const [order, setOrder] = useState<Order | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!orderId || !tenant) return
    return subscribeToOrder(tenant.id, orderId, (o) => {
      if (!o) { setNotFound(true); return }
      setOrder(o)
    })
  }, [orderId, tenant])

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center text-gray-500">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="font-medium">{error}</p>
      </div>
    )
  }

  if (!tenant) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="text-4xl mb-3">❓</p>
        <p className="font-bold text-gray-900">Order not found</p>
        <Link to={`/store/${tenant.slug}`} className="mt-4 text-sm underline" style={{ color: tenant.primaryColor }}>
          Back to store
        </Link>
      </div>
    )
  }

  if (!order) {
    return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>
  }

  const isCancelled = order.status === 'cancelled'
  const currentStep = isCancelled ? -1 : STEPS.indexOf(order.status)
  const sym = tenant.currencySymbol

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 shadow-sm" style={{ backgroundColor: tenant.primaryColor }}>
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <Link to={`/store/${tenant.slug}`} className="text-white/80 text-sm font-medium">← Back</Link>
          <h1 className="text-white font-bold text-base">Order Status</h1>
          <div className="w-14" />
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-gray-400">Order number</p>
              <p className="font-bold text-xl text-gray-900">#{order.orderNumber}</p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          {isCancelled ? (
            <div className="bg-red-50 rounded-xl p-4 text-center">
              <p className="text-red-700 font-medium">This order was cancelled.</p>
              <Link to={`/store/${tenant.slug}`} className="mt-2 block text-sm underline text-red-600">Order again</Link>
            </div>
          ) : (
            <div className="relative pt-2">
              <div className="absolute left-3 top-5 bottom-5 w-0.5 bg-gray-100" />
              {STEPS.map((step, i) => {
                const done = i < currentStep
                const active = i === currentStep
                return (
                  <div key={step} className="relative flex items-center gap-4 pb-5 last:pb-0">
                    <div
                      className="w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center z-10"
                      style={
                        active
                          ? { borderColor: tenant.primaryColor, backgroundColor: tenant.primaryColor }
                          : done
                          ? { borderColor: tenant.primaryColor, backgroundColor: tenant.primaryColor + '30' }
                          : { borderColor: '#d1d5db', backgroundColor: '#fff' }
                      }
                    >
                      {done && <span className="text-xs" style={{ color: tenant.primaryColor }}>✓</span>}
                      {active && <span className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    <span className={`text-sm font-medium ${active ? 'text-gray-900' : done ? 'text-gray-500' : 'text-gray-300'}`}>
                      {ORDER_STATUS_LABELS[step]}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
          <h3 className="font-semibold text-gray-900">Order summary</h3>
          <div className="space-y-1.5">
            {order.items.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span className="text-gray-600">{item.name} × {item.quantity}</span>
                <span className="font-medium">{sym} {(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm text-gray-400 border-t border-gray-100 pt-1.5">
              <span>Delivery</span>
              <span>{sym} {order.deliveryFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{sym} {order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-2">
          <h3 className="font-semibold text-gray-900">Your details</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p>{order.customer.name} · {order.customer.phone}</p>
            {order.customer.address && <p>{order.customer.address}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
