import { Link } from 'react-router-dom'

export function LogoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="10" height="10" rx="3.5" fill="white"/>
      <rect x="7" y="7" width="10" height="10" rx="3.5" fill="white" fillOpacity="0.5"/>
    </svg>
  )
}

export function Logo({ className = 'logo', to = '/' }) {
  return (
    <Link to={to} className={className}>
      <div className="logo-icon"><LogoMark /></div>
      <span className="logo-wordmark">
        <span className="logo-wordmark-light">Market</span>
        <span className="logo-wordmark-bold">Flow</span>
      </span>
    </Link>
  )
}
