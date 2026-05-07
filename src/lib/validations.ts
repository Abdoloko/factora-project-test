import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
  businessName: z.string().min(2, 'اسم الشركة يجب أن يكون حرفين على الأقل'),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
  currency: z.enum(['SAR', 'AED', 'EGP']),
})

export const loginSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
})

export const clientSchema = z.object({
  name: z.string().min(2, 'اسم العميل مطلوب'),
  phone: z.string().min(7, 'رقم الهاتف غير صحيح'),
  email: z.string().email('البريد الإلكتروني غير صحيح').optional().or(z.literal('')),
  city: z.string().optional(),
})

export const invoiceItemSchema = z.object({
  description: z.string().min(1, 'وصف البند مطلوب'),
  quantity: z.number().min(1, 'الكمية يجب أن تكون 1 على الأقل'),
  unitPrice: z.number().min(0, 'السعر يجب أن يكون 0 أو أكثر'),
})

export const invoiceSchema = z.object({
  clientId: z.string().min(1, 'يرجى اختيار العميل'),
  invoiceNumber: z.string().min(1, 'رقم الفاتورة مطلوب'),
  dueDate: z.string().min(1, 'تاريخ الاستحقاق مطلوب'),
  notes: z.string().optional(),
  applyVat: z.boolean().default(true),
  type: z.enum(['invoice', 'quote']).default('invoice'),
  currency: z.enum(['SAR', 'AED', 'EGP']).optional(),
  items: z.array(invoiceItemSchema).min(1, 'يجب إضافة بند واحد على الأقل'),
})

export const paymentSchema = z.object({
  invoiceId: z.string(),
  amount: z.number().min(0),
  method: z.enum(['cash', 'bank_transfer']),
  notes: z.string().optional(),
})

export const settingsSchema = z.object({
  name: z.string().min(2, 'الاسم مطلوب'),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  businessName: z.string().min(2, 'اسم الشركة مطلوب'),
  vatNumber: z.string().optional(),
  currency: z.enum(['SAR', 'AED', 'EGP']),
  themeColor: z.string().optional(),
  logoUrl: z.string().optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ClientInput = z.infer<typeof clientSchema>
export type InvoiceInput = z.infer<typeof invoiceSchema>
export type PaymentInput = z.infer<typeof paymentSchema>
export type SettingsInput = z.infer<typeof settingsSchema>
