'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { loginSchema, type LoginInput } from '@/lib/validations'

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true)
    try {
      const res = await signIn('credentials', {
        redirect: false,
        email: data.email,
        password: data.password,
      })

      if (res?.error) {
        toast.error(res.error)
      } else {
        toast.success('تم تسجيل الدخول بنجاح')
        router.push('/dashboard')
        router.refresh()
      }
    } catch {
      toast.error('حدث خطأ أثناء تسجيل الدخول')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>فاتورة</h1>
          <p>نظام الفواتير الذكي للأعمال</p>
        </div>

        <h2 className="auth-title">مرحباً بك مجدداً 👋</h2>
        <p className="auth-subtitle">سجل دخولك لإدارة فواتيرك وعملائك</p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="البريد الإلكتروني"
            type="email"
            placeholder="name@company.com"
            autoComplete="email"
            dir="ltr"
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            label="كلمة المرور"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            dir="ltr"
            {...register('password')}
            error={errors.password?.message}
          />

          <Button type="submit" block isLoading={isLoading} className="mt-4">
            تسجيل الدخول
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          ليس لديك حساب؟{' '}
          <Link href="/register" className="text-[--primary] font-semibold hover:underline">
            إنشاء حساب جديد
          </Link>
        </p>
      </div>
    </div>
  )
}
