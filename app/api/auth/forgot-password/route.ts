import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendPasswordResetEmail } from '@/lib/email'
import { ok, err, serverError } from '@/lib/api'
import { z } from 'zod'
import { randomBytes } from 'crypto'

const schema = z.object({ email: z.string().email() })

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return err('Invalid email')

    const { email } = parsed.data

    // Always return ok to prevent email enumeration
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } })
    if (!user) return ok({ message: 'If that email exists, a reset link was sent.' })

    const token = randomBytes(32).toString('hex')
    const expiry = new Date(Date.now() + 1000 * 60 * 60) // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetExpiry: expiry },
    })

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`

    try {
      await sendPasswordResetEmail(user.email, user.name, resetUrl)
    } catch (emailErr) {
      console.error('Failed to send reset email:', emailErr)
    }

    return ok({ message: 'If that email exists, a reset link was sent.' })
  } catch (e) {
    return serverError(e)
  }
}
