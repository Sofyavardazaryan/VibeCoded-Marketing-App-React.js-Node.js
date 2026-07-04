import { useId } from 'react'

export function Switch({ checked, onCheckedChange, onChange, disabled, className = '' }) {
  const id = useId()
  const handleChange = (e) => {
    onCheckedChange?.(e.target.checked)
    onChange?.(e)
  }
  return (
    <label className={`switch ${className}`.trim()} htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        className="switch-input"
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
      />
      <span className="switch-track">
        <span className="switch-thumb" />
      </span>
    </label>
  )
}
