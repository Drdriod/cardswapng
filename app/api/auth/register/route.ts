import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, signToken, setAuthCookie } from '@/lib/auth'
import { ok, err, serverError } from '@/lib/api'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/, 'Must contain uppercase').regex(/[0-9]/, 'Must contain number'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return err(parsed.error.errors[0].message)

    const { name, email, password } = parsed.data

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
    if (existing) return err('An account with this email already exists')

    const hashed = await hashPassword(password)
    const user = await prisma.user.create({
      data: { name, email: email.toLowerCase(), password: hashed, isVerified: true },
    })

    const token = signToken({ userId: user.id, email: user.email, role: user.role as 'USER' | 'ADMIN', name: user.name })
    setAuthCookie(token)

    return ok({ id: user.id, name: user.name, email: user.email, role: user.role }, 201)
  } catch (e) {
    return serverError(e)
  }
}
