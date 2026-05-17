'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: '⊞' },
  { href: '/dashboard/new-order', label: 'New Order', icon: '+' },
  { href: '/dashboard/orders', label: 'My Orders', icon: '◈' },
]

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.success) { router.push('/login'); return }
      if (d.data.role === 'ADMIN') { router.push('/admin/dashboard'); return }
      setUser(d.data)
    })
  }, [router])

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    toast.success('Logged out')
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#080c0a' }}>
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full z-30 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`} style={{ width: 260, background: '#0f1612', borderRight: '1px solid #1c2e22' }}>
        {/* Logo */}
        <div className="p-6 flex items-center gap-3" style={{ borderBottom: '1px solid #1c2e22' }}>
          <div className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg text-black" style={{ background: '#00e87a' }}>₮</div>
          <span className="text-lg font-black">CardSwap<span style={{ color: '#00e87a' }}>NG</span></span>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(item => {
            const active = pathname === item.href
            return (
              <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200" style={{ background: active ? 'rgba(0,232,122,0.1)' : 'transparent', color: active ? '#00e87a' : '#5a7a68', border: active ? '1px solid rgba(0,232,122,0.2)' : '1px solid transparent' }}>
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User */}
        <div className="p-4" style={{ borderTop: '1px solid #1c2e22' }}>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-2" style={{ background: '#141f18' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm text-black flex-shrink-0" style={{ background: '#00e87a' }}>
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">{user?.name || '...'}</div>
              <div className="text-xs truncate" style={{ color: '#5a7a68' }}>{user?.email || '...'}</div>
            </div>
          </div>
          <button onClick={logout} className="w-full px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-80" style={{ background: 'rgba(255,68,68,0.08)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.15)' }}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <header className="lg:hidden flex items-center justify-between px-4 py-4" style={{ background: '#0f1612', borderBottom: '1px solid #1c2e22' }}>
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg" style={{ background: '#141f18' }}>
            <div className="space-y-1.5">
              <div className="w-5 h-0.5 rounded-full" style={{ background: '#e2ede8' }} />
              <div className="w-5 h-0.5 rounded-full" style={{ background: '#e2ede8' }} />
              <div className="w-4 h-0.5 rounded-full" style={{ background: '#e2ede8' }} />
            </div>
          </button>
          <span className="font-black text-lg">CardSwap<span style={{ color: '#00e87a' }}>NG</span></span>
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-black" style={{ background: '#00e87a' }}>
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
