import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, handleApiError } from '@/lib/api-helpers'
import { getArabicMonth } from '@/lib/utils'

export async function GET() {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error

    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
    sixMonthsAgo.setDate(1)
    sixMonthsAgo.setHours(0, 0, 0, 0)

    const invoices = await prisma.invoice.findMany({
      where: { userId: userId!, status: 'paid', createdAt: { gte: sixMonthsAgo } },
      select: { totalAmount: true, createdAt: true },
    })

    // Build a map keyed by "YYYY-M" for the last 6 months
    const monthMap = new Map<string, { name: string; total: number }>()
    for (let i = 5; i >= 0; i--) {
      const d = new Date()
      d.setMonth(d.getMonth() - i)
      const key = `${d.getFullYear()}-${d.getMonth()}`
      monthMap.set(key, { name: getArabicMonth(d.getMonth()), total: 0 })
    }

    for (const inv of invoices) {
      const key = `${inv.createdAt.getFullYear()}-${inv.createdAt.getMonth()}`
      const entry = monthMap.get(key)
      if (entry) entry.total += Number(inv.totalAmount)
    }

    return NextResponse.json({ chart: Array.from(monthMap.values()) })
  })
}
