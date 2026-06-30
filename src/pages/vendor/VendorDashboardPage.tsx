import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { subscribeToTenantOrders } from '../../services/orderService'
import { getTenantById } from '../../services/tenantService'
import type { Order, OrderStatus, TenantConfig } from '../../types'
import { OrderCard } from '../../components/OrderCard'
import { Spinner } from '../../components/Spinner'

type Tab = 'active' | 'done' | 'all'

const ACTIVE_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'delivering']
const DONE_STATUSES: OrderStatus[] = ['delivered', 'cancelled']

export function VendorDashboardPage() {
  const { vendor, logout } = useAuth()
  const navigate = useNavigate()
  const [tenant, setTenant] = useState<TenantConfig | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('active')

  useEffect(() => {
    if (!vendor) return
    getTenantById(vendor.tenantId).then(setTenant)
    const unsub = subscribeToTenantOrders(vendor.tenantId, (o) => {
      setOrders(o)
      setLoading(false)
    })
    return unsub
  }, [vendor])

  async function handleLogout() {
    await logout()
    navigate('/vendor')
  }

  if (!vendor) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>

  const filtered = orders.filter((o) => {
    if (tab === 'active') return ACTIVE_STATUSES.includes(o.status)
    if (tab === 'done') return DONE_STATUSES.includes(o.status)
    return true
  })

  const activeCount = orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length

  const primaryColor = tenant?.primaryColor ?? '#16a34a'

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 shadow-sm" style={{ backgroundColor: primaryColor }}>
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-base leading-tight">Orders</h1>
            <p className="text-white/70 text-xs">{vendor.tenantName || 'My Store'}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/vendor/products')} className="px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-medium">Products</button>
            <button onClick={() => navigate('/vendor/settings')} className="px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-medium">Settings</button>
            <button onClick={handleLogout} className="px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-medium">Logout</button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-4">
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-4">
          {([['active', `Active${activeCount > 0 ? ` (${activeCount})` : ''}`], ['done', 'Done'], ['all', 'All']] as [Tab, string][]).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
              style={tab === t ? { backgroundColor: primaryColor, color: '#fff' } : { color: '#6b7280' }}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">{tab === 'active' ? '🎉' : '📋'}</p>
            <p className="font-medium">{tab === 'active' ? 'No active orders right now' : 'No orders yet'}</p>
          </div>
        ) : tenant ? (
          <div className="space-y-3">
            {filtered.map((order) => (
              <OrderCard key={order.id} order={order} tenant={tenant} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
