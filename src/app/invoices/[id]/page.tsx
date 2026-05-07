'use client'
import { useState, useEffect, use, useRef, useCallback } from 'react'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import { QRCodeSVG } from 'qrcode.react'
import { generateZatcaQr } from '@/lib/zatca'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SkeletonCard, SkeletonTable } from '@/components/shared/Skeleton'
import { formatCurrency, formatDateShort, getStatusLabel, getStatusVariant, buildWhatsAppMessage, normalisePhone } from '@/lib/utils'

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unitPrice: string | number
  total: string | number
}

interface Invoice {
  id: string
  invoiceNumber: string
  type: 'invoice' | 'quote'
  status: string
  subtotal: string | number
  vatAmount: string | number
  totalAmount: string | number
  createdAt: string
  dueDate: string
  notes: string | null
  client: { id: string; name: string; phone: string; email: string | null; city: string | null }
  items: InvoiceItem[]
  payment?: { paidAt: string; method: string } | null
}

export default function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { data: session } = useSession()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [paymentData, setPaymentData] = useState({ method: 'cash', notes: '' })
  const [isPaying, setIsPaying] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  const fetchInvoice = useCallback(async () => {
    try {
      const res = await fetch(`/api/invoices/${id}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setInvoice(data.invoice)
    } catch {
      toast.error('حدث خطأ أثناء تحميل الفاتورة')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchInvoice()
  }, [fetchInvoice])

  const handleDelete = async () => {
    if (!confirm('هل أنت متأكد من حذف هذه الفاتورة؟')) return
    try {
      const res = await fetch(`/api/invoices/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('تم حذف الفاتورة بنجاح')
      router.push('/invoices')
    } catch {
      toast.error('حدث خطأ أثناء الحذف')
    }
  }

  const handleConvertToInvoice = async () => {
    if (!confirm('هل أنت متأكد من تحويل هذا العرض إلى فاتورة؟')) return
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'invoice' })
      })
      if (!res.ok) throw new Error()
      toast.success('تم تحويل العرض إلى فاتورة بنجاح')
      fetchInvoice()
    } catch {
      toast.error('حدث خطأ أثناء التحويل')
    }
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!invoice) return
    setIsPaying(true)
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId: id, amount: Number(invoice.totalAmount), ...paymentData })
      })
      if (!res.ok) throw new Error()
      toast.success('تم تسجيل الدفع بنجاح')
      setIsPaymentModalOpen(false)
      fetchInvoice()
    } catch {
      toast.error('حدث خطأ أثناء تسجيل الدفع')
    } finally {
      setIsPaying(false)
    }
  }

  const handleWhatsApp = () => {
    if (!invoice?.client.phone) return toast.error('رقم هاتف العميل غير متوفر')
    const phone = normalisePhone(invoice.client.phone)
    const currency = session?.user?.currency || 'SAR'
    const msg = buildWhatsAppMessage({
      clientName:    invoice.client.name,
      invoiceNumber: invoice.invoiceNumber,
      amount:        formatCurrency(invoice.totalAmount, currency),
      dueDate:       formatDateShort(invoice.dueDate),
      businessName:  session?.user?.businessName || '',
    })
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank')
  }

  const handleDownloadPDF = async () => {
    if (!printRef.current || !invoice) return
    setIsGeneratingPDF(true)
    try {
      const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`invoice_${invoice.invoiceNumber}.pdf`)
    } catch {
      toast.error('حدث خطأ أثناء تصدير PDF')
    } finally {
      setIsGeneratingPDF(false)
    }
  }


  if (loading) return (
    <AppLayout title="جاري التحميل...">
      <SkeletonCard /><SkeletonTable />
    </AppLayout>
  )

  if (!invoice) return (
    <AppLayout title="فاتورة غير موجودة">
      <div className="alert alert-danger">الفاتورة غير موجودة أو تم حذفها</div>
    </AppLayout>
  )

  const currency = session?.user?.currency || 'SAR'

  return (
    <AppLayout title={invoice.type === 'quote' ? `عرض سعر ${invoice.invoiceNumber}` : `فاتورة ${invoice.invoiceNumber}`} subtitle={`للعميل: ${invoice.client.name}`}>
      {/* Action Buttons (Hidden in Print) */}
      <div className="flex gap-3 mb-6 no-print flex-wrap">
        <Button onClick={() => window.print()} variant="outline" icon={<span className="text-xl">🖨️</span>}>
          طباعة
        </Button>
        <Button onClick={handleDownloadPDF} isLoading={isGeneratingPDF} variant="outline" icon={<span className="text-xl">📄</span>}>
          تحميل PDF
        </Button>
        <Button onClick={handleWhatsApp} variant="outline" className="text-[#25D366] border-[#25D366] hover:bg-[#25D366]/10" icon={<span className="text-xl">💬</span>}>
          إرسال عبر واتساب
        </Button>
        
        {invoice.type === 'quote' ? (
          <Button onClick={handleConvertToInvoice} variant="success" icon={<span className="text-xl">✨</span>}>
            تحويل إلى فاتورة
          </Button>
        ) : (
          invoice.status !== 'paid' && (
            <Button onClick={() => setIsPaymentModalOpen(true)} variant="success" icon={<span className="text-xl">✅</span>}>
              تحديد كمدفوع
            </Button>
          )
        )}
        <Button onClick={handleDelete} variant="ghost" className="text-[--danger] hover:bg-red-50 ms-auto">
          حذف
        </Button>
      </div>

      {/* Printable Invoice Area */}
      <Card className="bg-white" ref={printRef}>
        <div className="flex justify-between items-start mb-8 pb-8 border-b border-gray-100">
          <div className="flex items-center gap-4">
            {session?.user?.logoUrl && (
              <img src={session.user.logoUrl} alt="Logo" className="w-16 h-16 object-contain" crossOrigin="anonymous" />
            )}
            <div>
              <h1 className="text-3xl font-black text-[--primary] mb-2">{session?.user?.businessName}</h1>
              <div className="text-gray-500">
                {session?.user?.email}
                {session?.user?.vatNumber && <div className="mt-1">الرقم الضريبي: {session?.user?.vatNumber}</div>}
              </div>
            </div>
          </div>
          <div className="text-left">
            <h2 className="text-2xl font-bold text-gray-800">{invoice.type === 'quote' ? 'عرض سعر' : 'فاتورة ضريبية'}</h2>
            <div className="text-gray-500 mt-2 font-semibold">رقم {invoice.invoiceNumber}</div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between border-b border-gray-100 pb-8 mb-8">
          <div className="mb-6 md:mb-0">
            <div className="text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">إلى العميل</div>
            <div className="text-lg font-bold text-gray-800">{invoice.client.name}</div>
            {invoice.client.phone && <div className="text-gray-600 mt-1" dir="ltr">{invoice.client.phone}</div>}
            {invoice.client.email && <div className="text-gray-600">{invoice.client.email}</div>}
            {invoice.client.city && <div className="text-gray-600">{invoice.client.city}</div>}
          </div>
          
          <div className="flex gap-6">
            <div className="bg-gray-50 p-6 rounded-xl min-w-[240px]">
              <div className="flex justify-between mb-3 border-b border-gray-200 pb-3">
                <span className="text-gray-500">تاريخ الإصدار</span>
                <span className="font-semibold">{formatDateShort(invoice.createdAt)}</span>
              </div>
              <div className="flex justify-between mb-3 border-b border-gray-200 pb-3">
                <span className="text-gray-500">تاريخ الاستحقاق</span>
                <span className="font-semibold">{formatDateShort(invoice.dueDate)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">الحالة</span>
                <Badge variant={getStatusVariant(invoice.status)} className="no-print">
                  {getStatusLabel(invoice.status)}
                </Badge>
                <span className="font-bold hidden print:block">{getStatusLabel(invoice.status)}</span>
              </div>
            </div>

            {invoice.type === 'invoice' && session?.user?.vatNumber && (
              <div className="flex items-center justify-center bg-gray-50 p-4 rounded-xl">
                <QRCodeSVG 
                  value={generateZatcaQr(
                    session.user.businessName,
                    session.user.vatNumber,
                    new Date(invoice.createdAt).toISOString(),
                    invoice.totalAmount.toString(),
                    invoice.vatAmount.toString()
                  )}
                  size={120}
                />
              </div>
            )}
          </div>
        </div>

        <div className="table-container mb-8">
          <table className="items-table">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-right">الوصف</th>
                <th className="text-center w-24">الكمية</th>
                <th className="text-center w-32">السعر</th>
                <th className="text-left w-32">المجموع</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item: InvoiceItem) => (
                <tr key={item.id}>
                  <td className="py-4 font-medium">{item.description}</td>
                  <td className="text-center py-4">{item.quantity}</td>
                  <td className="text-center py-4" dir="ltr">{formatCurrency(item.unitPrice, currency)}</td>
                  <td className="text-left font-semibold py-4 bg-gray-50 rounded-lg">{formatCurrency(item.total, currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start pt-4">
          <div className="w-full md:w-1/2 mb-6 md:mb-0 text-gray-500 text-sm pe-8">
            {invoice.notes && (
              <>
                <div className="font-bold text-gray-700 mb-2">ملاحظات:</div>
                <p className="whitespace-pre-wrap">{invoice.notes}</p>
              </>
            )}
          </div>
          
          <div className="w-full md:w-[320px] bg-gray-50 rounded-xl p-6">
            <div className="flex justify-between mb-4">
              <span className="text-gray-600">المجموع الفرعي</span>
              <span className="font-semibold">{formatCurrency(invoice.subtotal, currency)}</span>
            </div>
            {Number(invoice.vatAmount) > 0 && (
              <div className="flex justify-between mb-4">
                <span className="text-gray-600">الضريبة (15%)</span>
                <span className="font-semibold">{formatCurrency(invoice.vatAmount, currency)}</span>
              </div>
            )}
            <div className="flex justify-between pt-4 border-t-2 border-[--primary]">
              <span className="font-bold text-lg">الإجمالي</span>
              <span className="font-black text-xl text-[--primary]">{formatCurrency(invoice.totalAmount, currency)}</span>
            </div>
            {invoice.status === 'paid' && invoice.payment && (
              <div className="mt-4 pt-4 border-t border-gray-200 text-sm text-center text-green-600 font-bold bg-green-50 p-2 rounded">
                تم الدفع في {formatDateShort(invoice.payment.paidAt)} ({invoice.payment.method === 'cash' ? 'نقدي' : 'تحويل بنكي'})
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Payment Modal */}
      {isPaymentModalOpen && (
        <div className="modal-overlay no-print" onClick={() => setIsPaymentModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">تسجيل دفعة</h3>
            <form onSubmit={handlePayment}>
              <div className="bg-gray-50 p-4 rounded-lg mb-4 text-center">
                <div className="text-sm text-gray-500 mb-1">المبلغ المستحق</div>
                <div className="text-2xl font-black text-[--primary]">{formatCurrency(invoice.totalAmount, currency)}</div>
              </div>

              <div className="form-group">
                <label className="form-label">طريقة الدفع</label>
                <select 
                  className="form-select"
                  value={paymentData.method}
                  onChange={e => setPaymentData({...paymentData, method: e.target.value})}
                >
                  <option value="bank_transfer">تحويل بنكي</option>
                  <option value="cash">نقدي</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">ملاحظات الدفع (اختياري)</label>
                <textarea 
                  className="form-textarea"
                  value={paymentData.notes}
                  onChange={e => setPaymentData({...paymentData, notes: e.target.value})}
                  placeholder="رقم الحوالة أو ملاحظات أخرى..."
                />
              </div>

              <div className="modal-actions">
                <Button type="button" variant="ghost" onClick={() => setIsPaymentModalOpen(false)}>إلغاء</Button>
                <Button type="submit" variant="success" isLoading={isPaying}>تأكيد الدفع</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
