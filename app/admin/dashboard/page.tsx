'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ORDER_STATUS_META } from '@/lib/constants'
import { formatDistanceToNow } from 'date-fns'

interface Stats {
  totalOrders: number; totalUsers: number; pendingOrders: number; totalUsdtPaid: number
  recentOrders: any[]; ordersByStatus: { status: string; count: number }[]
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/stats').then(r => r.json()).then(d => {
      if (d.success) setStats(d.data)
      setLoading(false)
    })
  }, [])

  const STAT_CARDS = stats ? [
    { label: 'Total Orders', value: stats.totalOrders, color: '#e2ede8', icon: '◈' },
    { label: 'Total Users', value: stats.totalUsers, color: '#54a0ff', icon: '◉' },
    { label: 'Pending Review', value: stats.pendingOrders, color: '#f0c040', icon: '⏳' },
    { label: 'USDT Paid Out', value: `${stats.totalUsdtPaid}`, color: '#00e87a', icon: '₮', suffix: ' USDT' },
  ] : []

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-8 animate-fade-up">
        <h1 className="text-3xl font-black mb-1">Overview</h1>
        <p style={{ color: '#5a7a68' }}>Platform performance at a glance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {loading ? [...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />) :
          STAT_CARDS.map((s, i) => (
            <div key={s.label} className={`rounded-2xl p-5 animate-fade-up delay-${(i + 1) * 100}`} style={{ background: '#0f1612', border: '1px solid #1c2e22' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: '#5a7a68' }}>{s.label}</div>
                <span style={{ color: s.color, fontSize: 18 }}>{s.icon}</span>
              </div>
              <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}{s.suffix || ''}</div>
            </div>
          ))
        }
      </div>

      {/* Status breakdown + Recent */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Status breakdown */}
        <div className="animate-fade-up delay-200" style={{ background: '#0f1612', border: '1px solid #1c2e22', borderRadius: 20, padding: 24 }}>
          <h2 className="font-black text-lg mb-4">Orders by Status</h2>
          {loading ? <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-10 rounded-xl" />)}</div> :
            <div className="space-y-2">
              {(['PENDING','REVIEWING','APPROVED','PAID','REJECTED'] as const).map(s => {
                const meta = ORDER_STATUS_META[s]
                const found = stats?.ordersByStatus.find(o => o.status === s)
                const count = found?.count ?? 0
                const max = Math.max(...(stats?.ordersByStatus.map(o => o.count) ?? [1]))
                return (
                  <div key={s}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold" style={{ color: meta.color }}>{meta.label}</span>
                      <span className="text-xs font-black">{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full" style={{ background: '#1c2e22' }}>
                      <div className="h-1.5 rounded-full transition-all duration-700" style={{ width: max ? `${(count / max) * 100}%` : '0%', background: meta.color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          }
        </div>

        {/* Recent orders */}
        <div className="lg:col-span-2 animate-fade-up delay-300" style={{ background: '#0f1612', border: '1px solid #1c2e22', borderRadius: 20, padding: 24 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-lg">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs font-bold" style={{ color: '#f0c040' }}>View all →</Link>
          </div>
          {loading ? <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div> :
            <div className="space-y-2">
              {(stats?.recentOrders ?? []).map((order: any) => {
                const meta = ORDER_STATUS_META[order.status as keyof typeof ORDER_STATUS_META]
                return (
                  <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex items-center justify-between p-3 rounded-xl transition-all hover:opacity-80" style={{ background: '#141f18' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: '#0f1612' }}>💳</div>
                      <div>
                        <div className="font-bold text-sm">{order.user?.name}</div>
                        <div className="text-xs" style={{ color: '#5a7a68' }}>{order.cardType} · ${order.denomination} · {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-sm" style={{ color: '#00e87a' }}>{order.usdtAmount} USDT</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: meta?.bg, color: meta?.color }}>{meta?.label}</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          }
        </div>
      </div>
    </div>
  )
}
