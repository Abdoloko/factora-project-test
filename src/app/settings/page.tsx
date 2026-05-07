'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { settingsSchema, SettingsInput } from '@/lib/validations'
import { SkeletonCard } from '@/components/shared/Skeleton'

export default function SettingsPage() {
  const { data: session, update } = useSession()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema)
  })

  const logoUrl = watch('logoUrl')

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me')
        const data = await res.json()
        if (data.user) {
          reset({
            name: data.user.name || '',
            email: data.user.email || '',
            businessName: data.user.businessName || '',
            vatNumber: data.user.vatNumber || '',
            currency: data.user.currency || 'SAR',
            logoUrl: data.user.logoUrl || ''
          })
        }
      } catch (e) {
        toast.error('حدث خطأ أثناء تحميل الإعدادات')
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [reset])

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      toast.error('حجم الصورة يجب أن يكون أقل من 2 ميغابايت')
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setValue('logoUrl', reader.result as string, { shouldDirty: true })
    }
    reader.readAsDataURL(file)
  }

  const onSubmit = async (data: SettingsInput) => {
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const result = await res.json()
      
      if (!res.ok) throw new Error(result.error)
      
      await update({
        name: data.name,
        email: data.email,
        businessName: data.businessName,
        currency: data.currency,
        vatNumber: data.vatNumber,
        logoUrl: data.logoUrl
      })
      
      toast.success('تم حفظ الإعدادات بنجاح')
    } catch (e: any) {
      toast.error(e.message || 'حدث خطأ أثناء حفظ الإعدادات')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <AppLayout title="الإعدادات"><SkeletonCard /></AppLayout>

  return (
    <AppLayout title="الإعدادات" subtitle="إدارة تفضيلات الحساب والشركة">
      <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl">
        <Card className="mb-8">
          <h3 className="section-title">بيانات الشركة</h3>
          
          <div className="mb-6">
            <label className="form-label block mb-2">شعار الشركة (يظهر في الفواتير)</label>
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 shrink-0">
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo preview" className="w-full h-full object-contain" />
                ) : (
                  <span className="text-gray-400 text-sm">لا يوجد شعار</span>
                )}
              </div>
              <div>
                <input 
                  type="file" 
                  accept="image/png, image/jpeg, image/svg+xml"
                  className="hidden" 
                  id="logo-upload"
                  onChange={handleLogoUpload}
                />
                <label 
                  htmlFor="logo-upload"
                  className="btn btn-outline cursor-pointer mb-2 inline-block"
                >
                  اختيار صورة
                </label>
                {logoUrl && (
                  <Button type="button" variant="ghost" className="text-red-500 hover:bg-red-50 ms-2" onClick={() => setValue('logoUrl', '')}>
                    إزالة
                  </Button>
                )}
                <p className="text-xs text-gray-500">صيغ مدعومة: JPG, PNG, SVG. الحد الأقصى: 2MB.</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="اسم الشركة / النشاط"
              {...register('businessName')}
              error={errors.businessName?.message}
            />
            <Input
              label="الرقم الضريبي (اختياري)"
              {...register('vatNumber')}
              error={errors.vatNumber?.message}
              dir="ltr"
            />
            
            <div className="form-group col-span-1 md:col-span-2">
              <label className="form-label">العملة الافتراضية للفواتير</label>
              <select className="form-select max-w-sm" {...register('currency')}>
                <option value="SAR">ريال سعودي (SAR)</option>
                <option value="AED">درهم إماراتي (AED)</option>
                <option value="EGP">جنيه مصري (EGP)</option>
              </select>
              {errors.currency && <div className="form-error">{errors.currency.message}</div>}
              <p className="text-xs text-gray-500 mt-2">ملاحظة: تغيير العملة سيؤثر على الفواتير الجديدة فقط.</p>
            </div>
          </div>
        </Card>

        <Card className="mb-8">
          <h3 className="section-title">البيانات الشخصية</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="الاسم الكامل"
              {...register('name')}
              error={errors.name?.message}
            />
            <Input
              label="البريد الإلكتروني"
              type="email"
              dir="ltr"
              {...register('email')}
              error={errors.email?.message}
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" isLoading={saving}>
            حفظ الإعدادات
          </Button>
        </div>
      </form>
    </AppLayout>
  )
}
