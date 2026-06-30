import { useCart } from '../contexts/CartContext'
import type { Product, TenantConfig } from '../types'

interface Props { product: Product; tenant: TenantConfig }

export function ProductCard({ product, tenant }: Props) {
  const { items, addItem, updateQuantity, removeItem } = useCart()
  const quantity = items.find((i) => i.product.id === product.id)?.quantity ?? 0

  return (
    <div className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col ${!product.available ? 'opacity-60' : ''}`}>
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">🍽️</div>
        )}
        {!product.available && (
          <div className="absolute inset-0 bg-gray-900/50 flex items-center justify-center">
            <span className="text-white text-xs font-semibold bg-gray-900/70 px-2 py-1 rounded-full">Unavailable</span>
          </div>
        )}
        {product.preparationTime > 0 && product.available && (
          <span className="absolute top-2 right-2 bg-white/90 text-gray-700 text-xs font-medium px-2 py-0.5 rounded-full">
            ⏱ {product.preparationTime}m
          </span>
        )}
      </div>
      <div className="p-3 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">{product.name}</h3>
        {product.description && <p className="text-gray-500 text-xs mt-1 line-clamp-2">{product.description}</p>}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="font-bold text-gray-900 text-base">
            {tenant.currencySymbol} {product.price.toLocaleString()}
          </span>
          {!product.available ? (
            <span className="text-xs text-gray-400">Sold out</span>
          ) : quantity === 0 ? (
            <button
              onClick={() => addItem(product)}
              className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-sm transition-transform active:scale-95"
              style={{ backgroundColor: tenant.primaryColor }}
            >+</button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => quantity === 1 ? removeItem(product.id) : updateQuantity(product.id, quantity - 1)}
                className="w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-lg"
                style={{ borderColor: tenant.primaryColor, color: tenant.primaryColor }}
              >−</button>
              <span className="w-5 text-center font-semibold text-sm">{quantity}</span>
              <button
                onClick={() => addItem(product)}
                className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-lg active:scale-95"
                style={{ backgroundColor: tenant.primaryColor }}
              >+</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
