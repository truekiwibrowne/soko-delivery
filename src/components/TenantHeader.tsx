import { useCart } from '../contexts/CartContext'
import type { TenantConfig } from '../types'

interface Props { tenant: TenantConfig; onCartClick: () => void }

export function TenantHeader({ tenant, onCartClick }: Props) {
  const { count } = useCart()
  return (
    <header className="sticky top-0 z-40 shadow-sm" style={{ backgroundColor: tenant.primaryColor }}>
      <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {tenant.logoUrl ? (
            <img src={tenant.logoUrl} alt={tenant.name} className="w-9 h-9 rounded-full object-cover bg-white flex-shrink-0" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 text-white font-bold text-lg">
              {tenant.name.charAt(0)}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-white font-bold text-base leading-tight truncate">{tenant.name}</h1>
            {tenant.tagline && <p className="text-white/70 text-xs truncate">{tenant.tagline}</p>}
          </div>
        </div>
        <button
          onClick={onCartClick}
          className="relative flex-shrink-0 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 transition-colors flex items-center justify-center ml-3"
          aria-label={`Cart — ${count} items`}
        >
          <span className="text-white text-xl">🛒</span>
          {count > 0 && (
            <span
              className="absolute -top-1 -right-1 min-w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center px-1"
              style={{ backgroundColor: tenant.secondaryColor, color: '#1a1a1a' }}
            >
              {count > 99 ? '99+' : count}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
