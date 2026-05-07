'use client'
import { useSession } from 'next-auth/react'

interface TopbarProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export default function Topbar({ title, subtitle, actions }: TopbarProps) {
  const { data: session } = useSession()
  const initials = session?.user?.name?.charAt(0) || 'م'

  return (
    <div className="topbar">
      <div>
        <div className="topbar-title">{title}</div>
        {subtitle && <div className="topbar-subtitle">{subtitle}</div>}
      </div>
      <div className="topbar-user">
        {actions}
        <div className="avatar">{initials}</div>
      </div>
    </div>
  )
}
