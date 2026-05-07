interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  color: 'purple' | 'green' | 'yellow' | 'red'
}

export function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        {icon}
      </div>
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  )
}
