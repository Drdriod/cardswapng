import { NextRequest } from 'next/server'
import { clearAuthCookie, getCurrentUser } from '@/lib/auth'
import { ok, unauthorized } from '@/lib/api'

export async function POST(_req: NextRequest) {
  clearAuthCookie()
  return ok({ message: 'Logged out' })
}

export async function GET(_req: NextRequest) {
  const user = getCurrentUser()
  if (!user) return unauthorized()
  return ok(user)
}
