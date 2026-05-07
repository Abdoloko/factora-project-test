'use client'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/lib/utils'

export default function NewInvoicePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const defaultClientId = searchParams.get('clientId') || ''
  const { data: session } = useSession()
  
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    clientId: defaultClientId,
    invoiceNumber: '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
    applyVat: true,
    type: 'invoice',
    currency: '',
    items: [{ description: '', quantity: 1, unitPrice: 0 }]
  })

  useEffect(() => {
    const fetchClients = async () => {
      const res = await fetch('/api/clients')
      const data = await res.json()
      setClients(data.clients || [])
    }
    fetchClients()
  }, [])

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, unitPrice: 0 }]
    })
  }

  const handleRemoveItem = (index: number) => {
    if (formData.items.length === 1) return
    const newItems = [...formData.items]
    newItems.splice(index, 1)
    setFormData({ ...formData, items: newItems })
  }

  const handleItemChange = (index: number, field: string, value: string | number) => {
    const newItems = [...formData.items]
    newItems[index] = { ...newItems[index], [field]: value }
    setFormData({ ...formData, items: newItems })
  }

  const calculateTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
    const vat = formData.applyVat ? subtotal * 0.15 : 0
    return { subtotal, vat, total: subtotal + vat }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.clientId) return toast.error('يرجى اختيار العميل')
    if (formData.items.some(i => !i.description || i.quantity < 1 || i.unitPrice < 0)) {
      return toast.error('يرجى التأكد من صحة بيانات البنود')
    }

    setLoading(true)
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error)
      
      toast.success('تم إنشاء الفاتورة بنجاح')
      router.push(`/invoices/${data.invoice.id}`)
    } catch (e: any) {
      toast.error(e.message || 'حدث خطأ أثناء إنشاء الفاتورة')
    } finally {
      setLoading(false)
    }
  }

  const totals = calculateTotals()
  const currency = formData.currency || session?.user?.currency || 'SAR'

  return (
    <AppLayout title="فاتورة جديدة">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <h3 className="section-title">بيانات أساسية</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group col-span-2">
                  <label className="form-label">العميل <span className="required">*</span></label>
                  <select 
                    className="form-select" 
                    value={formData.clientId} 
                    onChange={e => setFormData({...formData, clientId: e.target.value})}
                    required
                  >
                    <option value="">اختر العميل...</option>
                    {clients.map((c: any) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                
                <Input
                  label="رقم الفاتورة (يترك فارغاً للتوليد التلقائي)"
                  dir="ltr"
                  value={formData.invoiceNumber}
                  onChange={e => setFormData({...formData, invoiceNumber: e.target.value})}
                  placeholder="INV-001"
                />
                <Input
                  type="date"
                  label="تاريخ الاستحقاق"
                  required
                  value={formData.dueDate}
                  onChange={e => setFormData({...formData, dueDate: e.target.value})}
                />
                
                <div className="form-group">
                  <label className="form-label">نوع المستند</label>
                  <select 
                    className="form-select" 
                    value={formData.type} 
                    onChange={e => setFormData({...formData, type: e.target.value})}
                  >
                    <option value="invoice">فاتورة ضريبية</option>
                    <option value="quote">عرض سعر (Quotation)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">العملة</label>
                  <select 
                    className="form-select" 
                    value={formData.currency} 
                    onChange={e => setFormData({...formData, currency: e.target.value})}
                  >
                    <option value="">{session?.user?.currency || 'SAR'} (الافتراضية)</option>
                    <option value="SAR">SAR (ريال سعودي)</option>
                    <option value="AED">AED (درهم إماراتي)</option>
                    <option value="EGP">EGP (جنيه مصري)</option>
                  </select>
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex justify-between items-center mb-4">
                <h3 className="section-title mb-0">بنود الفاتورة</h3>
                <Button type="button" variant="outline" size="sm" onClick={handleAddItem} icon={<span className="text-lg leading-none">+</span>}>
                  إضافة بند
                </Button>
              </div>

              <div className="table-container mb-4">
                <table className="items-table">
                  <thead>
                    <tr>
                      <th className="w-1/2">الوصف</th>
                      <th className="w-16 text-center">الكمية</th>
                      <th className="w-32 text-center">سعر الوحدة</th>
                      <th className="w-32 text-center">الإجمالي</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.items.map((item, index) => (
                      <tr key={index}>
                        <td>
                          <input 
                            className="form-input py-2" 
                            placeholder="وصف الخدمة أو المنتج" 
                            required
                            value={item.description}
                            onChange={e => handleItemChange(index, 'description', e.target.value)}
                          />
                        </td>
                        <td>
                          <input 
                            type="number" 
                            className="form-input py-2 text-center" 
                            min="1" 
                            required
                            value={item.quantity}
                            onChange={e => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                          />
                        </td>
                        <td>
                          <input 
                            type="number" 
                            className="form-input py-2 text-center" 
                            min="0" 
                            step="0.01" 
                            required
                            dir="ltr"
                            value={item.unitPrice}
                            onChange={e => handleItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                          />
                        </td>
                        <td className="text-center font-semibold bg-gray-50 rounded-md">
                          {formatCurrency(item.quantity * item.unitPrice, currency)}
                        </td>
                        <td className="text-center">
                          <button 
                            type="button" 
                            onClick={() => handleRemoveItem(index)}
                            disabled={formData.items.length === 1}
                            className="text-[--danger] opacity-60 hover:opacity-100 disabled:opacity-20 p-2"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div className="form-group mb-0">
                <label className="form-label">ملاحظات الفاتورة</label>
                <textarea 
                  className="form-textarea" 
                  placeholder="شروط الدفع أو أية ملاحظات أخرى..."
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                ></textarea>
              </div>
            </Card>
          </div>

          <div>
            <div className="summary-box sticky top-24">
              <h3 className="section-title">ملخص الفاتورة</h3>
              
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
                <label className="font-semibold cursor-pointer select-none flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 accent-[--primary]"
                    checked={formData.applyVat}
                    onChange={e => setFormData({...formData, applyVat: e.target.checked})}
                  />
                  تطبيق ضريبة القيمة المضافة (15%)
                </label>
              </div>

              <div className="summary-row">
                <span className="text-gray-500">المجموع الفرعي</span>
                <span className="font-semibold">{formatCurrency(totals.subtotal, currency)}</span>
              </div>
              
              {formData.applyVat && (
                <div className="summary-row text-gray-500">
                  <span>الضريبة (15%)</span>
                  <span>{formatCurrency(totals.vat, currency)}</span>
                </div>
              )}
              
              <div className="summary-row total">
                <span>الإجمالي</span>
                <span>{formatCurrency(totals.total, currency)}</span>
              </div>

              <Button type="submit" block size="lg" className="mt-8" isLoading={loading}>
                حفظ وإنشاء {formData.type === 'quote' ? 'عرض السعر' : 'الفاتورة'}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </AppLayout>
  )
}
