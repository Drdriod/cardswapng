import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { ok, unauthorized, forbidden, serverError } from '@/lib/api'

export async function GET(_req: NextRequest) {
  try {
    const user = getCurrentUser()
    if (!user) return unauthorized()
    if (user.role !== 'ADMIN') return forbidden()

    const [
      totalOrders,
      totalUsers,
      pendingOrders,
      paidOrders,
      recentOrders,
      ordersByStatus,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.findMany({ where: { status: 'PAID' }, select: { usdtAmount: true } }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true, email: true } } },
      }),
      prisma.order.groupBy({ by: ['status'], _count: { id: true } }),
    ])

    const totalUsdtPaid = paidOrders.reduce((sum, o) => sum + o.usdtAmount, 0)

    return ok({
      totalOrders,
      totalUsers,
      pendingOrders,
      totalUsdtPaid: parseFloat(totalUsdtPaid.toFixed(2)),
      recentOrders,
      ordersByStatus: ordersByStatus.map(s => ({ status: s.status, count: s._count.id })),
    })
  } catch (e) {
    return serverError(e)
  }
}
