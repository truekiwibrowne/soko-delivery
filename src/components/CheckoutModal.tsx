import { useState } from 'react'
import type { TenantConfig, TenantSettings, PaymentMethod } from '../types'
import { PAYMENT_METHOD_LABELS } from '../types'
import { useCart } from '../contexts/CartContext'
import { placeOrder, buildWhatsAppMessage } from '../services/orderService'

interface Props {
  open: boolean
  onClose: () => void
  tenant: TenantConfig
  settings: TenantSettings
  onOrderPlaced: (orderId: string, orderNumber: string) => void
}

const FIELD = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:border-transparent'

export function CheckoutModal({ open, onClose, tenant, settings, onOrderPlaced }: Props) {
  const { items, total, clearCart } = useCart()
  const [step, setStep] = useState<'form' | 'confirm'>('form')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')

  const grandTotal = total + settings.deliveryFee
  const availablePayments = settings.paymentMethods ?? ['cash']

  function validate() {
    if (!name.trim()) return 'Please enter your name'
    if (!phone.trim()) return 'Please enter your phone number'
    return ''
  }

  function handleReview() {
    const err = validate()
    if (err) { setError(err); return }
    setError('')
    setStep('confirm')
  }

  async function handlePlace() {
    setLoading(true)
    setError('')
    try {
      const customer = { name, phone, address, notes }
      const order = await placeOrder(tenant.id, items, customer, paymentMethod, settings.deliveryFee)

      if (tenant.whatsappNumber) {
        const msg = buildWhatsAppMessage(order, tenant.name, tenant.currencySymbol)
        window.open(
          `https://wa.me/${tenant.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`,
          '_blank'
        )
      }

      clearCart()
      onOrderPlaced(order.id, order.orderNumber)
    } catch {
      setError('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleClose() {
    setStep('form')
    setError('')
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-0 sm:px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} aria-hidden />
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <h2 className="font-bold text-lg text-gray-900">
            {step === 'form' ? 'Your Details' : 'Confirm Order'}
          </h2>
          <button onClick={handleClose} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {step === 'form' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Full name *</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={FIELD} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Phone number *</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+254 700 000 000" className={FIELD} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Delivery address</label>
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, area or landmark" className={FIELD} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">Order notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Allergies, special requests…" rows={2} className={`${FIELD} resize-none`} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">Payment method</label>
                <div className="grid grid-cols-2 gap-2">
                  {availablePayments.map((method) => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className="px-3 py-2.5 rounded-xl border-2 text-sm font-medium text-left transition-all"
                      style={
                        paymentMethod === method
                          ? { borderColor: tenant.primaryColor, backgroundColor: tenant.primaryColor + '18', color: tenant.primaryColor }
                          : { borderColor: '#e5e7eb', color: '#374151' }
                      }
                    >
                      {PAYMENT_METHOD_LABELS[method]}
                    </button>
                  ))}
                </div>
              </div>
              {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl px-3 py-2">{error}</p>}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Name</span><span className="font-medium">{name}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Phone</span><span className="font-medium">{phone}</span></div>
                {address && <div className="flex justify-between text-sm"><span className="text-gray-500">Address</span><span className="font-medium text-right max-w-[60%]">{address}</span></div>}
                <div className="flex justify-between text-sm"><span className="text-gray-500">Payment</span><span className="font-medium">{PAYMENT_METHOD_LABELS[paymentMethod]}</span></div>
              </div>
              <div className="space-y-1.5">
                {items.map(({ product, quantity }) => (
                  <div key={product.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{product.name} × {quantity}</span>
                    <span className="font-medium">{tenant.currencySymbol} {(product.price * quantity).toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t border-gray-100 pt-1.5 flex justify-between text-sm text-gray-500">
                  <span>Delivery</span><span>{tenant.currencySymbol} {settings.deliveryFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span><span>{tenant.currencySymbol} {grandTotal.toLocaleString()}</span>
                </div>
              </div>
              {tenant.whatsappNumber && (
                <p className="text-xs text-gray-400 text-center">WhatsApp will open to send your order to the vendor.</p>
              )}
              {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl px-3 py-2">{error}</p>}
            </div>
          )}
        </div>

        <div className="px-5 pb-6 pt-4 border-t border-gray-100 flex-shrink-0 space-y-2">
          {step === 'form' ? (
            <button
              onClick={handleReview}
              className="w-full py-4 rounded-2xl text-white font-bold text-base transition-all active:scale-95"
              style={{ backgroundColor: tenant.primaryColor }}
            >
              Review Order — {tenant.currencySymbol} {grandTotal.toLocaleString()}
            </button>
          ) : (
            <>
              <button
                onClick={handlePlace}
                disabled={loading}
                className="w-full py-4 rounded-2xl text-white font-bold text-base transition-all active:scale-95 disabled:opacity-60"
                style={{ backgroundColor: tenant.primaryColor }}
              >
                {loading ? 'Placing order…' : 'Place Order'}
              </button>
              <button onClick={() => setStep('form')} className="w-full py-3 rounded-2xl text-gray-600 font-medium text-sm bg-gray-100">
                Back
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
