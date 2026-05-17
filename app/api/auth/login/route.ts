import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword, signToken, setAuthCookie } from '@/lib/auth'
import { ok, err, serverError } from '@/lib/api'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return err('Invalid email or password')

    const { email, password } = parsed.data

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
    if (!user) return err('Invalid email or password')

    const valid = await comparePassword(password, user.password)
    if (!valid) return err('Invalid email or password')

    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'USER' | 'ADMIN',
      name: user.name,
    })
    setAuthCookie(token)

    return ok({ id: user.id, name: user.name, email: user.email, role: user.role })
  } catch (e) {
    return serverError(e)
  }
}
