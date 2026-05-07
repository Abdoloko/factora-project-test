'use client'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatCurrency, formatDateShort, getStatusLabel, getStatusVariant } from '@/lib/utils'

interface Invoice {
  id: string
  invoiceNumber: string
  totalAmount: string | number
  status: string
  dueDate: string
  createdAt: string
  client: { name: string }
}

interface RecentInvoicesProps {
  invoices: Invoice[]
  currency: string
}

export function RecentInvoices({ invoices, currency }: RecentInvoicesProps) {
  return (
    <Card noPadding>
      <div className="card-header flex justify-between items-center pb-4 border-b border-gray-100">
        <h3 className="section-title mb-0">أحدث الفواتير</h3>
        <Link href="/invoices" className="text-sm font-semibold text-[--primary] hover:underline">
          عرض الكل
        </Link>
      </div>
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>رقم الفاتورة</th>
              <th>العميل</th>
              <th>المبلغ</th>
              <th>الحالة</th>
              <th>التاريخ</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-500">
                  لا توجد فواتير حديثة
                </td>
              </tr>
            ) : (
              invoices.slice(0, 5).map(inv => (
                <tr key={inv.id} className="cursor-pointer" onClick={() => window.location.href = `/invoices/${inv.id}`}>
                  <td className="font-semibold">{inv.invoiceNumber}</td>
                  <td>{inv.client.name}</td>
                  <td className="font-bold">{formatCurrency(inv.totalAmount, currency)}</td>
                  <td>
                    <Badge variant={getStatusVariant(inv.status)}>
                      {getStatusLabel(inv.status)}
                    </Badge>
                  </td>
                  <td>{formatDateShort(inv.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
