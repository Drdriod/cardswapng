'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)

  const handle = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      toast.success('Welcome back!')
      if (data.data.role === 'ADMIN') router.push('/admin/dashboard')
      else router.push('/dashboard')
      router.refresh()
    } catch { toast.error('Something went wrong') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-up">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-black font-black text-xl animate-glow" style={{ background: '#00e87a' }}>₮</div>
            <span className="text-2xl font-black tracking-tight">CardSwap<span style={{ color: '#00e87a' }}>NG</span></span>
          </div>
          <h1 className="text-3xl font-black mb-2">Welcome back</h1>
          <p style={{ color: '#5a7a68' }} className="text-sm">Sign in to your account to continue</p>
        </div>

        <form onSubmit={handle} className="glass rounded-3xl p-8 space-y-5">
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Email</label>
            <input className="input-field" type="email" placeholder="you@gmail.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Password</label>
            <div className="relative">
              <input className="input-field pr-12" type={show ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
              <button type="button" onClick={() => setShow(s => !s)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold" style={{ color: '#5a7a68' }}>{show ? 'HIDE' : 'SHOW'}</button>
            </div>
            <div className="text-right mt-2">
              <Link href="/forgot-password" className="text-xs" style={{ color: '#00e87a' }}>Forgot password?</Link>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-4 rounded-xl font-black text-black text-base transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed" style={{ background: loading ? '#1c2e22' : '#00e87a', color: loading ? '#5a7a68' : '#000' }}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>

          <p className="text-center text-sm" style={{ color: '#5a7a68' }}>
            Don't have an account?{' '}
            <Link href="/register" className="font-bold" style={{ color: '#00e87a' }}>Create one free</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
