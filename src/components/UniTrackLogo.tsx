import { useState } from 'react'

interface UniTrackLogoProps {
  inverse?: boolean
  compact?: boolean
  className?: string
}

/*
  El logotipo oficial se coloca como archivo en public/images/ (ver LEEME.txt):
    unitrack-logo.svg         logo completo para fondos claros
    unitrack-logo-blanco.svg  logo completo para fondos oscuros
    unitrack-icono.svg        solo el símbolo (menú contraído y celular)
  Mientras un archivo no exista, se muestra el dibujo provisional de abajo.
*/
const loadedFiles = new Set<string>()

export default function UniTrackLogo({ inverse = false, compact = false, className = '' }: UniTrackLogoProps) {
  const file = compact ? 'unitrack-icono.svg' : inverse ? 'unitrack-logo-blanco.svg' : 'unitrack-logo.svg'
  const [, forceRender] = useState(0)
  const modifiers = `${inverse ? ' unitrack-logo--inverse' : ''}${compact ? ' unitrack-logo--compact' : ''} ${className}`.trim()
  const src = `${import.meta.env.BASE_URL}images/${file}`

  if (loadedFiles.has(file)) {
    return (
      <div className={`unitrack-logo ${modifiers}`.trim()}>
        <img className="unitrack-logo__image" src={src} alt="UniTrack" />
      </div>
    )
  }

  return (
    <div className={`unitrack-logo ${modifiers}`.trim()} aria-label="UniTrack">
      {/* Sondeo invisible: si el archivo existe y carga, se sustituye el dibujo provisional */}
      <img
        hidden
        alt=""
        src={src}
        onLoad={() => {
          loadedFiles.add(file)
          forceRender((count) => count + 1)
        }}
      />
      <svg className="unitrack-logo__mark" viewBox="0 0 80 74" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <path d="M17 20V9m46 11V9M12 20h56v20H12z" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M19 55c0 8 7 12 15 12h22c9 0 14-5 14-13M19 55l-7 8m7-8 7 8M68 54l7-8m-7 8-7-8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <text x="40" y="51" textAnchor="middle" fontFamily="Georgia, serif" fontSize="35" fontWeight="700" fill="currentColor">A</text>
      </svg>
      {!compact && <span className="unitrack-logo__word">UniTrack</span>}
    </div>
  )
}
