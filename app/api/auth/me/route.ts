import { NextRequest } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { ok, unauthorized } from '@/lib/api'

export async function GET(_req: NextRequest) {
  const user = getCurrentUser()
  if (!user) return unauthorized()
  return ok(user)
}
