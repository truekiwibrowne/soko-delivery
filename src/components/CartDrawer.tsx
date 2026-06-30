import { useEffect } from 'react'
import { useCart } from '../contexts/CartContext'
import type { TenantConfig, TenantSettings } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  onCheckout: () => void
  tenant: TenantConfig
  settings: TenantSettings
}

export function CartDrawer({ open, onClose, onCheckout, tenant, settings }: Props) {
  const { items, total, updateQuantity, removeItem, count } = useCart()

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const belowMinimum = total < settings.minimumOrder
  const grandTotal   = total + settings.deliveryFee

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" onClick={onClose} aria-hidden />}
      <div className={`fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-bold text-lg text-gray-900">
            Your Cart {count > 0 && <span className="text-gray-400 font-normal text-base">({count})</span>}
          </h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">✕</button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <span className="text-6xl mb-4">🛒</span>
            <p className="text-gray-700 font-semibold">Your cart is empty</p>
            <p className="text-gray-400 text-sm mt-1">Add items from the menu to get started</p>
            <button onClick={onClose} className="mt-6 px-6 py-2.5 rounded-full text-white font-medium" style={{ backgroundColor: tenant.primaryColor }}>
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3">
                  {product.imageUrl && (
                    <img src={product.imageUrl} alt={product.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{product.name}</p>
                    <p className="text-gray-500 text-sm">{tenant.currencySymbol} {product.price.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => quantity === 1 ? removeItem(product.id) : updateQuantity(product.id, quantity - 1)}
                      className="w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-base"
                      style={{ borderColor: tenant.primaryColor, color: tenant.primaryColor }}
                    >−</button>
                    <span className="w-5 text-center font-semibold text-sm">{quantity}</span>
                    <button
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-base"
                      style={{ backgroundColor: tenant.primaryColor }}
                    >+</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 px-5 pt-4 pb-6 space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{tenant.currencySymbol} {total.toLocaleString()}</span></div>
                <div className="flex justify-between text-gray-600"><span>Delivery fee</span><span>{tenant.currencySymbol} {settings.deliveryFee.toLocaleString()}</span></div>
                <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t border-gray-100">
                  <span>Total</span><span>{tenant.currencySymbol} {grandTotal.toLocaleString()}</span>
                </div>
              </div>
              {belowMinimum && (
                <p className="text-amber-700 bg-amber-50 rounded-xl px-3 py-2 text-xs text-center">
                  Minimum order: {tenant.currencySymbol} {settings.minimumOrder.toLocaleString()}. Add {tenant.currencySymbol} {(settings.minimumOrder - total).toLocaleString()} more.
                </p>
              )}
              <button
                onClick={onCheckout}
                disabled={belowMinimum}
                className="w-full py-4 rounded-2xl text-white font-bold text-base transition-all active:scale-95 disabled:opacity-50"
                style={{ backgroundColor: tenant.primaryColor }}
              >
                {belowMinimum ? 'Add more items' : `Checkout — ${tenant.currencySymbol} ${grandTotal.toLocaleString()}`}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
