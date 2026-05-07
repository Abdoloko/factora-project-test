import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, handleApiError } from '@/lib/api-helpers'

export async function GET() {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error

    const [invoices, clientsCount] = await Promise.all([
      prisma.invoice.findMany({
        where: { userId: userId! },
        select: { totalAmount: true, status: true, dueDate: true },
      }),
      prisma.client.count({ where: { userId: userId! } }),
    ])

    const now = new Date()
    let totalRevenue = 0, paidCount = 0, unpaidCount = 0, overdueCount = 0

    for (const inv of invoices) {
      if (inv.status === 'paid') {
        totalRevenue += Number(inv.totalAmount)
        paidCount++
      } else {
        unpaidCount++
        if (new Date(inv.dueDate) < now) overdueCount++
      }
    }

    return NextResponse.json({ totalRevenue, paidCount, unpaidCount, overdueCount, clientsCount })
  })
}
