import { useState, useRef, useEffect } from 'react'

export function DropdownMenu({ children }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  return (
    <div className="dropdown-wrapper" ref={ref}>
      {typeof children === 'function' ? children(open, setOpen) : children}
    </div>
  )
}

export function DropdownMenuTrigger({ children, onClick, asChild }) {
  return <div onClick={onClick}>{children}</div>
}

export function DropdownMenuContent({ children, align = 'end', className = '' }) {
  return (
    <div className={`dropdown-menu align-${align} ${className}`.trim()}>
      {children}
    </div>
  )
}

export function DropdownMenuItem({ children, onClick, className = '', asChild }) {
  if (asChild) {
    return <div className={`dropdown-item ${className}`.trim()} onClick={onClick}>{children}</div>
  }
  return (
    <button className={`dropdown-item ${className}`.trim()} onClick={onClick}>
      {children}
    </button>
  )
}

export function DropdownMenuSeparator() {
  return <div className="dropdown-separator" />
}

// Stateful dropdown wrapper — simpler, self-contained usage
export function SimpleDropdown({ trigger, children, align = 'end' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  return (
    <div className="dropdown-wrapper" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div className={`dropdown-menu align-${align}`} onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  )
}
