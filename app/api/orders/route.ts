import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { ok, err, unauthorized, serverError } from '@/lib/api'
import { z } from 'zod'
import { DEFAULT_RATES } from '@/lib/constants'

const schema = z.object({
  cardType: z.string().min(1),
  denomination: z.number().positive(),
  cardCode: z.string().min(4),
  cardPin: z.string().optional(),
  walletAddress: z.string().min(20),
  walletNetwork: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const user = getCurrentUser()
    if (!user) return unauthorized()

    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return err(parsed.error.errors[0].message)

    const { cardType, denomination, cardCode, cardPin, walletAddress, walletNetwork } = parsed.data

    // Get current rate from DB or use default
    const rateRecord = await prisma.rate.findUnique({ where: { cardType } })
    const rate = rateRecord?.rate ?? DEFAULT_RATES[cardType] ?? 0.75
    const usdtAmount = parseFloat((denomination * rate).toFixed(2))

    const order = await prisma.order.create({
      data: {
        userId: user.userId,
        cardType,
        denomination,
        cardCode,
        cardPin,
        walletAddress,
        walletNetwork,
        usdtAmount,
        rate,
        status: 'PENDING',
      },
    })

    return ok(order, 201)
  } catch (e) {
    return serverError(e)
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = getCurrentUser()
    if (!user) return unauthorized()

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where = user.role === 'ADMIN' ? {} : { userId: user.userId }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { user: { select: { name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ])

    return ok({ orders, total, page, pages: Math.ceil(total / limit) })
  } catch (e) {
    return serverError(e)
  }
}
