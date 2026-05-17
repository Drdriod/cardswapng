'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)

  const handle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      toast.success('Account created! Welcome 🎉')
      router.push('/dashboard')
      router.refresh()
    } catch { toast.error('Something went wrong') }
    finally { setLoading(false) }
  }

  const strength = (() => {
    const p = form.password
    if (!p) return 0
    let s = 0
    if (p.length >= 8) s++
    if (/[A-Z]/.test(p)) s++
    if (/[0-9]/.test(p)) s++
    if (/[^A-Za-z0-9]/.test(p)) s++
    return s
  })()

  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong']
  const strengthColor = ['', '#ff4444', '#ff9f43', '#f0c040', '#00e87a']

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-black font-black text-xl" style={{ background: '#00e87a' }}>₮</div>
            <span className="text-2xl font-black tracking-tight">CardSwap<span style={{ color: '#00e87a' }}>NG</span></span>
          </div>
          <h1 className="text-3xl font-black mb-2">Create your account</h1>
          <p style={{ color: '#5a7a68' }} className="text-sm">Start converting gift cards to USDT today</p>
        </div>

        <form onSubmit={handle} className="glass rounded-3xl p-8 space-y-5">
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Full Name</label>
            <input className="input-field" type="text" placeholder="Chidi Okafor" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required minLength={2} />
          </div>
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Email Address</label>
            <input className="input-field" type="email" placeholder="you@gmail.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Password</label>
            <div className="relative">
              <input className="input-field pr-12" type={show ? 'text' : 'password'} placeholder="Min 8 chars, uppercase + number" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required minLength={8} />
              <button type="button" onClick={() => setShow(s => !s)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold" style={{ color: '#5a7a68' }}>{show ? 'HIDE' : 'SHOW'}</button>
            </div>
            {form.password && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex gap-1 flex-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300" style={{ background: i <= strength ? strengthColor[strength] : '#1c2e22' }} />
                  ))}
                </div>
                <span className="text-xs font-bold" style={{ color: strengthColor[strength] }}>{strengthLabel[strength]}</span>
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Confirm Password</label>
            <input className="input-field" type="password" placeholder="Re-enter password" value={form.confirm} onChange={e => setForm(p => ({ ...p, confirm: e.target.value }))} required />
          </div>

          <button type="submit" disabled={loading} className="w-full py-4 rounded-xl font-black text-base transition-all duration-200 hover:opacity-90 active:scale-[0.98] disabled:opacity-50" style={{ background: loading ? '#1c2e22' : '#00e87a', color: loading ? '#5a7a68' : '#000' }}>
            {loading ? 'Creating account...' : 'Create Free Account →'}
          </button>

          <p className="text-center text-sm" style={{ color: '#5a7a68' }}>
            Already have an account?{' '}
            <Link href="/login" className="font-bold" style={{ color: '#00e87a' }}>Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
