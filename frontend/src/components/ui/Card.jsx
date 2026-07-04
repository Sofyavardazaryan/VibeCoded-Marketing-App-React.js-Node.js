export function Card({ children, className = '', ...props }) {
  return <div className={`card ${className}`.trim()} {...props}>{children}</div>
}

export function CardHeader({ children, className = '' }) {
  return <div className={`card-header ${className}`.trim()}>{children}</div>
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={`card-title ${className}`.trim()}>{children}</h3>
}

export function CardDescription({ children, className = '' }) {
  return <p className={`card-description ${className}`.trim()}>{children}</p>
}

export function CardContent({ children, className = '' }) {
  return <div className={`card-content ${className}`.trim()}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return <div className={`card-footer ${className}`.trim()}>{children}</div>
}
