'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'

const NAV = [
  { href: '/admin/dashboard', label: 'Overview', icon: '⊞' },
  { href: '/admin/orders', label: 'Orders', icon: '◈' },
  { href: '/admin/users', label: 'Users', icon: '◉' },
  { href: '/admin/rates', label: 'Rates', icon: '◎' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.success) { router.push('/login'); return }
      if (d.data.role !== 'ADMIN') { router.push('/dashboard'); return }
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
      {sidebarOpen && <div className="fixed inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed top-0 left-0 h-full z-30 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`} style={{ width: 260, background: '#0a0f0c', borderRight: '1px solid #1c2e22' }}>
        <div className="p-6 flex items-center gap-3" style={{ borderBottom: '1px solid #1c2e22' }}>
          <div className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg text-black" style={{ background: '#f0c040' }}>⚡</div>
          <div>
            <div className="text-lg font-black leading-none">CardSwap<span style={{ color: '#f0c040' }}>Admin</span></div>
            <div className="text-xs mt-0.5" style={{ color: '#5a7a68' }}>Control Panel</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(item => {
            const active = pathname === item.href
            return (
              <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200" style={{ background: active ? 'rgba(240,192,64,0.08)' : 'transparent', color: active ? '#f0c040' : '#5a7a68', border: active ? '1px solid rgba(240,192,64,0.2)' : '1px solid transparent' }}>
                <span className="text-base">{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4" style={{ borderTop: '1px solid #1c2e22' }}>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-2" style={{ background: '#141f18' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm text-black flex-shrink-0" style={{ background: '#f0c040' }}>
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">{user?.name || 'Admin'}</div>
              <div className="text-xs truncate" style={{ color: '#5a7a68' }}>Administrator</div>
            </div>
          </div>
          <Link href="/dashboard" className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-bold mb-2 transition-all hover:opacity-80" style={{ background: 'rgba(0,232,122,0.08)', color: '#00e87a', border: '1px solid rgba(0,232,122,0.15)' }}>
            ← User View
          </Link>
          <button onClick={logout} className="w-full px-4 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-80" style={{ background: 'rgba(255,68,68,0.08)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.15)' }}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between px-4 py-4" style={{ background: '#0a0f0c', borderBottom: '1px solid #1c2e22' }}>
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg" style={{ background: '#141f18' }}>
            <div className="space-y-1.5">
              {[5, 5, 4].map((w, i) => <div key={i} className={`w-${w} h-0.5 rounded-full`} style={{ background: '#e2ede8', width: `${w * 4}px` }} />)}
            </div>
          </button>
          <span className="font-black text-lg">CardSwap<span style={{ color: '#f0c040' }}>Admin</span></span>
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-black" style={{ background: '#f0c040' }}>
            {user?.name?.[0]?.toUpperCase() || 'A'}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
