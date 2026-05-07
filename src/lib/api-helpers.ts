import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'
import { authOptions } from './auth'
import { ZodSchema } from 'zod'

/** Returns the current session user ID or a 401 Response */
export async function requireAuth() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return { userId: null, error: NextResponse.json({ error: 'غير مصرح' }, { status: 401 }) }
  }
  return { userId: session.user.id, session, error: null }
}

/** Parses + validates a request body against a Zod schema. Returns parsed data or a 400 Response */
export async function parseBody<T>(req: Request, schema: ZodSchema<T>) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
      return {
        data: null,
        error: NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? 'بيانات غير صحيحة' },
          { status: 400 }
        ),
      }
    }
    return { data: parsed.data, error: null }
  } catch {
    return {
      data: null,
      error: NextResponse.json({ error: 'فشل قراءة البيانات' }, { status: 400 }),
    }
  }
}

/** Wraps an API handler in try/catch and returns a standardised 500 on unhandled errors */
export async function handleApiError(fn: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await fn()
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'حدث خطأ في الخادم'
    console.error('[API Error]', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
