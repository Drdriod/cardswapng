'use client'
import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'

function ResetForm() {
  const router = useRouter()
  const params = useSearchParams()
  const token = params.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)

  const handle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) { toast.error('Passwords do not match'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      toast.success('Password reset! Logging you in...')
      router.push('/dashboard')
      router.refresh()
    } catch { toast.error('Something went wrong') }
    finally { setLoading(false) }
  }

  if (!token) return (
    <div className="glass rounded-3xl p-8 text-center">
      <div className="text-4xl mb-4">⚠️</div>
      <h2 className="font-black text-lg mb-2">Invalid reset link</h2>
      <Link href="/forgot-password" className="text-sm font-bold" style={{ color: '#00e87a' }}>Request a new one →</Link>
    </div>
  )

  return (
    <form onSubmit={handle} className="glass rounded-3xl p-8 space-y-5">
      <div>
        <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>New Password</label>
        <div className="relative">
          <input className="input-field pr-12" type={show ? 'text' : 'password'} placeholder="Min 8 chars, uppercase + number" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
          <button type="button" onClick={() => setShow(s => !s)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold" style={{ color: '#5a7a68' }}>{show ? 'HIDE' : 'SHOW'}</button>
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Confirm Password</label>
        <input className="input-field" type="password" placeholder="Re-enter password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
      </div>
      <button type="submit" disabled={loading} className="w-full py-4 rounded-xl font-black text-base transition-all hover:opacity-90 disabled:opacity-50" style={{ background: '#00e87a', color: '#000' }}>
        {loading ? 'Resetting...' : 'Set New Password →'}
      </button>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-black font-black text-xl" style={{ background: '#00e87a' }}>₮</div>
            <span className="text-2xl font-black">CardSwap<span style={{ color: '#00e87a' }}>NG</span></span>
          </div>
          <h1 className="text-3xl font-black mb-2">New password</h1>
          <p style={{ color: '#5a7a68' }} className="text-sm">Choose a strong password for your account</p>
        </div>
        <Suspense fallback={<div className="glass rounded-3xl p-8"><div className="skeleton h-40 rounded-xl" /></div>}>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  )
}
