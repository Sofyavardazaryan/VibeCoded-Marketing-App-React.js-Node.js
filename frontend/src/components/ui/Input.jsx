import { Search } from 'lucide-react'

export function Input({ className = '', wrapperClassName = '', search = false, ...props }) {
  if (search) {
    return (
      <div className={`input-search-wrapper ${wrapperClassName}`.trim()}>
        <Search size={15} className="input-search-icon" />
        <input className={`input input-search ${className}`.trim()} {...props} />
      </div>
    )
  }
  return <input className={`input ${className}`.trim()} {...props} />
}

export function Textarea({ className = '', ...props }) {
  return <textarea className={`textarea ${className}`.trim()} {...props} />
}

export function Label({ children, className = '', ...props }) {
  return <label className={`label ${className}`.trim()} {...props}>{children}</label>
}
