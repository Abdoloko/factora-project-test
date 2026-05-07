'use client'
import { useState, useEffect, use } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { StatCard } from '@/components/dashboard/StatCard'
import { SkeletonCard, SkeletonTable } from '@/components/shared/Skeleton'
import { formatCurrency, formatDateShort, getStatusLabel, getStatusVariant } from '@/lib/utils'

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: session } = useSession()
  const [client, setClient] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchClient = async () => {
      try {
        const res = await fetch(`/api/clients/${id}`)
        if (!res.ok) throw new Error()
        const data = await res.json()
        setClient(data.client)
      } catch (e) {
        toast.error('حدث خطأ أثناء تحميل بيانات العميل')
      } finally {
        setLoading(false)
      }
    }
    fetchClient()
  }, [id])

  if (loading) return (
    <AppLayout title="جاري التحميل...">
      <div className="stat-grid mb-8"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>
      <SkeletonTable />
    </AppLayout>
  )

  if (!client) return (
    <AppLayout title="عميل غير موجود">
      <div className="alert alert-danger">العميل غير موجود أو تم حذفه</div>
    </AppLayout>
  )

  const currency = session?.user?.currency || 'SAR'
  const totalInvoices = client.invoices.length
  const totalPaid = client.invoices.filter((i:any) => i.status === 'paid').reduce((s:number, i:any) => s + Number(i.totalAmount), 0)
  const totalUnpaid = client.invoices.filter((i:any) => i.status !== 'paid').reduce((s:number, i:any) => s + Number(i.totalAmount), 0)

  return (
    <AppLayout 
      title={client.name} 
      subtitle={`العميل منذ ${formatDateShort(client.createdAt)}`}
      actions={<Link href={`/invoices/new?clientId=${client.id}`} className="btn btn-primary">فاتورة جديدة</Link>}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <Card>
          <h3 className="section-title">بيانات العميل</h3>
          <div className="space-y-4">
            <div>
              <div className="text-sm text-gray-500 mb-1">رقم الهاتف</div>
              <div className="font-semibold" dir="ltr">{client.phone}</div>
            </div>
            {client.email && (
              <div>
                <div className="text-sm text-gray-500 mb-1">البريد الإلكتروني</div>
                <div className="font-semibold" dir="ltr">{client.email}</div>
              </div>
            )}
            {client.city && (
              <div>
                <div className="text-sm text-gray-500 mb-1">المدينة</div>
                <div className="font-semibold">{client.city}</div>
              </div>
            )}
          </div>
        </Card>

        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          <StatCard title="إجمالي الفواتير" value={totalInvoices} color="purple" icon={<span className="text-xl">📄</span>} />
          <StatCard title="المبالغ المدفوعة" value={formatCurrency(totalPaid, currency)} color="green" icon={<span className="text-xl">✅</span>} />
          <div className="col-span-2">
            <StatCard title="المبالغ المستحقة" value={formatCurrency(totalUnpaid, currency)} color={totalUnpaid > 0 ? "red" : "green"} icon={<span className="text-xl">💰</span>} />
          </div>
        </div>
      </div>

      <h3 className="section-title">فواتير العميل</h3>
      <Card noPadding>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>رقم الفاتورة</th>
                <th>التاريخ</th>
                <th>تاريخ الاستحقاق</th>
                <th>المبلغ</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {client.invoices.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">لا توجد فواتير لهذا العميل</td></tr>
              ) : (
                client.invoices.map((inv: any) => (
                  <tr key={inv.id} className="cursor-pointer" onClick={() => window.location.href = `/invoices/${inv.id}`}>
                    <td className="font-semibold">{inv.invoiceNumber}</td>
                    <td>{formatDateShort(inv.createdAt)}</td>
                    <td className={new Date(inv.dueDate) < new Date() && inv.status !== 'paid' ? 'text-[--danger] font-semibold' : ''}>
                      {formatDateShort(inv.dueDate)}
                    </td>
                    <td className="font-bold">{formatCurrency(inv.totalAmount, currency)}</td>
                    <td>
                      <Badge variant={getStatusVariant(inv.status)}>
                        {getStatusLabel(inv.status)}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AppLayout>
  )
}
