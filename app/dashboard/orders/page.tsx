'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ORDER_STATUS_META } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

interface Order {
  id: string; cardType: string; denomination: number; usdtAmount: number
  status: string; createdAt: string; walletNetwork: string
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    fetch('/api/orders?limit=50').then(r => r.json()).then(d => {
      if (d.success) setOrders(d.data.orders)
      setLoading(false)
    })
  }, [])

  const statuses = ['ALL', 'PENDING', 'REVIEWING', 'APPROVED', 'PAID', 'REJECTED']
  const filtered = filter === 'ALL' ? orders : orders.filter(o => o.status === filter)

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8 animate-fade-up flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black mb-1">My Orders</h1>
          <p style={{ color: '#5a7a68' }}>{orders.length} total conversion{orders.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/dashboard/new-order" className="px-5 py-2.5 rounded-xl font-black text-sm text-black transition-all hover:opacity-90" style={{ background: '#00e87a' }}>
          + New
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap animate-fade-up delay-100">
        {statuses.map(s => {
          const meta = ORDER_STATUS_META[s as keyof typeof ORDER_STATUS_META]
          const count = s === 'ALL' ? orders.length : orders.filter(o => o.status === s).length
          return (
            <button key={s} onClick={() => setFilter(s)} className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all" style={{ background: filter === s ? (meta?.bg ?? 'rgba(0,232,122,0.1)') : '#0f1612', color: filter === s ? (meta?.color ?? '#00e87a') : '#5a7a68', border: `1px solid ${filter === s ? (meta?.color ?? '#00e87a') + '40' : '#1c2e22'}` }}>
              {s === 'ALL' ? 'All' : meta?.label} ({count})
            </button>
          )
        })}
      </div>

      {/* Orders */}
      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-16 text-center" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
          <div className="text-5xl mb-4">📭</div>
          <div className="font-black text-lg mb-1">No orders here</div>
          <div className="text-sm mb-6" style={{ color: '#5a7a68' }}>
            {filter === 'ALL' ? 'Submit your first gift card' : `No ${filter.toLowerCase()} orders`}
          </div>
          {filter === 'ALL' && (
            <Link href="/dashboard/new-order" className="inline-flex px-5 py-2.5 rounded-xl font-black text-sm text-black" style={{ background: '#00e87a' }}>Start Converting →</Link>
          )}
        </div>
      ) : (
        <div className="space-y-3 animate-fade-up delay-200">
          {filtered.map(order => {
            const meta = ORDER_STATUS_META[order.status as keyof typeof ORDER_STATUS_META]
            return (
              <Link key={order.id} href={`/dashboard/orders/${order.id}`} className="flex items-center justify-between p-5 rounded-2xl transition-all hover:scale-[1.005] hover:opacity-90" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: '#141f18' }}>💳</div>
                  <div>
                    <div className="font-black">{order.cardType} · ${order.denomination}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#5a7a68' }}>
                      {order.walletNetwork} · {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <div className="font-black mb-1" style={{ color: '#00e87a' }}>{order.usdtAmount} USDT</div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: meta?.bg, color: meta?.color }}>
                    {meta?.icon} {meta?.label}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
