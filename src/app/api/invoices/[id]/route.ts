import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, handleApiError } from '@/lib/api-helpers'
import { resolveStatus } from '@/lib/utils'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error
    const { id } = await params

    const invoice = await prisma.invoice.findFirst({
      where: { id, userId: userId! },
      include: { client: true, items: true, payment: true },
    })

    if (!invoice) return NextResponse.json({ error: 'الفاتورة غير موجودة' }, { status: 404 })

    return NextResponse.json({
      invoice: { ...invoice, status: resolveStatus(invoice.status, invoice.dueDate) },
    })
  })
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error
    const { id } = await params

    const found = await prisma.invoice.findFirst({ where: { id, userId: userId! } })
    if (!found) return NextResponse.json({ error: 'الفاتورة غير موجودة' }, { status: 404 })

    // Only allow explicitly safe fields to be patched (prevent mass assignment)
    const body = await req.json()
    const allowedData: Record<string, unknown> = {}
    if (body.type === 'invoice' || body.type === 'quote') allowedData.type = body.type
    if (body.status === 'paid' || body.status === 'unpaid') allowedData.status = body.status

    if (Object.keys(allowedData).length === 0) {
      return NextResponse.json({ error: 'لا توجد بيانات صالحة للتعديل' }, { status: 400 })
    }

    const invoice = await prisma.invoice.update({ where: { id }, data: allowedData })
    return NextResponse.json({ invoice })
  })
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error
    const { id } = await params

    const found = await prisma.invoice.findFirst({ where: { id, userId: userId! } })
    if (!found) return NextResponse.json({ error: 'الفاتورة غير موجودة' }, { status: 404 })

    await prisma.invoice.delete({ where: { id } })
    return NextResponse.json({ success: true })
  })
}

