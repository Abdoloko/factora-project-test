import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import AuthProvider from '@/components/providers/AuthProvider'

export const metadata: Metadata = {
  title: 'فاتورة - نظام الفواتير للأعمال',
  description: 'منصة متكاملة لإدارة الفواتير والعملاء للمستقلين والشركات الصغيرة في السعودية والإمارات ومصر',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors />
        </AuthProvider>
      </body>
    </html>
  )
}
