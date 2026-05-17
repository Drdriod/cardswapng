'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ORDER_STATUS_META, WALLET_NETWORKS } from '@/lib/constants'
import { format } from 'date-fns'

interface Order {
  id: string; cardType: string; denomination: number; usdtAmount: number; rate: number
  cardCode: string; cardPin?: string; walletAddress: string; walletNetwork: string
  status: string; adminNote?: string; txHash?: string; createdAt: string; updatedAt: string
}

export default function OrderDetailPage() {
  const params = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/orders/${params.id}`).then(r => r.json()).then(d => {
      if (d.success) setOrder(d.data)
      setLoading(false)
    })
  }, [params.id])

  if (loading) return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14 rounded-2xl" />)}</div>
    </div>
  )

  if (!order) return (
    <div className="p-8 text-center">
      <div className="text-4xl mb-3">🔍</div>
      <div className="font-black text-lg mb-2">Order not found</div>
      <Link href="/dashboard/orders" className="text-sm" style={{ color: '#00e87a' }}>← Back to orders</Link>
    </div>
  )

  const meta = ORDER_STATUS_META[order.status as keyof typeof ORDER_STATUS_META]
  const network = WALLET_NETWORKS.find(n => n.id === order.walletNetwork)

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-6 animate-fade-up">
        <Link href="/dashboard/orders" className="text-sm font-bold flex items-center gap-2 mb-6" style={{ color: '#5a7a68' }}>← All Orders</Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black mb-1">{order.cardType} Card</h1>
            <div className="text-xs font-mono" style={{ color: '#5a7a68' }}>{order.id}</div>
          </div>
          <span className="px-3 py-1.5 rounded-xl text-sm font-black flex-shrink-0" style={{ background: meta?.bg, color: meta?.color }}>
            {meta?.icon} {meta?.label}
          </span>
        </div>
      </div>

      {/* USDT amount hero */}
      <div className="rounded-2xl p-6 mb-6 animate-fade-up delay-100" style={{ background: 'rgba(0,232,122,0.06)', border: '1px solid rgba(0,232,122,0.2)' }}>
        <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#5a7a68' }}>USDT Amount</div>
        <div className="text-4xl font-black" style={{ color: '#00e87a' }}>{order.usdtAmount} <span className="text-xl">USDT</span></div>
        <div className="text-sm mt-1" style={{ color: '#5a7a68' }}>Rate: {(order.rate * 100).toFixed(0)}% of ${order.denomination}</div>
      </div>

      {/* Admin note */}
      {order.adminNote && (
        <div className="rounded-2xl p-4 mb-6 animate-fade-up delay-200" style={{ background: 'rgba(240,192,64,0.06)', border: '1px solid rgba(240,192,64,0.2)' }}>
          <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#f0c040' }}>Note from team</div>
          <div className="text-sm" style={{ color: '#e2ede8' }}>{order.adminNote}</div>
        </div>
      )}

      {/* TX Hash */}
      {order.txHash && (
        <div className="rounded-2xl p-4 mb-6 animate-fade-up" style={{ background: 'rgba(0,232,122,0.06)', border: '1px solid rgba(0,232,122,0.2)' }}>
          <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#00e87a' }}>Transaction Hash</div>
          <div className="text-xs font-mono break-all" style={{ color: '#e2ede8' }}>{order.txHash}</div>
        </div>
      )}

      {/* Details */}
      <div className="rounded-2xl overflow-hidden mb-6 animate-fade-up delay-200" style={{ border: '1px solid #1c2e22' }}>
        {[
          { label: 'Card Type', value: order.cardType },
          { label: 'Denomination', value: `$${order.denomination} USD` },
          { label: 'Card Code', value: order.cardCode, mono: true },
          order.cardPin ? { label: 'PIN', value: order.cardPin, mono: true } : null,
          { label: 'Network', value: network?.label },
          { label: 'Wallet Address', value: order.walletAddress, mono: true },
          { label: 'Submitted', value: format(new Date(order.createdAt), 'MMM d, yyyy · h:mm a') },
          { label: 'Last Updated', value: format(new Date(order.updatedAt), 'MMM d, yyyy · h:mm a') },
        ].filter(Boolean).map((row: any) => (
          <div key={row.label} className="flex items-start justify-between p-4" style={{ borderBottom: '1px solid #1c2e22' }}>
            <span className="text-sm flex-shrink-0 mr-4" style={{ color: '#5a7a68' }}>{row.label}</span>
            <span className="text-sm font-bold text-right break-all" style={{ fontFamily: row.mono ? 'var(--font-mono)' : 'inherit', fontSize: row.mono ? 11 : 14 }}>{row.value}</span>
          </div>
        ))}
      </div>

      {/* Status guide */}
      <div className="rounded-2xl p-5 animate-fade-up delay-300" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
        <div className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#5a7a68' }}>Order Progress</div>
        <div className="space-y-3">
          {(['PENDING', 'REVIEWING', 'APPROVED', 'PAID'] as const).map(s => {
            const m = ORDER_STATUS_META[s]
            const done = ['PENDING', 'REVIEWING', 'APPROVED', 'PAID'].indexOf(order.status) >= ['PENDING', 'REVIEWING', 'APPROVED', 'PAID'].indexOf(s)
            return (
              <div key={s} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0" style={{ background: done ? m.bg : '#141f18', color: done ? m.color : '#3a5444', border: `1.5px solid ${done ? m.color + '50' : '#1c2e22'}` }}>
                  {done ? '✓' : ''}
                </div>
                <span className="text-sm font-semibold" style={{ color: done ? '#e2ede8' : '#3a5444' }}>{m.label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
