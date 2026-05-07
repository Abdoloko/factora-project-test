import { clsx, type ClassValue } from 'clsx'

// ─── Class merge helper ───────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

// ─── Types ───────────────────────────────────────────────────
export type InvoiceStatus = 'paid' | 'unpaid' | 'overdue'
export type Currency = 'SAR' | 'AED' | 'EGP'

// ─── Currency ────────────────────────────────────────────────
const CURRENCY_SYMBOLS: Record<Currency | string, string> = {
  SAR: 'ر.س',
  AED: 'د.إ',
  EGP: 'ج.م',
}

export function formatCurrency(amount: number | string, currency: string = 'SAR'): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  if (isNaN(num)) return `0.00 ${CURRENCY_SYMBOLS[currency] || currency}`

  const formatted = num.toLocaleString('ar-SA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `${formatted} ${CURRENCY_SYMBOLS[currency] || currency}`
}

// ─── Dates ───────────────────────────────────────────────────
export function formatDate(date: string | Date): string {
  const d = date instanceof Date ? date : new Date(date)
  if (isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function formatDateShort(date: string | Date): string {
  const d = date instanceof Date ? date : new Date(date)
  if (isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('ar-SA', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

export function isOverdue(dueDate: string | Date, status: string): boolean {
  if (status === 'paid') return false
  const d = dueDate instanceof Date ? dueDate : new Date(dueDate)
  return d < new Date()
}

export function resolveStatus(status: string, dueDate: string | Date): InvoiceStatus {
  if (status === 'paid') return 'paid'
  const d = dueDate instanceof Date ? dueDate : new Date(dueDate)
  if (d < new Date()) return 'overdue'
  return 'unpaid'
}

// ─── Invoice helpers ──────────────────────────────────────────
export function generateInvoiceNumber(count: number): string {
  return `INV-${String(count + 1).padStart(3, '0')}`
}

export function calcInvoiceTotals(
  items: { quantity: number; unitPrice: number }[],
  applyVat: boolean
) {
  const subtotal = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0)
  const vatAmount = applyVat ? parseFloat((subtotal * 0.15).toFixed(2)) : 0
  const totalAmount = parseFloat((subtotal + vatAmount).toFixed(2))
  return { subtotal, vatAmount, totalAmount }
}

// ─── Status ───────────────────────────────────────────────────
export const STATUS_LABELS: Record<string, string> = {
  paid:    'مدفوع',
  unpaid:  'غير مدفوع',
  overdue: 'متأخر',
}

export const STATUS_BADGE: Record<string, 'success' | 'warning' | 'danger'> = {
  paid:    'success',
  unpaid:  'warning',
  overdue: 'danger',
}

export function getStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status
}

/** Returns the Badge `variant` prop directly */
export function getStatusVariant(status: string): 'success' | 'warning' | 'danger' {
  return STATUS_BADGE[status] ?? 'warning'
}

/** @deprecated use getStatusVariant */
export function getStatusColor(status: string): string {
  return `badge-${getStatusVariant(status)}`
}

// ─── Arabic chart labels ──────────────────────────────────────
const ARABIC_MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
]

export function getArabicMonth(monthIndex: number): string {
  return ARABIC_MONTHS[monthIndex] ?? ''
}

// ─── WhatsApp ─────────────────────────────────────────────────
/** Normalises phone numbers to international format for wa.me */
export function normalisePhone(phone: string, defaultCountryCode = '966'): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0')) return defaultCountryCode + digits.slice(1)
  return digits
}

export function buildWhatsAppMessage(params: {
  clientName: string
  invoiceNumber: string
  amount: string
  dueDate: string
  businessName: string
}): string {
  const { clientName, invoiceNumber, amount, dueDate, businessName } = params
  return encodeURIComponent(
    `مرحباً ${clientName}،\nهذا تذكير بفاتورة رقم ${invoiceNumber}\nبمبلغ ${amount}\nتاريخ الاستحقاق: ${dueDate}\nمن: ${businessName}\nشكراً لتعاملكم معنا 🙏`
  )
}

// ─── API helpers ──────────────────────────────────────────────
/** Thin fetch wrapper that throws on non-OK responses with the server error message */
export async function apiFetch<T = unknown>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? `طلب فاشل (${res.status})`)
  return data as T
}
