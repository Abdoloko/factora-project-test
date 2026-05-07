'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/shared/EmptyState'
import { SkeletonTable } from '@/components/shared/Skeleton'
import { formatCurrency, formatDateShort, getStatusLabel, getStatusVariant } from '@/lib/utils'

interface Invoice {
  id: string
  invoiceNumber: string
  client: { name: string; phone: string }
  createdAt: string
  dueDate: string
  totalAmount: string | number
  status: string
}

export default function InvoicesPage() {
  const { data: session } = useSession()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const fetchInvoices = useCallback(async () => {
    setLoading(true)
    try {
      const query = new URLSearchParams()
      if (search) query.append('search', search)
      if (statusFilter !== 'all') query.append('status', statusFilter)
      const res = await fetch(`/api/invoices?${query.toString()}`)
      const data = await res.json()
      setInvoices(data.invoices || [])
    } catch {
      toast.error('حدث خطأ أثناء تحميل الفواتير')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => {
    fetchInvoices()
  }, [fetchInvoices])


  const currency = session?.user?.currency || 'SAR'

  return (
    <AppLayout
      title="الفواتير"
      actions={<Link href="/invoices/new" className="btn btn-primary">فاتورة جديدة</Link>}
    >
      <div className="filters-bar mb-6">
        <Input 
          placeholder="ابحث برقم الفاتورة أو العميل..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-[300px]"
        />
        <select 
          className="form-select w-auto" 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">جميع الحالات</option>
          <option value="paid">مدفوعة</option>
          <option value="unpaid">غير مدفوعة</option>
          <option value="overdue">متأخرة</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable />
      ) : invoices.length === 0 ? (
        <EmptyState
          title="لا توجد فواتير"
          description={search || statusFilter !== 'all' ? 'لم يتم العثور على نتائج مطابقة للبحث' : 'قم بإنشاء فاتورتك الأولى الآن'}
          action={!search && statusFilter === 'all' && <Link href="/invoices/new" className="btn btn-primary">إنشاء فاتورة</Link>}
        />
      ) : (
        <Card noPadding>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>رقم الفاتورة</th>
                  <th>العميل</th>
                  <th>تاريخ الإصدار</th>
                  <th>تاريخ الاستحقاق</th>
                  <th>المبلغ الإجمالي</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv: any) => (
                  <tr key={inv.id}>
                    <td className="font-semibold">{inv.invoiceNumber}</td>
                    <td>{inv.client.name}</td>
                    <td>{formatDateShort(inv.createdAt)}</td>
                    <td className={inv.status === 'overdue' ? 'text-[--danger] font-semibold' : ''}>
                      {formatDateShort(inv.dueDate)}
                    </td>
                    <td className="font-bold">{formatCurrency(inv.totalAmount, currency)}</td>
                    <td>
                      <Badge variant={getStatusVariant(inv.status)}>
                        {getStatusLabel(inv.status)}
                      </Badge>
                    </td>
                    <td>
                      <Link href={`/invoices/${inv.id}`} className="btn btn-ghost btn-sm">
                        عرض وتفاصيل
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </AppLayout>
  )
}
