export function Select({ children, options, className = '', size, ...props }) {
  const sizeClass = size === 'sm' ? 'select-sm' : ''
  return (
    <select className={`select ${sizeClass} ${className}`.trim()} {...props}>
      {options
        ? options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))
        : children}
    </select>
  )
}
