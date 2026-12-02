// Revisa que las hojas de estilo usen siempre las variables de src/styles/tokens.css.
// Uso: pnpm run check:styles
// Para permitir una excepción a propósito, termina la línea con el comentario "style-ok" (con el motivo).
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const DIR = new URL('../src/styles/', import.meta.url).pathname
const problems = []

const rules = [
  { name: 'color suelto (usa una variable de colores)', test: (line) => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(line) },
  { name: 'tamaño de texto fuera de la escala (usa --text-xs … --text-xl)', test: (line) => /font-size:/.test(line) && !/font-size: (var\(--text-(xs|sm|md|lg|xl)\)|inherit)/.test(line) },
  { name: 'espaciado fuera de la escala (usa --space-1 … --space-6)', test: (line) => [...line.matchAll(/(?<![\w-])(?:padding|gap|margin|row-gap|column-gap)(?:-(?:top|bottom|left|right|inline|block))?: ([^;}]+)/g)].some(([, value]) => !/clamp\(|calc\(/.test(value) && /(^|\s)-?[\d.]+(px|rem)\b/.test(value) && value.split(/\s+/).some((token) => /^-?[\d.]+(px|rem)$/.test(token) && !/^0/.test(token) && Math.abs(parseFloat(token)) > 2)) },
  { name: 'esquinas fuera de la escala (usa --radius-sm / --radius-lg / --radius-pill)', test: (line) => /border-radius: [^;}]*[\d.]+px/.test(line) },
  { name: 'altura de control fija (usa --control-h o --control-h-sm)', test: (line) => /(?<![\w-])min-height: (2[4-9]|[3-5]\d)px/.test(line) },
  { name: 'transición fuera de la escala (usa --transition o --transition-slow)', test: (line) => /transition: [^;}]*[\d.]+m?s/.test(line) && !/var\(--transition/.test(line) },
]

for (const file of readdirSync(DIR).filter((name) => name.endsWith('.css') && name !== 'tokens.css')) {
  readFileSync(join(DIR, file), 'utf8').split('\n').forEach((line, index) => {
    if (/style-ok/.test(line)) return
    for (const rule of rules) if (rule.test(line)) problems.push(`${file}:${index + 1}  ${rule.name}\n    ${line.trim().slice(0, 140)}`)
  })
}

if (problems.length) {
  console.error(`\nSe encontraron ${problems.length} valores fuera del sistema de estilos:\n`)
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('Estilos consistentes: todo usa las variables de tokens.css.')
