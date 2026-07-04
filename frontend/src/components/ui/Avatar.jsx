export function getAvatarGradient(id) {
  let hash = 0
  const str = String(id || '')
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h1 = Math.abs(hash) % 360
  const h2 = (h1 + 60) % 360
  return `linear-gradient(135deg, hsl(${h1},60%,45%) 0%, hsl(${h2},60%,45%) 100%)`
}

export function Avatar({ children, size = 'md', className = '', gradientId, style: styleProp, ...props }) {
  const style = gradientId
    ? { background: getAvatarGradient(gradientId), ...styleProp }
    : styleProp
  return (
    <div
      className={`avatar avatar-${size} ${className}`.trim()}
      style={style}
      {...props}
    >
      {children}
    </div>
  )
}

export function AvatarFallback({ children, className = '' }) {
  return <div className={`avatar-fallback ${className}`.trim()}>{children}</div>
}
