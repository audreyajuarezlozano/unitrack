interface UniTrackLogoProps {
  inverse?: boolean
  compact?: boolean
  className?: string
}

export default function UniTrackLogo({ inverse = false, compact = false, className = '' }: UniTrackLogoProps) {
  return (
    <div className={`unitrack-logo${inverse ? ' unitrack-logo--inverse' : ''}${compact ? ' unitrack-logo--compact' : ''} ${className}`.trim()} aria-label="UniTrack">
      <svg className="unitrack-logo__mark" viewBox="0 0 80 74" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <path d="M17 20V9m46 11V9M12 20h56v20H12z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M19 55c0 8 7 12 15 12h22c9 0 14-5 14-13M19 55l-7 8m7-8 7 8M68 54l7-8m-7 8-7-8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="40" y="51" textAnchor="middle" fontFamily="Georgia, serif" fontSize="35" fontWeight="700" fill="currentColor">A</text>
      </svg>
      {!compact && <span className="unitrack-logo__word">UniTrack</span>}
    </div>
  )
}
