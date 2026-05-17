'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { CARD_TYPES } from '@/lib/constants'

interface Rate { cardType: string; label: string; rate: number; isActive: boolean }

export default function AdminRatesPage() {
  const [rates, setRates] = useState<Rate[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [edits, setEdits] = useState<Record<string, string>>({})

  useEffect(() => {
    fetch('/api/admin/rates').then(r => r.json()).then(d => {
      if (d.success) {
        setRates(d.data)
        const e: Record<string, string> = {}
        d.data.forEach((r: Rate) => { e[r.cardType] = String(Math.round(r.rate * 100)) })
        setEdits(e)
      }
      setLoading(false)
    })
  }, [])

  const save = async (cardType: string) => {
    const pct = parseFloat(edits[cardType])
    if (isNaN(pct) || pct < 1 || pct > 99) { toast.error('Rate must be between 1% and 99%'); return }
    setSaving(cardType)
    try {
      const res = await fetch('/api/admin/rates', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardType, rate: pct / 100 }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      setRates(prev => prev.map(r => r.cardType === cardType ? { ...r, rate: pct / 100 } : r))
      toast.success(`${cardType} rate updated to ${pct}%`)
    } catch { toast.error('Failed to update rate') }
    finally { setSaving(null) }
  }

  const toggleActive = async (cardType: string, isActive: boolean) => {
    try {
      const rate = rates.find(r => r.cardType === cardType)?.rate ?? 0.78
      await fetch('/api/admin/rates', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardType, rate, isActive }),
      })
      setRates(prev => prev.map(r => r.cardType === cardType ? { ...r, isActive } : r))
      toast.success(`${cardType} ${isActive ? 'enabled' : 'disabled'}`)
    } catch { toast.error('Failed') }
  }

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-8 animate-fade-up">
        <h1 className="text-3xl font-black mb-1">Exchange Rates</h1>
        <p style={{ color: '#5a7a68' }}>Set the USDT payout rate for each gift card type</p>
      </div>

      <div className="rounded-2xl overflow-hidden animate-fade-up delay-100 mb-6" style={{ background: 'rgba(240,192,64,0.06)', border: '1px solid rgba(240,192,64,0.2)' }}>
        <div className="px-5 py-4 text-sm" style={{ color: '#f0c040' }}>
          ⚡ Rate changes apply immediately to all new orders. Existing orders keep their locked-in rate.
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
      ) : (
        <div className="space-y-3 animate-fade-up delay-200">
          {rates.map(rate => {
            const card = CARD_TYPES.find(c => c.id === rate.cardType)
            const pct = parseFloat(edits[rate.cardType] || '0')
            const preview = pct / 100
            return (
              <div key={rate.cardType} className="rounded-2xl p-5" style={{ background: '#0f1612', border: `1px solid ${rate.isActive ? '#1c2e22' : '#0f1f17'}`, opacity: rate.isActive ? 1 : 0.6 }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{card?.icon}</span>
                    <div>
                      <div className="font-black">{rate.label}</div>
                      <div className="text-xs" style={{ color: '#5a7a68' }}>Current: <span style={{ color: '#00e87a' }}>{Math.round(rate.rate * 100)}%</span></div>
                    </div>
                  </div>
                  {/* Toggle */}
                  <button
                    onClick={() => toggleActive(rate.cardType, !rate.isActive)}
                    className="relative w-11 h-6 rounded-full transition-all duration-300"
                    style={{ background: rate.isActive ? 'rgba(0,232,122,0.3)' : '#1c2e22', border: `1.5px solid ${rate.isActive ? '#00e87a' : '#2a4233'}` }}
                  >
                    <div className="absolute top-0.5 transition-all duration-300 w-4 h-4 rounded-full" style={{ background: rate.isActive ? '#00e87a' : '#5a7a68', left: rate.isActive ? '22px' : '2px' }} />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min="1"
                      max="99"
                      step="1"
                      value={edits[rate.cardType] || ''}
                      onChange={e => setEdits(p => ({ ...p, [rate.cardType]: e.target.value }))}
                      className="input-field pr-8"
                      disabled={!rate.isActive}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-sm" style={{ color: '#5a7a68' }}>%</span>
                  </div>

                  {/* Preview */}
                  <div className="text-xs text-center px-3" style={{ color: '#5a7a68', minWidth: 80 }}>
                    $100 →<br /><span className="font-black text-sm" style={{ color: '#00e87a' }}>{(100 * (pct / 100)).toFixed(0)} USDT</span>
                  </div>

                  <button
                    onClick={() => save(rate.cardType)}
                    disabled={saving === rate.cardType || !rate.isActive}
                    className="px-5 py-3 rounded-xl font-black text-sm transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                    style={{ background: 'rgba(0,232,122,0.1)', color: '#00e87a', border: '1px solid rgba(0,232,122,0.2)' }}
                  >
                    {saving === rate.cardType ? '...' : 'Save'}
                  </button>
                </div>

                {/* Rate bar */}
                <div className="mt-3 h-1.5 rounded-full" style={{ background: '#1c2e22' }}>
                  <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: pct > 85 ? '#00e87a' : pct > 70 ? '#f0c040' : '#ff9f43' }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
