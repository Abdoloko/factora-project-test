import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, parseBody, handleApiError } from '@/lib/api-helpers'
import { settingsSchema } from '@/lib/validations'

export async function PUT(req: NextRequest) {
  return handleApiError(async () => {
    const { userId, session, error: authError } = await requireAuth()
    if (authError) return authError

    const { data, error: bodyError } = await parseBody(req, settingsSchema)
    if (bodyError) return bodyError

    const { name, email, businessName, vatNumber, currency, logoUrl } = data!

    // Guard against email collision with another user
    if (email !== session!.user.email) {
      const taken = await prisma.user.findUnique({ where: { email } })
      if (taken) return NextResponse.json({ error: 'البريد الإلكتروني مستخدم بالفعل' }, { status: 400 })
    }

    const user = await prisma.user.update({
      where: { id: userId! },
      data: { name, email, businessName, vatNumber: vatNumber || null, currency, logoUrl: logoUrl || null },
      select: { id:true, name:true, email:true, businessName:true, currency:true, vatNumber:true, logoUrl:true },
    })

    return NextResponse.json({ user })
  })
}
