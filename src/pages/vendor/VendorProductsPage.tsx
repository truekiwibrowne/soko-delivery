import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getTenantById } from '../../services/tenantService'
import { getAllProducts, createProduct, updateProduct, deleteProduct, uploadProductImage } from '../../services/productService'
import { getAllCategories, createCategory } from '../../services/categoryService'
import type { Product, Category, TenantConfig } from '../../types'
import { Spinner } from '../../components/Spinner'

interface ProductForm {
  name: string
  description: string
  price: string
  categoryId: string
  preparationTime: string
  available: boolean
  imageUrl: string
}

const EMPTY_FORM: ProductForm = { name: '', description: '', price: '', categoryId: '', preparationTime: '20', available: true, imageUrl: '' }

export function VendorProductsPage() {
  const { vendor } = useAuth()
  const navigate = useNavigate()

  const [tenant, setTenant] = useState<TenantConfig | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  const [editing, setEditing] = useState<Product | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [newCatName, setNewCatName] = useState('')
  const [showCatForm, setShowCatForm] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!vendor) return
    getTenantById(vendor.tenantId).then(setTenant)
    Promise.all([getAllProducts(vendor.tenantId), getAllCategories(vendor.tenantId)]).then(([prods, cats]) => {
      setProducts(prods)
      setCategories(cats)
      setLoading(false)
    })
  }, [vendor])

  function openAdd() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({
      name: p.name,
      description: p.description ?? '',
      price: String(p.price),
      categoryId: p.categoryId ?? '',
      preparationTime: String(p.preparationTime ?? 20),
      available: p.available,
      imageUrl: p.imageUrl ?? '',
    })
    setShowForm(true)
  }

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !vendor) return
    setUploading(true)
    try {
      const url = await uploadProductImage(vendor.tenantId, editing?.id ?? 'new', file)
      setForm((f) => ({ ...f, imageUrl: url }))
    } finally {
      setUploading(false)
    }
  }

  async function handleSave() {
    if (!vendor || !form.name || !form.price) return
    setSaving(true)
    try {
      const data: Omit<Product, 'id'> = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        categoryId: form.categoryId,
        preparationTime: Number(form.preparationTime) || 20,
        available: form.available,
        imageUrl: form.imageUrl,
        sortOrder: editing?.sortOrder ?? products.length,
      }
      if (editing) {
        await updateProduct(vendor.tenantId, editing.id, data)
        setProducts((ps) => ps.map((p) => (p.id === editing.id ? { id: editing.id, ...data } : p)))
      } else {
        const id = await createProduct(vendor.tenantId, data)
        setProducts((ps) => [...ps, { id, ...data }])
      }
      setShowForm(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!vendor || !confirm('Delete this product?')) return
    await deleteProduct(vendor.tenantId, id)
    setProducts((ps) => ps.filter((p) => p.id !== id))
  }

  async function handleToggleAvailable(p: Product) {
    if (!vendor) return
    await updateProduct(vendor.tenantId, p.id, { available: !p.available })
    setProducts((ps) => ps.map((x) => (x.id === p.id ? { ...x, available: !x.available } : x)))
  }

  async function handleAddCategory() {
    if (!vendor || !newCatName.trim()) return
    const id = await createCategory(vendor.tenantId, { name: newCatName.trim(), icon: '🛍️', sortOrder: categories.length, active: true })
    setCategories((cs) => [...cs, { id, name: newCatName.trim(), icon: '🛍️', sortOrder: cs.length, active: true }])
    setNewCatName('')
    setShowCatForm(false)
  }

  const FIELD = 'w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500'
  const primaryColor = tenant?.primaryColor ?? '#16a34a'
  const sym = tenant?.currencySymbol ?? ''

  if (!vendor) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 shadow-sm" style={{ backgroundColor: primaryColor }}>
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => navigate('/vendor/dashboard')} className="text-white/80 text-sm font-medium">← Orders</button>
          <h1 className="text-white font-bold text-base">Products</h1>
          <button onClick={openAdd} className="px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-medium">+ Add</button>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-4">
        {/* Category quick-add */}
        <div className="mb-4 flex items-center gap-2">
          <div className="flex gap-2 overflow-x-auto pb-1 flex-1">
            {categories.map((c) => (
              <span key={c.id} className="flex-shrink-0 px-3 py-1 rounded-full bg-white border border-gray-200 text-xs text-gray-600 font-medium">
                {c.icon} {c.name}
              </span>
            ))}
          </div>
          <button onClick={() => setShowCatForm((v) => !v)} className="flex-shrink-0 px-3 py-1 rounded-full bg-gray-100 text-xs text-gray-600 font-medium whitespace-nowrap">
            + Category
          </button>
        </div>

        {showCatForm && (
          <div className="mb-4 flex gap-2">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Category name"
              className={FIELD}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
            />
            <button onClick={handleAddCategory} className="px-4 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: primaryColor }}>
              Add
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🍽️</p>
            <p className="font-medium">No products yet</p>
            <button onClick={openAdd} className="mt-3 px-5 py-2 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: primaryColor }}>
              Add your first product
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border border-gray-100 p-3 flex items-center gap-3">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-2xl flex-shrink-0">🍽️</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{p.name}</p>
                  <p className="text-gray-500 text-xs">{sym} {p.price.toLocaleString()}</p>
                  <span className={`text-xs font-medium ${p.available ? 'text-green-600' : 'text-gray-400'}`}>
                    {p.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleToggleAvailable(p)}
                    className="px-2 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-600"
                  >
                    {p.available ? 'Hide' : 'Show'}
                  </button>
                  <button onClick={() => openEdit(p)} className="px-2 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-600">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="px-2 py-1 rounded-lg text-xs font-medium bg-red-50 text-red-600">Del</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product form drawer */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-0 sm:px-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowForm(false)} aria-hidden />
          <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">{editing ? 'Edit Product' : 'New Product'}</h2>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 text-sm">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Name *</label>
                <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={FIELD} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} className={`${FIELD} resize-none`} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Price ({sym}) *</label>
                  <input type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className={FIELD} min="0" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Prep time (min)</label>
                  <input type="number" value={form.preparationTime} onChange={(e) => setForm((f) => ({ ...f, preparationTime: e.target.value }))} className={FIELD} min="0" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
                <select value={form.categoryId} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))} className={FIELD}>
                  <option value="">— None —</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Image</label>
                {form.imageUrl && <img src={form.imageUrl} alt="preview" className="w-20 h-20 rounded-xl object-cover mb-2" />}
                <input type="file" accept="image/*" ref={fileRef} onChange={handleImagePick} className="hidden" />
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="px-4 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium"
                >
                  {uploading ? 'Uploading…' : 'Choose image'}
                </button>
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.available} onChange={(e) => setForm((f) => ({ ...f, available: e.target.checked }))} className="w-4 h-4 rounded" />
                <span className="text-sm text-gray-700">Available for ordering</span>
              </label>
            </div>
            <div className="px-5 pb-6 pt-4 border-t border-gray-100">
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.price}
                className="w-full py-3.5 rounded-xl text-white font-bold text-sm disabled:opacity-60"
                style={{ backgroundColor: primaryColor }}
              >
                {saving ? 'Saving…' : editing ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
