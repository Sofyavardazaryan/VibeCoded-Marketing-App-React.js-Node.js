import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export function Modal({ open, onClose, children, size = 'default', style }) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const sizeClass = size === 'lg' ? 'modal-lg' : size === 'sm' ? 'modal-sm' : ''

  return createPortal(
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose?.() }}>
      <div className={`modal-content ${sizeClass}`} style={{ position: 'relative', ...style }}>
        {onClose && (
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body
  )
}

export function ModalHeader({ children }) {
  return <div className="modal-header">{children}</div>
}

export function ModalTitle({ children, className = '', style }) {
  return <h2 className={`modal-title ${className}`.trim()} style={style}>{children}</h2>
}

export function ModalDescription({ children }) {
  return <p className="modal-description">{children}</p>
}

export function ModalBody({ children, style }) {
  return <div className="modal-body" style={style}>{children}</div>
}

export function ModalFooter({ children, style }) {
  return <div className="modal-footer" style={style}>{children}</div>
}

// AlertDialog variant
export function AlertModal({ open, onClose, title, description, onConfirm, confirmText = 'Confirm', confirmVariant = 'destructive' }) {
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <ModalHeader>
        <ModalTitle>{title}</ModalTitle>
        {description && <ModalDescription>{description}</ModalDescription>}
      </ModalHeader>
      <ModalFooter>
        <button className="btn btn-outline btn-md" onClick={onClose}>Cancel</button>
        <button className={`btn btn-${confirmVariant} btn-md`} onClick={() => { onConfirm?.(); onClose?.() }}>{confirmText}</button>
      </ModalFooter>
    </Modal>
  )
}
