import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireAuth, parseBody, handleApiError } from '@/lib/api-helpers'
import { paymentSchema } from '@/lib/validations'

export async function POST(req: NextRequest) {
  return handleApiError(async () => {
    const { userId, error: authError } = await requireAuth()
    if (authError) return authError

    const { data, error: bodyError } = await parseBody(req, paymentSchema)
    if (bodyError) return bodyError

    const { invoiceId, amount, method, notes } = data!

    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, userId: userId! },
    })

    if (!invoice)    return NextResponse.json({ error: 'الفاتورة غير موجودة' }, { status: 404 })
    if (invoice.status === 'paid') return NextResponse.json({ error: 'الفاتورة مدفوعة بالفعل' }, { status: 400 })

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const payment = await tx.payment.create({
        data: { invoiceId, amount, method, notes: notes || null },
      })
      await tx.invoice.update({ where: { id: invoiceId }, data: { status: 'paid' } })
      return payment
    })

    return NextResponse.json({ payment: result }, { status: 201 })
  })
}
