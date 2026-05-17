import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from './lib/auth'

// Routes that require authentication
const PROTECTED_USER   = ['/dashboard']
const PROTECTED_ADMIN  = ['/admin']
const PUBLIC_ONLY      = ['/login', '/register', '/forgot-password', '/reset-password']

// Rate limiting store (in-memory per instance; use Redis in prod for multi-instance)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  )
}

function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(key)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs })
    return true // allowed
  }
  if (entry.count >= limit) return false // blocked
  entry.count++
  return true
}

function getToken(req: NextRequest): string | null {
  return req.cookies.get('cardswap_token')?.value ?? null
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const ip = getClientIp(req)

  // ── Security headers for all responses ─────────────────────────────────────
  const res = NextResponse.next()
  res.headers.set('X-Frame-Options', 'DENY')
  res.headers.set('X-Content-Type-Options', 'nosniff')
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.headers.set('X-XSS-Protection', '1; mode=block')
  res.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://fonts.googleapis.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
    ].join('; ')
  )

  // ── Rate limiting on auth endpoints ────────────────────────────────────────
  if (pathname.startsWith('/api/auth/login') || pathname.startsWith('/api/auth/register')) {
    const allowed = rateLimit(`auth:${ip}`, 10, 60_000) // 10 req/min per IP
    if (!allowed) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Too many requests. Please try again later.' }),
        { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '60' } }
      )
    }
  }

  // ── Rate limiting on order submission ──────────────────────────────────────
  if (pathname === '/api/orders' && req.method === 'POST') {
    const allowed = rateLimit(`orders:${ip}`, 5, 60_000) // 5 orders/min per IP
    if (!allowed) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Too many requests. Slow down.' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      )
    }
  }

  // ── API authentication checks ───────────────────────────────────────────────
  if (pathname.startsWith('/api/')) {
    // Public API routes — no auth needed
    const publicApi = ['/api/auth/login', '/api/auth/register', '/api/auth/logout']
    if (publicApi.some(p => pathname.startsWith(p))) return res

    const token = getToken(req)
    if (!token) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Invalid or expired session' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Admin-only API routes
    if (pathname.startsWith('/api/admin/') && payload.role !== 'ADMIN') {
      return new NextResponse(
        JSON.stringify({ success: false, error: 'Forbidden' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return res
  }

  // ── Page route guards ───────────────────────────────────────────────────────
  const token  = getToken(req)
  const payload = token ? verifyToken(token) : null

  // Redirect authenticated users away from public-only pages
  if (PUBLIC_ONLY.some(p => pathname.startsWith(p))) {
    if (payload) {
      const dest = payload.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard'
      return NextResponse.redirect(new URL(dest, req.url))
    }
    return res
  }

  // Protect user routes
  if (PROTECTED_USER.some(p => pathname.startsWith(p))) {
    if (!payload) return NextResponse.redirect(new URL('/login', req.url))
    return res
  }

  // Protect admin routes
  if (PROTECTED_ADMIN.some(p => pathname.startsWith(p))) {
    if (!payload) return NextResponse.redirect(new URL('/login', req.url))
    if (payload.role !== 'ADMIN') return NextResponse.redirect(new URL('/dashboard', req.url))
    return res
  }

  return res
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
