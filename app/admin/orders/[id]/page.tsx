'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { ORDER_STATUS_META, WALLET_NETWORKS } from '@/lib/constants'
import { format } from 'date-fns'

interface Order {
  id: string; cardType: string; denomination: number; usdtAmount: number; rate: number
  cardCode: string; cardPin?: string; walletAddress: string; walletNetwork: string
  status: string; adminNote?: string; txHash?: string; createdAt: string; updatedAt: string
  user: { name: string; email: string }
}

const ACTIONS = [
  { status: 'REVIEWING', label: 'Mark as Reviewing', color: '#54a0ff', bg: 'rgba(84,160,255,0.1)', border: 'rgba(84,160,255,0.2)' },
  { status: 'APPROVED',  label: '✓ Approve Card',    color: '#00e87a', bg: 'rgba(0,232,122,0.1)',  border: 'rgba(0,232,122,0.2)' },
  { status: 'PAID',      label: '💸 Mark as Paid',   color: '#00e87a', bg: 'rgba(0,232,122,0.15)', border: 'rgba(0,232,122,0.25)' },
  { status: 'REJECTED',  label: '✕ Reject Order',    color: '#ff4444', bg: 'rgba(255,68,68,0.1)',  border: 'rgba(255,68,68,0.2)' },
]

