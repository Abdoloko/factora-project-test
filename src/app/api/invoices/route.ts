import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, handleApiError } from '@/lib/api-helpers'
import { resolveStatus } from '@/lib/utils'

export async function GET(req: NextRequest) {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error

    const { searchParams } = new URL(req.url)
    const status  = searchParams.get('status')
    const clientId = searchParams.get('clientId')
    const search  = searchParams.get('search') ?? ''

    const where: Record<string, unknown> = { userId }
    // Only filter by status in DB when it's not 'overdue' (that's computed client-side)
    if (status && status !== 'all' && status !== 'overdue') where.status = status
    if (clientId) where.clientId = clientId

    const invoices = await prisma.invoice.findMany({
      where,
      include: { client: { select: { name: true, phone: true } } },
      orderBy: { createdAt: 'desc' },
    })

    type RawInv = (typeof invoices)[number]
    let result: (RawInv & { status: string })[] = invoices.map(inv => ({
      ...inv,
      status: resolveStatus(inv.status, inv.dueDate),
    }))

    if (status === 'overdue') result = result.filter((i: { status: string }) => i.status === 'overdue')

    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (i: RawInv) => i.client.name.toLowerCase().includes(q) || i.invoiceNumber.toLowerCase().includes(q)
      )
    }

    return NextResponse.json({ invoices: result })
  })
}

export async function POST(req: NextRequest) {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error

    const body = await req.json()
    const { clientId, invoiceNumber, dueDate, notes, items, applyVat, type, currency } = body

    if (!clientId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'بيانات الفاتورة غير مكتملة' }, { status: 400 })
    }

    const subtotal    = items.reduce((s: number, i: { quantity: number; unitPrice: number }) => s + i.quantity * i.unitPrice, 0)
    const vatAmount   = applyVat ? parseFloat((subtotal * 0.15).toFixed(2)) : 0
    const totalAmount = parseFloat((subtotal + vatAmount).toFixed(2))

    // Auto-generate unique invoice number if not supplied
    let invNumber = (invoiceNumber as string | undefined)?.trim() || null
    if (!invNumber) {
      const count = await prisma.invoice.count({ where: { userId } })
      invNumber = `INV-${String(count + 1).padStart(3, '0')}`
    }

    // Prevent duplicate invoice numbers for this user
    const duplicate = await prisma.invoice.findFirst({ where: { userId, invoiceNumber: invNumber } })
    if (duplicate) {
      return NextResponse.json({ error: `رقم الفاتورة ${invNumber} مستخدم بالفعل` }, { status: 400 })
    }

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: invNumber,
        userId: userId!,
        clientId,
        type: type || 'invoice',
        currency: currency || null,
        subtotal,
        vatAmount,
        totalAmount,
        status: 'unpaid',
        dueDate: new Date(dueDate),
        notes: notes || null,
        items: {
          create: items.map((item: { description: string; quantity: number; unitPrice: number }) => ({
            description: item.description,
            quantity:    item.quantity,
            unitPrice:   item.unitPrice,
            total:       parseFloat((item.quantity * item.unitPrice).toFixed(2)),
          })),
        },
      },
      include: { items: true, client: { select: { name: true, phone: true } } },
    })

    return NextResponse.json({ invoice }, { status: 201 })
  })
}
