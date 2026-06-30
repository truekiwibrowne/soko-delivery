import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { isSlugAvailable, createTenant, createVendorAccount } from '../../services/tenantService'
import { AFRICAN_CURRENCIES } from '../../types'

type Step = 'identity' | 'brand' | 'contact'

export function VendorSetupPage() {
  const { user, refreshVendor } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const defaultName = ((location.state as { name?: string })?.name) ?? ''

  const [step, setStep] = useState<Step>('identity')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState(defaultName || (user?.email?.split('@')[0] ?? 'My Store'))
  const [slug, setSlug] = useState('')
  const [slugChecked, setSlugChecked] = useState(false)
  const [slugAvailable, setSlugAvailable] = useState(false)
  const [tagline, setTagline] = useState('')

  const [primaryColor, setPrimaryColor] = useState('#16a34a')
  const [secondaryColor, setSecondaryColor] = useState('#f59e0b')

  const [currency, setCurrency] = useState('KES')
  const [currencySymbol, setCurrencySymbol] = useState('KSh')
  const [whatsapp, setWhatsapp] = useState('')

  function deriveSlug(n: string) {
    return n.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 40)
  }

  async function checkSlug(val: string) {
    const s = deriveSlug(val)
    setSlug(s)
    setSlugChecked(false)
    if (!s) return
    const avail = await isSlugAvailable(s)
    setSlugAvailable(avail)
    setSlugChecked(true)
  }

  function handleCurrencyChange(code: string) {
    setCurrency(code)
    const found = AFRICAN_CURRENCIES.find((c) => c.code === code)
    setCurrencySymbol(found?.symbol ?? code)
  }

  async function handleFinish() {
    if (!user) return
    setSaving(true)
    setError('')
    try {
      const tenantId = await createTenant(user.uid, {
        name,
        slug,
        tagline,
        primaryColor,
        secondaryColor,
        currency,
        currencySymbol,
        whatsappNumber: whatsapp,
        logoUrl: '',
        bannerUrl: '',
        phone: '',
        address: '',
      })
      await createVendorAccount({
        uid: user.uid,
        tenantId,
        tenantName: name,
        role: 'owner',
        name: defaultName || user.email?.split('@')[0] || 'Owner',
        email: user.email ?? '',
      })
      await refreshVendor()
      navigate('/vendor/dashboard')
    } catch {
      setError('Could not create your store. Please try again.')
      setSaving(false)
    }
  }

  const FIELD = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent'

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900">Set up your store</h1>
          <div className="flex items-center justify-center gap-2 mt-3">
            {(['identity', 'brand', 'contact'] as Step[]).map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                  style={
                    s === step
                      ? { backgroundColor: '#16a34a', color: '#fff' }
                      : (['identity', 'brand'] as Step[]).indexOf(step) > i
                      ? { backgroundColor: '#bbf7d0', color: '#16a34a' }
                      : { backgroundColor: '#e5e7eb', color: '#9ca3af' }
                  }
                >
                  {i + 1}
                </div>
                {i < 2 && <div className="w-6 h-0.5 bg-gray-200" />}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-6 space-y-4">
          {step === 'identity' && (
            <>
              <h2 className="font-bold text-gray-900">Store identity</h2>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Store name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setSlugChecked(false) }}
                  onBlur={(e) => checkSlug(e.target.value)}
                  placeholder="Mama Mboga Nairobi"
                  className={FIELD}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Store URL slug *</label>
                <div className="relative">
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => { const s = deriveSlug(e.target.value); setSlug(s); setSlugChecked(false) }}
                    onBlur={() => checkSlug(slug)}
                    placeholder="mama-mboga-nairobi"
                    className={FIELD}
                  />
                  {slugChecked && (
                    <span className={`absolute right-3 top-3 text-xs font-medium ${slugAvailable ? 'text-green-600' : 'text-red-500'}`}>
                      {slugAvailable ? '✓ Available' : '✗ Taken'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">soko.app/store/{slug || '…'}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Tagline</label>
                <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Fresh groceries every day" className={FIELD} />
              </div>
              {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl px-3 py-2">{error}</p>}
              <button
                onClick={() => {
                  if (!slug || !slugAvailable) { setError('Choose a valid, available slug first'); return }
                  setError('')
                  setStep('brand')
                }}
                className="w-full py-3 rounded-xl bg-green-600 text-white font-bold text-sm"
              >
                Next →
              </button>
            </>
          )}

          {step === 'brand' && (
            <>
              <h2 className="font-bold text-gray-900">Brand colors</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Primary color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-12 h-12 rounded-xl border border-gray-200 cursor-pointer p-1" />
                    <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className={`${FIELD} flex-1`} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Accent color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-12 h-12 rounded-xl border border-gray-200 cursor-pointer p-1" />
                    <input type="text" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className={`${FIELD} flex-1`} />
                  </div>
                </div>
                <div className="rounded-xl p-4 text-center text-white font-bold text-sm" style={{ backgroundColor: primaryColor }}>
                  Preview: {name || 'Your Store'}
                  <span className="inline-block ml-2 px-2 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: secondaryColor, color: '#1a1a1a' }}>
                    New
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setStep('identity')} className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm">← Back</button>
                <button onClick={() => setStep('contact')} className="flex-1 py-3 rounded-xl bg-green-600 text-white font-bold text-sm">Next →</button>
              </div>
            </>
          )}

          {step === 'contact' && (
            <>
              <h2 className="font-bold text-gray-900">Currency & contact</h2>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Currency *</label>
                <select value={currency} onChange={(e) => handleCurrencyChange(e.target.value)} className={FIELD}>
                  {AFRICAN_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.name} ({c.symbol})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">WhatsApp number (optional)</label>
                <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+254700000000" className={FIELD} />
                <p className="text-xs text-gray-400 mt-1">Orders will be sent to this number</p>
              </div>
              {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl px-3 py-2">{error}</p>}
              <div className="flex gap-2">
                <button onClick={() => setStep('brand')} className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm">← Back</button>
                <button onClick={handleFinish} disabled={saving} className="flex-1 py-3 rounded-xl bg-green-600 text-white font-bold text-sm disabled:opacity-60">
                  {saving ? 'Creating…' : 'Launch Store'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
