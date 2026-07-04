export function Progress({ value = 0, className = '' }) {
  return (
    <div className={`progress ${className}`.trim()}>
      <div className="progress-bar" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}
