import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  required?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, required, ...props }, ref) => {
    return (
      <div className="form-group">
        {label && (
          <label className="form-label">
            {label}
            {required && <span className="required">*</span>}
          </label>
        )}
        <input
          ref={ref}
          className={`form-input ${error ? 'border-red-500' : ''} ${className}`}
          {...props}
        />
        {error && <div className="form-error">{error}</div>}
      </div>
    )
  }
)

Input.displayName = 'Input'
