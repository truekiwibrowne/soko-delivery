import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getTenantById, updateTenant, updateTenantSettings, getTenantSettings } from '../../services/tenantService'
import { uploadLogoImage } from '../../services/productService'
import type { TenantConfig, TenantSettings, PaymentMethod } from '../../types'
import { AFRICAN_CURRENCIES, PAYMENT_METHOD_LABELS } from '../../types'
import { Spinner } from '../../components/Spinner'

const ALL_PAYMENTS: PaymentMethod[] = ['cash', 'mpesa', 'mtn_momo', 'airtel_money', 'orange_money']
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const FIELD = 'w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500'

export function VendorSettingsPage() {
  const { vendor } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [tenant, setTenant] = useState<TenantConfig | null>(null)
  const [settings, setSettings] = useState<TenantSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saved, setSaved] = useState(false)

  // Tenant fields
  const [tenantName, setTenantName] = useState('')
  const [tagline, setTagline] = useState('')
  const [primaryColor, setPrimaryColor] = useState('#16a34a')
  const [secondaryColor, setSecondaryColor] = useState('#f59e0b')
  const [currency, setCurrency] = useState('KES')
  const [currencySymbol, setCurrencySymbol] = useState('KSh')
  const [whatsapp, setWhatsapp] = useState('')
  const [logoUrl, setLogoUrl] = useState('')

  // Settings fields
  const [deliveryFee, setDeliveryFee] = useState('50')
  const [minimumOrder, setMinimumOrder] = useState('200')
  const [estimatedTime, setEstimatedTime] = useState('45')
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(['cash'])
  const [openingHours, setOpeningHours] = useState<TenantSettings['openingHours']>({})

  useEffect(() => {
    if (!vendor) return
    Promise.all([getTenantById(vendor.tenantId), getTenantSettings(vendor.tenantId)]).then(([t, s]) => {
      if (t) {
        setTenant(t)
        setTenantName(t.name)
        setTagline(t.tagline)
        setPrimaryColor(t.primaryColor)
        setSecondaryColor(t.secondaryColor)
        setCurrency(t.currency)
        setCurrencySymbol(t.currencySymbol)
        setWhatsapp(t.whatsappNumber)
        setLogoUrl(t.logoUrl)
      }
      if (s) {
        setSettings(s)
        setDeliveryFee(String(s.deliveryFee))
        setMinimumOrder(String(s.minimumOrder))
        setEstimatedTime(String(s.estimatedDeliveryTime))
        setPaymentMethods(s.paymentMethods ?? ['cash'])
        setOpeningHours(s.openingHours ?? {})
      }
      setLoading(false)
    })
  }, [vendor])

  function handleCurrencyChange(code: string) {
    setCurrency(code)
    const found = AFRICAN_CURRENCIES.find((c) => c.code === code)
    setCurrencySymbol(found?.symbol ?? code)
  }

  function togglePayment(method: PaymentMethod) {
    setPaymentMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method]
    )
  }

  function toggleDayClosed(day: string) {
    setOpeningHours((h) => ({
      ...h,
      [day]: { ...(h[day] ?? { open: '08:00', close: '20:00', closed: false }), closed: !h[day]?.closed },
    }))
  }

  function setDayTime(day: string, field: 'open' | 'close', value: string) {
    setOpeningHours((h) => ({
      ...h,
      [day]: { ...(h[day] ?? { open: '08:00', close: '20:00', closed: false }), [field]: value },
    }))
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !vendor) return
    setUploading(true)
    try {
      const url = await uploadLogoImage(vendor.tenantId, file)
      setLogoUrl(url)
    } finally {
      setUploading(false)
    }
  }

  async function handleSave() {
    if (!vendor || !tenant) return
    setSaving(true)
    try {
      await updateTenant(tenant.id, {
        name: tenantName,
        tagline,
        primaryColor,
        secondaryColor,
        currency,
        currencySymbol,
        whatsappNumber: whatsapp,
        logoUrl,
      })
      await updateTenantSettings(vendor.tenantId, {
        deliveryFee: Number(deliveryFee) || 0,
        minimumOrder: Number(minimumOrder) || 0,
        estimatedDeliveryTime: Number(estimatedTime) || 45,
        paymentMethods,
        openingHours,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } finally {
      setSaving(false)
    }
  }

  if (!vendor || loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>
  if (!tenant || !settings) return null

  const pc = primaryColor

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 shadow-sm" style={{ backgroundColor: pc }}>
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => navigate('/vendor/dashboard')} className="text-white/80 text-sm font-medium">← Orders</button>
          <h1 className="text-white font-bold text-base">Settings</h1>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-3 py-1.5 rounded-lg bg-white text-xs font-bold disabled:opacity-60"
            style={{ color: pc }}
          >
            {saving ? '…' : saved ? '✓ Saved' : 'Save'}
          </button>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Branding */}
        <section className="bg-white rounded-2xl p-5 space-y-4 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900">Branding</h2>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Store name</label>
            <input type="text" value={tenantName} onChange={(e) => setTenantName(e.target.value)} className={FIELD} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Tagline</label>
            <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className={FIELD} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Primary color</label>
              <div className="flex gap-2">
                <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-1 flex-shrink-0" />
                <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className={`${FIELD} flex-1`} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Accent color</label>
              <div className="flex gap-2">
                <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer p-1 flex-shrink-0" />
                <input type="text" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className={`${FIELD} flex-1`} />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Logo</label>
            {logoUrl && <img src={logoUrl} alt="logo" className="w-16 h-16 rounded-xl object-cover mb-2 border border-gray-100" />}
            <input type="file" accept="image/*" ref={fileRef} onChange={handleLogoUpload} className="hidden" />
            <button onClick={() => fileRef.current?.click()} disabled={uploading} className="px-4 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium">
              {uploading ? 'Uploading…' : 'Change logo'}
            </button>
          </div>
        </section>

        {/* Delivery */}
        <section className="bg-white rounded-2xl p-5 space-y-4 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900">Delivery & Orders</h2>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Currency</label>
            <select value={currency} onChange={(e) => handleCurrencyChange(e.target.value)} className={FIELD}>
              {AFRICAN_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.name} ({c.symbol})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Delivery fee ({currencySymbol})</label>
              <input type="number" value={deliveryFee} onChange={(e) => setDeliveryFee(e.target.value)} className={FIELD} min="0" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Min. order ({currencySymbol})</label>
              <input type="number" value={minimumOrder} onChange={(e) => setMinimumOrder(e.target.value)} className={FIELD} min="0" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Estimated delivery (minutes)</label>
            <input type="number" value={estimatedTime} onChange={(e) => setEstimatedTime(e.target.value)} className={FIELD} min="1" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">WhatsApp number</label>
            <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+254700000000" className={FIELD} />
          </div>
        </section>

        {/* Payment methods */}
        <section className="bg-white rounded-2xl p-5 space-y-3 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900">Payment Methods</h2>
          {ALL_PAYMENTS.map((method) => (
            <label key={method} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={paymentMethods.includes(method)}
                onChange={() => togglePayment(method)}
                className="w-4 h-4 rounded"
              />
              <span className="text-sm text-gray-700">{PAYMENT_METHOD_LABELS[method]}</span>
            </label>
          ))}
        </section>

        {/* Opening hours */}
        <section className="bg-white rounded-2xl p-5 space-y-3 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900">Opening Hours</h2>
          {DAYS.map((day) => {
            const h = openingHours[day] ?? { open: '08:00', close: '20:00', closed: false }
            return (
              <div key={day} className="flex items-center gap-3">
                <span className="w-24 text-sm text-gray-700 capitalize">{day.slice(0, 3)}</span>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={!h.closed} onChange={() => toggleDayClosed(day)} className="w-4 h-4 rounded" />
                  <span className="text-xs text-gray-500">Open</span>
                </label>
                {!h.closed && (
                  <>
                    <input
                      type="time"
                      value={h.open}
                      onChange={(e) => setDayTime(day, 'open', e.target.value)}
                      className="px-2 py-1 rounded-lg border border-gray-200 text-xs flex-1"
                    />
                    <span className="text-xs text-gray-400">–</span>
                    <input
                      type="time"
                      value={h.close}
                      onChange={(e) => setDayTime(day, 'close', e.target.value)}
                      className="px-2 py-1 rounded-lg border border-gray-200 text-xs flex-1"
                    />
                  </>
                )}
                {h.closed && <span className="text-xs text-gray-400 italic">Closed</span>}
              </div>
            )
          })}
        </section>
      </div>
    </div>
  )
}
