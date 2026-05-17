'use client'
import { useEffect, useState } from 'react'
import { format } from 'date-fns'

interface User {
  id: string; name: string; email: string; createdAt: string
  _count: { orders: number }
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/admin/users?limit=100').then(r => r.json()).then(d => {
      if (d.success) setUsers(d.data.users)
      setLoading(false)
    })
  }, [])

  const filtered = users.filter(u => {
    const q = search.toLowerCase()
    return !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  })

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-6 animate-fade-up">
        <h1 className="text-3xl font-black mb-1">Users</h1>
        <p style={{ color: '#5a7a68' }}>{users.length} registered users</p>
      </div>

      <div className="mb-5 animate-fade-up delay-100">
        <input className="input-field max-w-sm" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
      ) : (
        <div className="rounded-2xl overflow-hidden animate-fade-up delay-200" style={{ border: '1px solid #1c2e22' }}>
          <div className="hidden lg:grid grid-cols-4 px-5 py-3 text-xs font-bold uppercase tracking-widest" style={{ background: '#0a0f0c', color: '#5a7a68', borderBottom: '1px solid #1c2e22' }}>
            <div className="col-span-2">User</div>
            <div>Orders</div>
            <div>Joined</div>
          </div>
          {filtered.map((user, idx) => (
            <div key={user.id} className="flex flex-col lg:grid lg:grid-cols-4 lg:items-center px-5 py-4 gap-1 lg:gap-0" style={{ background: idx % 2 === 0 ? '#0f1612' : '#0a0f0c', borderBottom: '1px solid #1c2e22' }}>
              <div className="col-span-2 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-black flex-shrink-0" style={{ background: '#00e87a' }}>
                  {user.name[0].toUpperCase()}
                </div>
                <div>
                  <div className="font-bold text-sm">{user.name}</div>
                  <div className="text-xs" style={{ color: '#5a7a68' }}>{user.email}</div>
                </div>
              </div>
              <div>
                <span className="text-sm font-black" style={{ color: user._count.orders > 0 ? '#00e87a' : '#5a7a68' }}>
                  {user._count.orders} order{user._count.orders !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="text-sm" style={{ color: '#5a7a68' }}>
                {format(new Date(user.createdAt), 'MMM d, yyyy')}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="px-5 py-12 text-center" style={{ color: '#5a7a68' }}>No users found</div>
          )}
        </div>
      )}
    </div>
  )
}
