'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { EmptyState } from '@/components/shared/EmptyState'
import { SkeletonTable } from '@/components/shared/Skeleton'
import { formatCurrency } from '@/lib/utils'

interface Client {
  id: string
  name: string
  phone: string
  totalInvoices: number
  totalUnpaid: number
}

export default function ClientsPage() {
  const { data: session } = useSession()
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', city: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchClients = useCallback(async () => {
    try {
      const res = await fetch('/api/clients')
      const data = await res.json()
      setClients(data.clients || [])
    } catch {
      toast.error('حدث خطأ أثناء تحميل العملاء')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchClients()
  }, [fetchClients])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'فشل في الإضافة')
      toast.success('تم إضافة العميل بنجاح')
      setIsModalOpen(false)
      setFormData({ name: '', phone: '', email: '', city: '' })
      fetchClients()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'حدث خطأ أثناء إضافة العميل')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا العميل؟ سيتم حذف جميع فواتيره أيضاً.')) return
    try {
      const res = await fetch(`/api/clients/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('تم حذف العميل بنجاح')
      setClients(prev => prev.filter(c => c.id !== id))
    } catch {
      toast.error('حدث خطأ أثناء الحذف')
    }
  }

  const filteredClients = clients.filter(c =>
    c.name.includes(search) || c.phone.includes(search)
  )

  const currency = session?.user?.currency || 'SAR'


  return (
    <AppLayout
      title="العملاء"
      actions={
        <Button onClick={() => setIsModalOpen(true)} icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>}>
          إضافة عميل
        </Button>
      }
    >
      <div className="filters-bar mb-6">
        <Input 
          placeholder="ابحث بالاسم أو رقم الهاتف..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-md"
        />
      </div>

      {loading ? (
        <SkeletonTable />
      ) : filteredClients.length === 0 ? (
        <EmptyState
          title="لا يوجد عملاء"
          description={search ? 'لم يتم العثور على نتائج للبحث' : 'قم بإضافة عميلك الأول للبدء في إصدار الفواتير'}
          action={!search && <Button onClick={() => setIsModalOpen(true)}>إضافة عميل جديد</Button>}
        />
      ) : (
        <Card noPadding>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>اسم العميل</th>
                  <th>رقم الهاتف</th>
                  <th>إجمالي الفواتير</th>
                  <th>المبلغ المستحق</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client: any) => (
                  <tr key={client.id}>
                    <td className="font-semibold">{client.name}</td>
                    <td dir="ltr" className="text-right">{client.phone}</td>
                    <td>{client.totalInvoices}</td>
                    <td className="font-bold text-[--danger]">
                      {client.totalUnpaid > 0 ? formatCurrency(client.totalUnpaid, currency) : '-'}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <Link href={`/clients/${client.id}`} className="btn btn-ghost btn-sm">
                          عرض
                        </Link>
                        <button onClick={() => handleDelete(client.id)} className="btn btn-ghost btn-sm text-[--danger] hover:bg-red-50">
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">إضافة عميل جديد</h3>
            <form onSubmit={handleCreate}>
              <Input 
                label="اسم العميل" 
                required 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
              <Input 
                label="رقم الهاتف" 
                required 
                dir="ltr"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
              <Input 
                label="البريد الإلكتروني (اختياري)" 
                type="email" 
                dir="ltr"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
              <Input 
                label="المدينة (اختياري)" 
                value={formData.city}
                onChange={e => setFormData({...formData, city: e.target.value})}
              />
              
              <div className="modal-actions">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" isLoading={isSubmitting}>
                  حفظ العميل
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
