import { forwardRef } from 'react'

export interface CardProps {
  children: React.ReactNode
  className?: string
  noPadding?: boolean
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  function Card({ children, className = '', noPadding = false }, ref) {
    return (
      <div className={`card ${className}`} ref={ref}>
        <div className={noPadding ? '' : 'card-body'}>
          {children}
        </div>
      </div>
    )
  }
)

Card.displayName = 'Card'