export default function AdminOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [note, setNote] = useState('')
  const [txHash, setTxHash] = useState('')

  useEffect(() => {
    fetch(`/api/orders/${params.id}`).then(r => r.json()).then(d => {
      if (d.success) { setOrder(d.data); setNote(d.data.adminNote || ''); setTxHash(d.data.txHash || '') }
      setLoading(false)
    })
  }, [params.id])

  const updateStatus = async (status: string) => {
    if (!order) return
    if (status === 'PAID' && !txHash.trim()) { toast.error('Enter transaction hash before marking as paid'); return }
    setUpdating(true)
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNote: note || undefined, txHash: txHash || undefined }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      setOrder(data.data)
      toast.success(`Order marked as ${status.toLowerCase()}`)
    } catch { toast.error('Update failed') }
    finally { setUpdating(false) }
  }

  const saveNote = async () => {
    if (!order) return
    setUpdating(true)
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminNote: note }),
      })
      if (res.ok) toast.success('Note saved')
      else toast.error('Failed to save note')
    } catch { toast.error('Failed') }
    finally { setUpdating(false) }
  }

  if (loading) return (
    <div className="p-8 max-w-4xl mx-auto space-y-4">
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
    </div>
  )

  if (!order) return (
    <div className="p-8 text-center">
      <div className="text-4xl mb-3">🔍</div>
      <div className="font-black text-lg mb-2">Order not found</div>
      <Link href="/admin/orders" className="text-sm" style={{ color: '#f0c040' }}>← Back to orders</Link>
    </div>
  )

  const meta = ORDER_STATUS_META[order.status as keyof typeof ORDER_STATUS_META]
  const network = WALLET_NETWORKS.find(n => n.id === order.walletNetwork)
  const isFinal = order.status === 'PAID' || order.status === 'REJECTED'

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-6 animate-fade-up">
        <Link href="/admin/orders" className="text-sm font-bold flex items-center gap-2 mb-6" style={{ color: '#5a7a68' }}>← All Orders</Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-black mb-1">{order.cardType} · ${order.denomination}</h1>
            <div className="text-xs font-mono" style={{ color: '#5a7a68' }}>{order.id}</div>
          </div>
          <span className="px-3 py-1.5 rounded-xl text-sm font-black" style={{ background: meta?.bg, color: meta?.color }}>
            {meta?.icon} {meta?.label}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Left - order details */}
        <div className="lg:col-span-3 space-y-5">
          {/* USDT Hero */}
          <div className="rounded-2xl p-5 animate-fade-up delay-100" style={{ background: 'rgba(0,232,122,0.06)', border: '1px solid rgba(0,232,122,0.2)' }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#5a7a68' }}>USDT to Send</div>
            <div className="text-4xl font-black" style={{ color: '#00e87a' }}>{order.usdtAmount} <span className="text-xl">USDT</span></div>
            <div className="text-sm mt-1" style={{ color: '#5a7a68' }}>Rate: {(order.rate * 100).toFixed(0)}% of ${order.denomination}</div>
          </div>

          {/* User info */}
          <div className="rounded-2xl p-5 animate-fade-up delay-100" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#5a7a68' }}>User</div>
            <div className="font-black text-lg mb-0.5">{order.user.name}</div>
            <div className="text-sm" style={{ color: '#5a7a68' }}>{order.user.email}</div>
          </div>

          {/* Card details */}
          <div className="rounded-2xl overflow-hidden animate-fade-up delay-150" style={{ border: '1px solid #1c2e22' }}>
            <div className="px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ background: '#0a0f0c', color: '#5a7a68', borderBottom: '1px solid #1c2e22' }}>
              Gift Card Details
            </div>
            {[
              { label: 'Card Type', value: order.cardType },
              { label: 'Denomination', value: `$${order.denomination} USD` },
              { label: 'Card Code', value: order.cardCode, mono: true, copyable: true },
              order.cardPin ? { label: 'PIN', value: order.cardPin, mono: true, copyable: true } : null,
            ].filter(Boolean).map((row: any) => (
              <div key={row.label} className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #1c2e22' }}>
                <span className="text-sm" style={{ color: '#5a7a68' }}>{row.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold" style={{ fontFamily: row.mono ? 'var(--font-mono)' : 'inherit', fontSize: row.mono ? 12 : 14 }}>{row.value}</span>
                  {row.copyable && (
                    <button onClick={() => { navigator.clipboard.writeText(row.value); toast.success('Copied!') }} className="text-xs px-2 py-0.5 rounded" style={{ background: '#1c2e22', color: '#5a7a68' }}>Copy</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Wallet details */}
          <div className="rounded-2xl overflow-hidden animate-fade-up delay-200" style={{ border: '1px solid #1c2e22' }}>
            <div className="px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ background: '#0a0f0c', color: '#5a7a68', borderBottom: '1px solid #1c2e22' }}>
              Payout Wallet
            </div>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid #1c2e22' }}>
              <div className="text-sm mb-1" style={{ color: '#5a7a68' }}>Network</div>
              <div className="font-black">{network?.label}</div>
            </div>
            <div className="px-5 py-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm" style={{ color: '#5a7a68' }}>Wallet Address</div>
                <button onClick={() => { navigator.clipboard.writeText(order.walletAddress); toast.success('Wallet address copied!') }} className="text-xs px-2 py-0.5 rounded font-bold" style={{ background: 'rgba(0,232,122,0.1)', color: '#00e87a', border: '1px solid rgba(0,232,122,0.2)' }}>Copy</button>
              </div>
              <div className="font-mono text-xs break-all p-3 rounded-xl" style={{ background: '#141f18', color: '#e2ede8' }}>{order.walletAddress}</div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="rounded-2xl overflow-hidden animate-fade-up delay-200" style={{ border: '1px solid #1c2e22' }}>
            {[
              { label: 'Submitted', value: format(new Date(order.createdAt), 'MMM d, yyyy · h:mm a') },
              { label: 'Last Updated', value: format(new Date(order.updatedAt), 'MMM d, yyyy · h:mm a') },
            ].map(row => (
              <div key={row.label} className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #1c2e22' }}>
                <span className="text-sm" style={{ color: '#5a7a68' }}>{row.label}</span>
                <span className="text-sm font-bold">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right - admin actions */}
        <div className="lg:col-span-2 space-y-5">
          {/* TX Hash input */}
          {!isFinal && (
            <div className="rounded-2xl p-5 animate-fade-up delay-100" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
              <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#5a7a68' }}>Transaction Hash</div>
              <input
                className="input-field mono text-xs mb-2"
                placeholder="Paste USDT txid after sending..."
                value={txHash}
                onChange={e => setTxHash(e.target.value)}
              />
              <div className="text-xs" style={{ color: '#3a5444' }}>Required when marking as Paid</div>
            </div>
          )}

          {/* Admin note */}
          {!isFinal && (
            <div className="rounded-2xl p-5 animate-fade-up delay-150" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
              <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#5a7a68' }}>Admin Note (sent to user)</div>
              <textarea
                className="input-field resize-none mb-3"
                style={{ height: 80, fontSize: 13 }}
                placeholder="Optional note to the user..."
                value={note}
                onChange={e => setNote(e.target.value)}
              />
              <button onClick={saveNote} disabled={updating} className="w-full py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-80 disabled:opacity-50" style={{ background: '#141f18', border: '1px solid #1c2e22', color: '#5a7a68' }}>
                Save Note
              </button>
            </div>
          )}

          {/* Action buttons */}
          {!isFinal ? (
            <div className="rounded-2xl p-5 animate-fade-up delay-200" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
              <div className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: '#5a7a68' }}>Update Status</div>
              <div className="space-y-2">
                {ACTIONS.filter(a => a.status !== order.status).map(action => (
                  <button
                    key={action.status}
                    onClick={() => updateStatus(action.status)}
                    disabled={updating}
                    className="w-full py-3 rounded-xl font-black text-sm transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ background: action.bg, color: action.color, border: `1px solid ${action.border}` }}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl p-5 animate-fade-up" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
              <div className="text-center">
                <div className="text-3xl mb-2">{meta?.icon}</div>
                <div className="font-black" style={{ color: meta?.color }}>Order {meta?.label}</div>
                <div className="text-xs mt-1" style={{ color: '#5a7a68' }}>This order is finalized</div>
              </div>
              {order.txHash && (
                <div className="mt-4">
                  <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#5a7a68' }}>TX Hash</div>
                  <div className="text-xs font-mono break-all p-3 rounded-xl" style={{ background: '#141f18', color: '#00e87a' }}>{order.txHash}</div>
                </div>
              )}
              {order.adminNote && (
                <div className="mt-4">
                  <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#5a7a68' }}>Admin Note</div>
                  <div className="text-sm p-3 rounded-xl" style={{ background: '#141f18', color: '#e2ede8' }}>{order.adminNote}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
