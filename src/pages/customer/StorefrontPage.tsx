import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTenant } from '../../contexts/TenantContext'
import { CartProvider } from '../../contexts/CartContext'
import { getProducts } from '../../services/productService'
import { getCategories } from '../../services/categoryService'
import type { Product, Category } from '../../types'
import { TenantHeader } from '../../components/TenantHeader'
import { CategoryFilter } from '../../components/CategoryFilter'
import { ProductCard } from '../../components/ProductCard'
import { CartDrawer } from '../../components/CartDrawer'
import { CheckoutModal } from '../../components/CheckoutModal'
import { Spinner } from '../../components/Spinner'

function StorefrontInner() {
  const { tenant, settings, error } = useTenant()
  const navigate = useNavigate()

  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  useEffect(() => {
    if (!tenant) return
    setLoading(true)
    setLoadError(false)
    Promise.all([getProducts(tenant.id), getCategories(tenant.id)])
      .then(([prods, cats]) => {
        setProducts(prods)
        setCategories(cats)
      })
      .catch((e) => {
        console.error(e)
        setLoadError(true)
      })
      .finally(() => setLoading(false))
  }, [tenant])

  const filtered = useMemo(() => {
    let list = products
    if (selectedCategory) list = list.filter((p) => p.categoryId === selectedCategory)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
    }
    return list
  }, [products, selectedCategory, search])

  function handleOrderPlaced(orderId: string) {
    setCheckoutOpen(false)
    navigate(`/store/${tenant!.slug}/order/${orderId}`)
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center text-gray-500">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="font-medium">{error}</p>
      </div>
    )
  }

  if (!tenant || !settings) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>

  const isOpen = (() => {
    if (!settings.openingHours) return true
    const now = new Date()
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    const today = settings.openingHours[days[now.getDay()]]
    if (!today || today.closed) return false
    const [oh, om] = today.open.split(':').map(Number)
    const [ch, cm] = today.close.split(':').map(Number)
    const mins = now.getHours() * 60 + now.getMinutes()
    return mins >= oh * 60 + om && mins <= ch * 60 + cm
  })()

  return (
    <div className="min-h-screen bg-gray-50">
      <TenantHeader tenant={tenant} onCartClick={() => setCartOpen(true)} />

      {!isOpen && (
        <div className="bg-amber-50 border-b border-amber-100 px-4 py-2 text-center text-amber-800 text-xs font-medium">
          This store is currently closed. Orders may still be accepted.
        </div>
      )}

      <CategoryFilter categories={categories} selected={selectedCategory} onSelect={setSelectedCategory} tenant={tenant} />

      <div className="max-w-2xl mx-auto px-3 py-4">
        <div className="mb-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:border-transparent"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : loadError ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">⚠️</p>
            <p className="font-medium">Failed to load products. Please try again later.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-medium">No products found</p>
            {(search || selectedCategory) && (
              <button onClick={() => { setSearch(''); setSelectedCategory(null) }} className="mt-2 text-sm underline">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} tenant={tenant} />
            ))}
          </div>
        )}
      </div>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => { setCartOpen(false); setCheckoutOpen(true) }}
        tenant={tenant}
        settings={settings}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        tenant={tenant}
        settings={settings}
        onOrderPlaced={(orderId) => handleOrderPlaced(orderId)}
      />
    </div>
  )
}

export function StorefrontPage() {
  const { tenant, error } = useTenant()
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center text-gray-500">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="font-medium">{error}</p>
      </div>
    )
  }
  if (!tenant) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>
  return (
    <CartProvider tenantSlug={tenant.slug}>
      <StorefrontInner />
    </CartProvider>
  )
}
