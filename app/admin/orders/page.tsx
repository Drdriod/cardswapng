'use client'
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { ORDER_STATUS_META } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

interface Order {
  id: string; cardType: string; denomination: number; usdtAmount: number
  status: string; createdAt: string; walletNetwork: string
  user: { name: string; email: string }
}

const STATUSES = ['ALL', 'PENDING', 'REVIEWING', 'APPROVED', 'PAID', 'REJECTED']

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    fetch('/api/orders?limit=100').then(r => r.json()).then(d => {
      if (d.success) setOrders(d.data.orders)
      setLoading(false)
    })
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = orders.filter(o => {
    const matchStatus = filter === 'ALL' || o.status === filter
    const q = search.toLowerCase()
    const matchSearch = !q || o.user?.name?.toLowerCase().includes(q) || o.user?.email?.toLowerCase().includes(q) || o.cardType.toLowerCase().includes(q) || o.id.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6 animate-fade-up flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black mb-1">Orders</h1>
          <p style={{ color: '#5a7a68' }}>{orders.length} total orders</p>
        </div>
        <button onClick={load} className="px-4 py-2 rounded-xl text-sm font-bold transition-all hover:opacity-80" style={{ background: '#141f18', border: '1px solid #1c2e22', color: '#5a7a68' }}>
          ↻ Refresh
        </button>
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-fade-up delay-100">
        <input
          className="input-field flex-1"
          placeholder="Search by name, email, card type, order ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="flex gap-2 flex-wrap">
          {STATUSES.map(s => {
            const meta = ORDER_STATUS_META[s as keyof typeof ORDER_STATUS_META]
            const count = s === 'ALL' ? orders.length : orders.filter(o => o.status === s).length
            return (
              <button key={s} onClick={() => setFilter(s)} className="px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap" style={{ background: filter === s ? (meta?.bg ?? 'rgba(240,192,64,0.1)') : '#0f1612', color: filter === s ? (meta?.color ?? '#f0c040') : '#5a7a68', border: `1px solid ${filter === s ? (meta?.color ?? '#f0c040') + '40' : '#1c2e22'}` }}>
                {s === 'ALL' ? 'All' : meta?.label} <span className="opacity-60">({count})</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl p-16 text-center" style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
          <div className="text-4xl mb-3">🔍</div>
          <div className="font-black text-lg">No orders found</div>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden animate-fade-up delay-200" style={{ border: '1px solid #1c2e22' }}>
          {/* Table header */}
          <div className="hidden lg:grid grid-cols-6 px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ background: '#0a0f0c', color: '#5a7a68', borderBottom: '1px solid #1c2e22' }}>
            <div className="col-span-2">User / Order</div>
            <div>Card</div>
            <div>USDT</div>
            <div>Status</div>
            <div>Time</div>
          </div>

          {filtered.map((order, idx) => {
            const meta = ORDER_STATUS_META[order.status as keyof typeof ORDER_STATUS_META]
            return (
              <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex flex-col lg:grid lg:grid-cols-6 lg:items-center px-5 py-4 transition-all hover:opacity-80 gap-2 lg:gap-0" style={{ background: idx % 2 === 0 ? '#0f1612' : '#0a0f0c', borderBottom: '1px solid #1c2e22' }}>
                <div className="col-span-2">
                  <div className="font-bold text-sm">{order.user?.name}</div>
                  <div className="text-xs font-mono" style={{ color: '#5a7a68' }}>{order.id.slice(0, 8)}...</div>
                </div>
                <div>
                  <div className="font-semibold text-sm">{order.cardType}</div>
                  <div className="text-xs" style={{ color: '#5a7a68' }}>${order.denomination} · {order.walletNetwork}</div>
                </div>
                <div className="font-black" style={{ color: '#00e87a' }}>{order.usdtAmount} USDT</div>
                <div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: meta?.bg, color: meta?.color }}>
                    {meta?.icon} {meta?.label}
                  </span>
                </div>
                <div className="text-xs" style={{ color: '#5a7a68' }}>
                  {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
