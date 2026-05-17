import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { ok, err, unauthorized, forbidden, serverError } from '@/lib/api'
import { DEFAULT_RATES, CARD_TYPES } from '@/lib/constants'
import { z } from 'zod'

export async function GET(_req: NextRequest) {
  try {
    const user = getCurrentUser()
    if (!user) return unauthorized()

    // Merge DB rates with defaults
    const dbRates = await prisma.rate.findMany()
    const rates = CARD_TYPES.map(card => {
      const db = dbRates.find(r => r.cardType === card.id)
      return {
        cardType: card.id,
        label: card.label,
        rate: db?.rate ?? DEFAULT_RATES[card.id] ?? 0.75,
        isActive: db?.isActive ?? true,
      }
    })
    return ok(rates)
  } catch (e) {
    return serverError(e)
  }
}

const schema = z.object({
  cardType: z.string(),
  rate: z.number().min(0.01).max(0.99),
  isActive: z.boolean().optional(),
})

export async function PUT(req: NextRequest) {
  try {
    const user = getCurrentUser()
    if (!user) return unauthorized()
    if (user.role !== 'ADMIN') return forbidden()

    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) return err(parsed.error.errors[0].message)

    const { cardType, rate, isActive } = parsed.data

    const updated = await prisma.rate.upsert({
      where: { cardType },
      update: { rate, ...(isActive !== undefined && { isActive }), updatedAt: new Date() },
      create: { cardType, rate, isActive: isActive ?? true, updatedAt: new Date() },
    })

    return ok(updated)
  } catch (e) {
    return serverError(e)
  }
}
