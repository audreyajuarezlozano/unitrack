type SignalName = 'circle' | 'diamond' | 'star' | 'triangle' | 'square' | 'striped' | 'hexagon'

export default function SignalIcon({ name, size = 18 }: { name: SignalName; size?: number }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinejoin: 'round' as const }
  const shape = {
    circle: <circle cx="12" cy="12" r="8" {...common} />,
    diamond: <path d="M12 3 21 12 12 21 3 12Z" fill="currentColor" />,
    star: <path d="m12 2.8 2.7 5.6 6.2.9-4.5 4.4 1.1 6.2-5.5-2.9-5.5 2.9 1.1-6.2-4.5-4.4 6.2-.9Z" fill="currentColor" />,
    triangle: <path d="M12 3 21 20H3Z" fill="currentColor" />,
    square: <rect x="4" y="4" width="16" height="16" {...common} />,
    striped: <><rect x="3" y="3" width="18" height="18" rx="2" {...common} /><path d="m6 17 5-5m1 6 5-5m-6-6 5-1" {...common} /></>,
    hexagon: <path d="M8 3h8l5 9-5 9H8l-5-9Z" {...common} />,
  }[name]
  return <svg className={`signal-icon signal-icon--${name}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{shape}</svg>
}
