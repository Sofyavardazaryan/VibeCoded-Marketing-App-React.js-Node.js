export function Checkbox({ checked, onCheckedChange, onChange, disabled, className = '', id, ...props }) {
  const handleChange = (e) => {
    onCheckedChange?.(e.target.checked)
    onChange?.(e)
  }
  return (
    <input
      type="checkbox"
      id={id}
      className={`checkbox ${className}`.trim()}
      checked={checked}
      onChange={handleChange}
      disabled={disabled}
      {...props}
    />
  )
}
