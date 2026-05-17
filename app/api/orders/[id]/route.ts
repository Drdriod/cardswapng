import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { ok, err, unauthorized, forbidden, notFound, serverError } from '@/lib/api'
import { sendOrderUpdateEmail } from '@/lib/email'
import { z } from 'zod'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getCurrentUser()
    if (!user) return unauthorized()

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { user: { select: { name: true, email: true } } },
    })
    if (!order) return notFound('Order')

    // Users can only view their own orders
    if (user.role !== 'ADMIN' && order.userId !== user.userId) return forbidden()

    return ok(order)
  } catch (e) {
    return serverError(e)
  }
}

const updateSchema = z.object({
  status: z.enum(['PENDING', 'REVIEWING', 'APPROVED', 'PAID', 'REJECTED']).optional(),
  adminNote: z.string().optional(),
  txHash: z.string().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = getCurrentUser()
    if (!user) return unauthorized()
    if (user.role !== 'ADMIN') return forbidden()

    const body = await req.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) return err(parsed.error.errors[0].message)

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: { user: true },
    })
    if (!order) return notFound('Order')

    const updated = await prisma.order.update({
      where: { id: params.id },
      data: parsed.data,
      include: { user: { select: { name: true, email: true } } },
    })

    // Send email notification on status change
    if (parsed.data.status && parsed.data.status !== order.status) {
      try {
        await sendOrderUpdateEmail(
          order.user.email,
          order.user.name,
          order.id,
          parsed.data.status,
          parsed.data.adminNote
        )
      } catch (emailErr) {
        console.error('Email send failed:', emailErr)
      }
    }

    return ok(updated)
  } catch (e) {
    return serverError(e)
  }
}
