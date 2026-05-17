import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword, signToken, setAuthCookie } from '@/lib/auth'
import { ok, err, serverError } from '@/lib/api'
import { z } from 'zod'

const schema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).regex(/[A-Z]/, 'Must contain uppercase').regex(/[0-9]/, 'Must contain number'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return err(parsed.error.errors[0].message)

    const { token, password } = parsed.data

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetExpiry: { gt: new Date() },
      },
    })

    if (!user) return err('Reset link is invalid or has expired')

    const hashed = await hashPassword(password)

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed, resetToken: null, resetExpiry: null },
    })

    const authToken = signToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'USER' | 'ADMIN',
      name: user.name,
    })
    setAuthCookie(authToken)

    return ok({ message: 'Password reset successful' })
  } catch (e) {
    return serverError(e)
  }
}
