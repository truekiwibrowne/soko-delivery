import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function TenantSelectorPage() {
  const [slug, setSlug] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function handleGo(e: React.FormEvent) {
    e.preventDefault()
    const clean = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '')
    if (!clean) { setError('Enter a store name'); return }
    navigate(`/store/${clean}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-green-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-4xl">🛒</span>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900">Soko</h1>
            <p className="text-gray-500 mt-1 text-sm">Local delivery for everyone</p>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-6 space-y-4">
            <h2 className="font-bold text-gray-900 text-lg">Find a store</h2>
            <form onSubmit={handleGo} className="space-y-3">
              <input
                type="text"
                value={slug}
                onChange={(e) => { setSlug(e.target.value); setError('') }}
                placeholder="e.g. mama-mboga-nairobi"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                autoCapitalize="none"
                autoCorrect="off"
              />
              {error && <p className="text-red-600 text-xs">{error}</p>}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-green-600 text-white font-bold text-sm active:scale-95 transition-all"
              >
                Open Store
              </button>
            </form>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">Own a business?</p>
            <button
              onClick={() => navigate('/vendor')}
              className="mt-1 text-green-700 font-semibold text-sm underline underline-offset-2"
            >
              Set up your store →
            </button>
          </div>
        </div>
      </div>
      <p className="text-center text-xs text-gray-400 pb-6">Powered by Soko Delivery</p>
    </div>
  )
}
