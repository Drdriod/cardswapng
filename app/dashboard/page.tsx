'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ORDER_STATUS_META } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

interface Stats { total: number; pending: number; paid: number; totalUsdt: number }
interface Order { id: string; cardType: string; denomination: number; usdtAmount: number; status: string; createdAt: string }

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, pending: 0, paid: 0, totalUsdt: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/orders?limit=5').then(r => r.json()).then(d => {
      if (d.success) {
        const list: Order[] = d.data.orders
        setOrders(list)
        setStats({
          total: d.data.total,
          pending: list.filter(o => o.status === 'PENDING' || o.status === 'REVIEWING').length,
          paid: list.filter(o => o.status === 'PAID').length,
          totalUsdt: list.filter(o => o.status === 'PAID').reduce((s, o) => s + o.usdtAmount, 0),
        })
      }
      setLoading(false)
    })
  }, [])

  const STAT_CARDS = [
    { label: 'Total Orders', value: stats.total, color: '#e2ede8', suffix: '' },
    { label: 'Pending', value: stats.pending, color: '#f0c040', suffix: '' },
    { label: 'Completed', value: stats.paid, color: '#00e87a', suffix: '' },
    { label: 'USDT Received', value: stats.totalUsdt.toFixed(2), color: '#00e87a', suffix: ' USDT' },
  ]

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-up">
        <h1 className="text-3xl font-black mb-1">Dashboard</h1>
        <p style={{ color: '#5a7a68' }}>Track your gift card conversions</p>
      </div>

      {/* CTA */}
      <div className="rounded-2xl p-6 mb-8 animate-fade-up delay-100 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(0,232,122,0.12) 0%, rgba(0,185,95,0.06) 100%)', border: '1px solid rgba(0,232,122,0.2)' }}>
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-5 -translate-y-1/2 translate-x-1/4" style={{ background: '#00e87a' }} />
        <div className="relative z-10">
          <div className="text-2xl mb-2">💳 → ₮</div>
          <h2 className="text-xl font-black mb-1">Ready to convert?</h2>
          <p className="text-sm mb-4" style={{ color: '#5a7a68' }}>Submit a gift card and receive USDT in your wallet within 30 minutes.</p>
          <Link href="/dashboard/new-order" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-sm text-black transition-all hover:opacity-90" style={{ background: '#00e87a' }}>
            New Conversion →
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map((s, i) => (
          <div key={s.label} className={`rounded-2xl p-5 animate-fade-up delay-${(i + 2) * 100}`} style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
            <div className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#5a7a68' }}>{s.label}</div>
            {loading ? <div className="skeleton h-8 w-20" /> : (
              <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}{s.suffix}</div>
            )}
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="animate-fade-up delay-300">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-black">Recent Orders</h2>
          <Link href="/dashboard/orders" className="text-xs font-bold" style={{ color: '#00e87a' }}>View all →</Link>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl p-12 text-center" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
            <div className="text-4xl mb-3">📭</div>
            <div className="font-bold mb-1">No orders yet</div>
            <div className="text-sm" style={{ color: '#5a7a68' }}>Submit your first gift card to get started</div>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map(order => {
              const meta = ORDER_STATUS_META[order.status as keyof typeof ORDER_STATUS_META]
              return (
                <Link key={order.id} href={`/dashboard/orders/${order.id}`} className="flex items-center justify-between p-4 rounded-2xl transition-all hover:opacity-80" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg" style={{ background: '#141f18' }}>💳</div>
                    <div>
                      <div className="font-bold text-sm">{order.cardType} · ${order.denomination}</div>
                      <div className="text-xs" style={{ color: '#5a7a68' }}>{formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-sm" style={{ color: '#00e87a' }}>{order.usdtAmount} USDT</div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: meta?.bg, color: meta?.color }}>{meta?.label}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
