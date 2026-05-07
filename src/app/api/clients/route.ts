import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, parseBody, handleApiError } from '@/lib/api-helpers'
import { clientSchema } from '@/lib/validations'

export async function GET() {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error

    const clients = await prisma.client.findMany({
      where: { userId: userId! },
      include: { invoices: { select: { totalAmount: true, status: true } } },
      orderBy: { createdAt: 'desc' },
    })

    const result = clients.map(c => {
      type Inv = typeof c.invoices[number]
      const paid   = (i: Inv) => i.status === 'paid'
      const amount = (s: number, i: Inv) => s + Number(i.totalAmount)
      return {
        ...c,
        totalInvoices: c.invoices.length,
        totalPaid:     c.invoices.filter(paid).reduce(amount, 0),
        totalUnpaid:   c.invoices.filter(i => !paid(i)).reduce(amount, 0),
        invoices:      undefined,
      }
    })

    return NextResponse.json({ clients: result })
  })
}

export async function POST(req: NextRequest) {
  return handleApiError(async () => {
    const { userId, error: authError } = await requireAuth()
    if (authError) return authError

    const { data, error: bodyError } = await parseBody(req, clientSchema)
    if (bodyError) return bodyError

    const client = await prisma.client.create({ data: { ...data!, userId: userId! } })
    return NextResponse.json({ client }, { status: 201 })
  })
}
