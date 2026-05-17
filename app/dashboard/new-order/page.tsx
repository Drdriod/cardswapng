'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { CARD_TYPES, DENOMINATIONS, WALLET_NETWORKS } from '@/lib/constants'

type Step = 1 | 2 | 3 | 4

interface Rates { [key: string]: number }

export default function NewOrderPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(1)
  const [rates, setRates] = useState<Rates>({})
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    cardType: '',
    denomination: 0,
    cardCode: '',
    cardPin: '',
    walletAddress: '',
    walletNetwork: 'TRC20',
  })

  useEffect(() => {
    setLoading(true)
    fetch('/api/admin/rates').then(r => r.json()).then(d => {
      if (d.success) {
        const rateMap: Rates = {}
        d.data.forEach((r: { cardType: string; rate: number }) => { rateMap[r.cardType] = r.rate })
        setRates(rateMap)
      }
      setLoading(false)
    })
  }, [])

  const selectedCard = CARD_TYPES.find(c => c.id === form.cardType)
  const rate = form.cardType ? (rates[form.cardType] ?? 0.78) : 0
  const usdtAmount = form.denomination > 0 ? (form.denomination * rate).toFixed(2) : '0.00'

  const set = (k: string, v: string | number) => setForm(p => ({ ...p, [k]: v }))

  const submit = async () => {
    setSubmitting(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, denomination: Number(form.denomination) }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      toast.success('Order submitted! We\'ll verify your card shortly.')
      router.push(`/dashboard/orders/${data.data.id}`)
    } catch { toast.error('Something went wrong') }
    finally { setSubmitting(false) }
  }

  const steps = ['Select Card', 'Card Details', 'Wallet', 'Confirm']

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-up">
        <h1 className="text-3xl font-black mb-1">New Conversion</h1>
        <p style={{ color: '#5a7a68' }}>Convert your gift card to USDT in minutes</p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2 mb-8 animate-fade-up delay-100">
        {steps.map((label, i) => {
          const n = i + 1
          const active = step === n
          const done = step > n
          return (
            <div key={label} className="flex items-center gap-2 flex-1">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all duration-300 flex-shrink-0" style={{ background: done ? '#00e87a' : active ? 'rgba(0,232,122,0.15)' : '#1c2e22', color: done ? '#000' : active ? '#00e87a' : '#5a7a68', border: active ? '1.5px solid #00e87a' : '1.5px solid transparent' }}>
                  {done ? '✓' : n}
                </div>
                <span className="text-xs font-bold hidden sm:block" style={{ color: active ? '#e2ede8' : '#5a7a68' }}>{label}</span>
              </div>
              {i < steps.length - 1 && <div className="flex-1 h-px" style={{ background: done ? '#00e87a' : '#1c2e22' }} />}
            </div>
          )
        })}
      </div>

      {/* Step 1 — Select Card */}
      {step === 1 && (
        <div className="animate-fade-up space-y-6">
          <div>
            <h2 className="text-lg font-black mb-4">Choose gift card type</h2>
            {loading ? (
              <div className="grid grid-cols-2 gap-3">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CARD_TYPES.map(card => (
                  <button key={card.id} onClick={() => set('cardType', card.id)} className="p-4 rounded-2xl text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]" style={{ background: form.cardType === card.id ? 'rgba(0,232,122,0.08)' : '#0f1612', border: `1.5px solid ${form.cardType === card.id ? '#00e87a' : '#1c2e22'}` }}>
                    <div className="text-2xl mb-2">{card.icon}</div>
                    <div className="font-bold text-sm">{card.label}</div>
                    <div className="text-xs mt-1 font-bold" style={{ color: '#00e87a' }}>{Math.round((rates[card.id] ?? 0.78) * 100)}% rate</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {form.cardType && (
            <div>
              <h2 className="text-lg font-black mb-4">Select denomination (USD)</h2>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {DENOMINATIONS.map(d => (
                  <button key={d} onClick={() => set('denomination', d)} className="py-3 rounded-xl font-black text-sm transition-all duration-200" style={{ background: form.denomination === d ? '#00e87a' : '#0f1612', color: form.denomination === d ? '#000' : '#e2ede8', border: `1.5px solid ${form.denomination === d ? '#00e87a' : '#1c2e22'}` }}>
                    ${d}
                  </button>
                ))}
              </div>
            </div>
          )}

          {form.denomination > 0 && (
            <div className="p-5 rounded-2xl" style={{ background: 'rgba(0,232,122,0.06)', border: '1px solid rgba(0,232,122,0.2)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#5a7a68' }}>You will receive</div>
                  <div className="text-3xl font-black" style={{ color: '#00e87a' }}>{usdtAmount} <span className="text-lg">USDT</span></div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#5a7a68' }}>Rate</div>
                  <div className="text-lg font-black">{(rate * 100).toFixed(0)}%</div>
                </div>
              </div>
            </div>
          )}

          <button disabled={!form.cardType || !form.denomination} onClick={() => setStep(2)} className="w-full py-4 rounded-xl font-black text-base transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.99]" style={{ background: '#00e87a', color: '#000' }}>
            Continue →
          </button>
        </div>
      )}

      {/* Step 2 — Card Details */}
      {step === 2 && (
        <div className="animate-fade-up space-y-5">
          <h2 className="text-lg font-black">Enter card details</h2>

          <div className="p-4 rounded-2xl flex items-center gap-3" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
            <span className="text-2xl">{selectedCard?.icon}</span>
            <div>
              <div className="font-bold">{selectedCard?.label} · ${form.denomination}</div>
              <div className="text-xs" style={{ color: '#5a7a68' }}>Rate: {(rate * 100).toFixed(0)}% → <span style={{ color: '#00e87a' }}>{usdtAmount} USDT</span></div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Card Code / Gift Card Number *</label>
            <input className="input-field mono" placeholder="XXXX-XXXX-XXXX-XXXX" value={form.cardCode} onChange={e => set('cardCode', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>PIN / Security Code (if applicable)</label>
            <input className="input-field mono" placeholder="Optional — enter if card has a PIN" value={form.cardPin} onChange={e => set('cardPin', e.target.value)} />
          </div>

          <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(240,192,64,0.06)', border: '1px solid rgba(240,192,64,0.2)', color: '#f0c040' }}>
            ⚠️ Double-check your card code. Incorrect codes will result in rejection.
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="px-6 py-4 rounded-xl font-bold transition-all hover:opacity-80" style={{ background: '#0f1612', border: '1px solid #1c2e22', color: '#5a7a68' }}>← Back</button>
            <button disabled={form.cardCode.length < 4} onClick={() => setStep(3)} className="flex-1 py-4 rounded-xl font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90" style={{ background: '#00e87a', color: '#000' }}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Wallet */}
      {step === 3 && (
        <div className="animate-fade-up space-y-5">
          <h2 className="text-lg font-black">Where to send your USDT</h2>

          <div>
            <label className="block text-xs font-bold mb-3 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Select Network</label>
            <div className="space-y-2">
              {WALLET_NETWORKS.map(net => (
                <button key={net.id} onClick={() => set('walletNetwork', net.id)} className="w-full p-4 rounded-xl text-left transition-all duration-200" style={{ background: form.walletNetwork === net.id ? 'rgba(0,232,122,0.08)' : '#0f1612', border: `1.5px solid ${form.walletNetwork === net.id ? '#00e87a' : '#1c2e22'}` }}>
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-sm">{net.label}</div>
                    {form.walletNetwork === net.id && <div className="text-xs font-black" style={{ color: '#00e87a' }}>✓ Selected</div>}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: '#5a7a68' }}>{net.note}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Your USDT Wallet Address</label>
            <textarea className="input-field mono resize-none" style={{ height: 80 }} placeholder={`Paste your ${WALLET_NETWORKS.find(n => n.id === form.walletNetwork)?.label} USDT wallet address`} value={form.walletAddress} onChange={e => set('walletAddress', e.target.value)} />
          </div>

          <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(84,160,255,0.06)', border: '1px solid rgba(84,160,255,0.2)', color: '#54a0ff' }}>
            ℹ️ Ensure your wallet address matches the selected network. Sending to the wrong network may result in permanent loss.
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="px-6 py-4 rounded-xl font-bold transition-all hover:opacity-80" style={{ background: '#0f1612', border: '1px solid #1c2e22', color: '#5a7a68' }}>← Back</button>
            <button disabled={form.walletAddress.length < 20} onClick={() => setStep(4)} className="flex-1 py-4 rounded-xl font-black transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90" style={{ background: '#00e87a', color: '#000' }}>
              Review Order →
            </button>
          </div>
        </div>
      )}

      {/* Step 4 — Confirm */}
      {step === 4 && (
        <div className="animate-fade-up space-y-5">
          <h2 className="text-lg font-black">Review & Confirm</h2>

          <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid #1c2e22' }}>
            {[
              { label: 'Card Type', value: `${selectedCard?.icon} ${selectedCard?.label}` },
              { label: 'Denomination', value: `$${form.denomination} USD` },
              { label: 'Card Code', value: form.cardCode, mono: true },
              form.cardPin ? { label: 'Card PIN', value: form.cardPin, mono: true } : null,
              { label: 'Network', value: WALLET_NETWORKS.find(n => n.id === form.walletNetwork)?.label },
              { label: 'Wallet Address', value: form.walletAddress, mono: true, truncate: true },
              { label: 'You Receive', value: `${usdtAmount} USDT`, highlight: true },
            ].filter(Boolean).map((row: any) => (
              <div key={row.label} className="flex items-start justify-between p-4" style={{ borderBottom: '1px solid #1c2e22' }}>
                <span className="text-sm flex-shrink-0 mr-4" style={{ color: '#5a7a68' }}>{row.label}</span>
                <span className="text-sm font-bold text-right break-all" style={{ fontFamily: row.mono ? 'var(--font-mono)' : 'inherit', fontSize: row.mono ? 12 : 14, color: row.highlight ? '#00e87a' : '#e2ede8' }}>{row.value}</span>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(0,232,122,0.06)', border: '1px solid rgba(0,232,122,0.15)', color: '#5a7a68' }}>
            By submitting you agree that card details are correct. Orders are typically processed within <strong style={{ color: '#e2ede8' }}>15–30 minutes</strong> during business hours.
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(3)} className="px-6 py-4 rounded-xl font-bold transition-all hover:opacity-80" style={{ background: '#0f1612', border: '1px solid #1c2e22', color: '#5a7a68' }}>← Back</button>
            <button disabled={submitting} onClick={submit} className="flex-1 py-4 rounded-xl font-black transition-all disabled:opacity-60 hover:opacity-90 active:scale-[0.99]" style={{ background: submitting ? '#1c2e22' : '#00e87a', color: submitting ? '#5a7a68' : '#000' }}>
              {submitting ? 'Submitting...' : 'Submit Order ✓'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
