'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { registerSchema, RegisterInput } from '@/lib/validations'

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', businessName: '', email: '', password: '', currency: 'SAR' },
  })

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      const json = await res.json()

      if (!res.ok) {
        toast.error(json.error || 'حدث خطأ أثناء التسجيل')
      } else {
        toast.success('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول')
        router.push('/login')
      }
    } catch (e) {
      toast.error('حدث خطأ أثناء الاتصال بالخادم')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-logo">
          <h1>فاتورة</h1>
        </div>

        <h2 className="auth-title">إنشاء حساب جديد ✨</h2>
        <p className="auth-subtitle">ابدأ بإدارة فواتيرك وعملائك بكل سهولة واحترافية</p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="الاسم الكامل"
              placeholder="محمد أحمد"
              {...register('name')}
              error={errors.name?.message}
            />
            <Input
              label="اسم الشركة / النشاط"
              placeholder="مؤسسة التقنية"
              {...register('businessName')}
              error={errors.businessName?.message}
            />
          </div>

          <Input
            label="البريد الإلكتروني"
            type="email"
            placeholder="name@company.com"
            {...register('email')}
            error={errors.email?.message}
            dir="ltr"
          />
          
          <Input
            label="كلمة المرور"
            type="password"
            placeholder="••••••••"
            {...register('password')}
            error={errors.password?.message}
            dir="ltr"
          />

          <div className="form-group">
            <label className="form-label">العملة الافتراضية</label>
            <select className="form-select" {...register('currency')}>
              <option value="SAR">ريال سعودي (SAR)</option>
              <option value="AED">درهم إماراتي (AED)</option>
              <option value="EGP">جنيه مصري (EGP)</option>
            </select>
            {errors.currency && <div className="form-error">{errors.currency.message}</div>}
          </div>

          <Button type="submit" block isLoading={isLoading} className="mt-4">
            إنشاء حساب
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          لديك حساب بالفعل؟{' '}
          <Link href="/login" className="text-[--primary] font-semibold hover:underline">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  )
}
