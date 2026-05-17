'use client'
import { useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handle = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      setSent(true)
    } catch { toast.error('Something went wrong') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-black font-black text-xl" style={{ background: '#00e87a' }}>₮</div>
            <span className="text-2xl font-black">CardSwap<span style={{ color: '#00e87a' }}>NG</span></span>
          </div>
          <h1 className="text-3xl font-black mb-2">Reset password</h1>
          <p style={{ color: '#5a7a68' }} className="text-sm">We'll send a reset link to your email</p>
        </div>

        {sent ? (
          <div className="glass rounded-3xl p-8 text-center">
            <div className="text-5xl mb-4">📬</div>
            <h2 className="text-xl font-black mb-2">Check your inbox</h2>
            <p className="text-sm mb-6" style={{ color: '#5a7a68' }}>
              If an account exists for <strong style={{ color: '#e2ede8' }}>{email}</strong>, we've sent a reset link. Check spam too.
            </p>
            <Link href="/login" className="text-sm font-bold" style={{ color: '#00e87a' }}>← Back to login</Link>
          </div>
        ) : (
          <form onSubmit={handle} className="glass rounded-3xl p-8 space-y-5">
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#5a7a68' }}>Email Address</label>
              <input className="input-field" type="email" placeholder="you@gmail.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <button type="submit" disabled={loading} className="w-full py-4 rounded-xl font-black text-base transition-all hover:opacity-90 disabled:opacity-50" style={{ background: '#00e87a', color: '#000' }}>
              {loading ? 'Sending...' : 'Send Reset Link →'}
            </button>
            <p className="text-center text-sm" style={{ color: '#5a7a68' }}>
              <Link href="/login" className="font-bold" style={{ color: '#5a7a68' }}>← Back to login</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
