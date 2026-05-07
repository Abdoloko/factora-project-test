'use client'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatCurrency } from '@/lib/utils'

interface RevenueChartProps {
  data: { name: string; total: number }[]
}

export function RevenueChart({ data }: RevenueChartProps) {
  return (
    <div className="card h-full">
      <div className="card-header">
        <h3 className="section-title mb-0">الإيرادات خلال 6 أشهر</h3>
      </div>
      <div className="card-body">
        <div className="h-[300px] w-full chart-container" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8ECEF" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#636E72', fontSize: 13, fontFamily: 'Cairo' }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#636E72', fontSize: 13, fontFamily: 'Cairo' }}
                tickFormatter={(val) => `${val >= 1000 ? (val/1000) + 'k' : val}`}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontFamily: 'Cairo', textAlign: 'right', direction: 'rtl' }}
                formatter={(value: unknown) => [formatCurrency(Number(value ?? 0), ''), 'المبلغ']}
                labelStyle={{ color: '#636E72', marginBottom: '8px' }}
              />
              <Line 
                type="monotone" 
                dataKey="total" 
                stroke="#6C5CE7" 
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                activeDot={{ r: 6, strokeWidth: 0, fill: '#6C5CE7' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
