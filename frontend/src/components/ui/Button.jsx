export function Button({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  disabled,
  onClick,
  type = 'button',
  asChild,
  ...props
}) {
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : size === 'icon' ? 'btn-icon' : 'btn-md'
  const variantClass = `btn-${variant}`
  const cls = `btn ${variantClass} ${sizeClass} ${className}`.trim()

  return (
    <button type={type} className={cls} disabled={disabled} onClick={onClick} {...props}>
      {children}
    </button>
  )
}
