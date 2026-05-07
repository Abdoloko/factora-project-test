import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, parseBody, handleApiError } from '@/lib/api-helpers'
import { clientSchema } from '@/lib/validations'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error
    const { id } = await params

    const client = await prisma.client.findFirst({
      where: { id, userId: userId! },
      include: {
        invoices: {
          orderBy: { createdAt: 'desc' },
          select: { id:true, invoiceNumber:true, totalAmount:true, status:true, dueDate:true, createdAt:true },
        },
      },
    })

    if (!client) return NextResponse.json({ error: 'العميل غير موجود' }, { status: 404 })
    return NextResponse.json({ client })
  })
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  return handleApiError(async () => {
    const { userId, error: authError } = await requireAuth()
    if (authError) return authError
    const { id } = await params

    const { data, error: bodyError } = await parseBody(req, clientSchema)
    if (bodyError) return bodyError

    const found = await prisma.client.findFirst({ where: { id, userId: userId! } })
    if (!found) return NextResponse.json({ error: 'العميل غير موجود' }, { status: 404 })

    const client = await prisma.client.update({ where: { id }, data: data! })
    return NextResponse.json({ client })
  })
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handleApiError(async () => {
    const { userId, error } = await requireAuth()
    if (error) return error
    const { id } = await params

    const found = await prisma.client.findFirst({ where: { id, userId: userId! } })
    if (!found) return NextResponse.json({ error: 'العميل غير موجود' }, { status: 404 })

    await prisma.client.delete({ where: { id } })
    return NextResponse.json({ success: true })
  })
}
