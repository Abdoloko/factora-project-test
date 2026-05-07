'use client'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import AppLayout from '@/components/layout/AppLayout'
import { StatCard } from '@/components/dashboard/StatCard'
import { RevenueChart } from '@/components/dashboard/RevenueChart'
import { RecentInvoices } from '@/components/dashboard/RecentInvoices'
import { SkeletonCard, SkeletonTable } from '@/components/shared/Skeleton'
import { formatCurrency } from '@/lib/utils'
import Link from 'next/link'

export default function DashboardPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>(null)
  const [chartData, setChartData] = useState([])
  const [recentInvoices, setRecentInvoices] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, chartRes, invRes] = await Promise.all([
          fetch('/api/dashboard/stats'),
          fetch('/api/dashboard/chart'),
          fetch('/api/invoices')
        ])
        
        const statsData = await statsRes.json()
        const chartData = await chartRes.json()
        const invData = await invRes.json()

        setStats(statsData)
        setChartData(chartData.chart || [])
        setRecentInvoices(invData.invoices || [])
      } catch (e) {
        console.error('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const currency = session?.user?.currency || 'SAR'

  return (
    <AppLayout title="لوحة التحكم" subtitle="نظرة عامة على نشاطك المالي">
      {stats?.overdueCount > 0 && (
        <div className="alert alert-danger flex justify-between">
          <div>
            ⚠️ لديك <strong>{stats.overdueCount}</strong> فواتير متأخرة الدفع!
          </div>
          <Link href="/invoices?status=overdue" className="text-sm font-bold underline">
            عرض الكل
          </Link>
        </div>
      )}

      <div className="stat-grid mb-8">
        {loading ? (
          <>
            <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
          </>
        ) : (
          <>
            <StatCard
              title="إجمالي الإيرادات"
              value={formatCurrency(stats.totalRevenue, currency)}
              color="purple"
              icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            <StatCard
              title="فواتير مدفوعة"
              value={stats.paidCount}
              color="green"
              icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            <StatCard
              title="فواتير غير مدفوعة"
              value={stats.unpaidCount}
              color="yellow"
              icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            <StatCard
              title="إجمالي العملاء"
              value={stats.clientsCount}
              color="purple"
              icon={<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {loading ? <SkeletonCard /> : <RevenueChart data={chartData} />}
        </div>
        <div>
          {loading ? <SkeletonTable /> : <RecentInvoices invoices={recentInvoices} currency={currency} />}
        </div>
      </div>
    </AppLayout>
  )
}
