import type { SignalShape } from '../calendar/signals'

/** Símbolo del calendario: toma el color del texto actual (`color`), así cada evento lo pinta con el suyo. */
export default function SignalIcon({ name, size = 18 }: { name: SignalShape; size?: number }) {
  const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const solid = { fill: 'currentColor' }
  const shape = {
    circle: <circle cx="12" cy="12" r="8.5" {...line} />,
    'circle-solid': <circle cx="12" cy="12" r="9.5" {...solid} />,
    square: <rect x="3.5" y="3.5" width="17" height="17" {...line} />,
    'square-solid': <rect x="2.5" y="2.5" width="19" height="19" {...solid} />,
    diamond: <path d="M12 1.5 22.5 12 12 22.5 1.5 12Z" {...solid} />,
    triangle: <path d="M12 2.5 22.5 21H1.5Z" {...solid} />,
    star: <path d="m12 1.8 3 6.4 7 .9-5.1 4.8 1.3 6.9L12 17.4l-6.2 3.4 1.3-6.9L2 9.1l7-.9Z" {...solid} />,
    hexagon: <path d="M7.5 3.5h9l5 8.5-5 8.5h-9L2.5 12Z" {...line} />,
    'hexagon-solid': <path d="M7 2.5h10l5.5 9.5-5.5 9.5H7L1.5 12Z" {...solid} />,
    document: <path d="M3.5 3.5h11l6 3.5v13.5h-17Z" {...line} />,
    striped: <><rect x="3" y="3" width="18" height="18" rx="3" {...line} /><path d="m7 17 6-6m-1 7 6-6M9 9l5-1" {...line} /></>,
    arrows: <><path d="M3 8h13M13 4l5 4-5 4" {...line} /><path d="M21 16H8m3-4-5 4 5 4" {...line} /></>,
    cap: <><path d="M12 3 2.5 8 12 13l9.5-5Z" {...line} /><path d="M6 11v5c0 1.5 3 3 6 3s6-1.500 6-3v-5" {...line} /></>,
    dashed: <rect x="3.5" y="3.5" width="17" height="17" {...line} strokeDasharray="3.5 3.5" />,
  }[name]
  return <svg className={`signal-icon signal-icon--${name}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{shape}</svg>
}
