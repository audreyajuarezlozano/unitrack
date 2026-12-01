import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const OUT = dirname(fileURLToPath(import.meta.url))

const C = {
  ink: '#172033',
  dark: '#111827',
  mid: '#6B7280',
  muted: '#9CA3AF',
  line: '#CBD5E1',
  soft: '#F1F5F9',
  softer: '#F8FAFC',
  white: '#FFFFFF',
  orange: '#F4511E',
  orangeSoft: '#FFF1EB',
  green: '#15803D',
  blue: '#2563EB',
  purple: '#7C3AED',
  yellow: '#D97706',
}

const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char])
const group = (id, body, extra = '') => `<g id="${id}" ${extra}>${body}</g>`
const rect = (x, y, width, height, fill = C.white, stroke = C.line, radius = 12, sw = 1, extra = '') => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`
const line = (x1, y1, x2, y2, stroke = C.line, sw = 1, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`
const circle = (cx, cy, r, fill = C.white, stroke = C.line, sw = 1, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`
const text = (x, y, value, size = 16, weight = 400, fill = C.ink, anchor = 'start', extra = '') => `<text x="${x}" y="${y}" font-family="Inter, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${esc(value)}</text>`
const multiline = (x, y, lines, size = 16, weight = 400, fill = C.ink, leading = 1.35, anchor = 'start') => `<text x="${x}" y="${y}" font-family="Inter, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${lines.map((item, index) => `<tspan x="${x}" dy="${index === 0 ? 0 : size * leading}">${esc(item)}</tspan>`).join('')}</text>`
const pill = (x, y, width, label, fill = C.soft, color = C.mid, stroke = 'none') => `${rect(x, y, width, 28, fill, stroke, 14)}${text(x + width / 2, y + 19, label, 11, 700, color, 'middle')}`
const button = (x, y, width, label, primary = false, height = 44) => `${rect(x, y, width, height, primary ? C.orange : C.white, primary ? C.orange : C.line, 9)}${text(x + width / 2, y + height / 2 + 5, label, 13, 700, primary ? C.white : C.ink, 'middle')}`
const field = (x, y, width, label, value = '', height = 48) => group(`Field_${label.replaceAll(' ', '_')}`, `${text(x, y, label, 11, 700, C.mid)}${rect(x, y + 10, width, height, C.white, C.line, 8)}${value ? text(x + 14, y + 40, value, 13, 400, C.muted) : `${line(x + 14, y + 37, x + width * .62, y + 37, '#D7DEE8', 3)}`}`)
const annotation = (x, y, number, label) => `${circle(x, y, 13, C.orange, C.orange, 0)}${text(x, y + 4, number, 10, 800, C.white, 'middle')}${text(x + 20, y + 4, label, 11, 800, C.orange)}`
const icon = (x, y, type, color = C.mid) => {
  const common = `fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`
  const paths = {
    plan: `<rect x="${x}" y="${y}" width="18" height="20" rx="2" ${common}/><path d="M${x + 4} ${y + 6}h10M${x + 4} ${y + 11}h8M${x + 4} ${y + 16}h6" ${common}/>` ,
    chart: `<path d="M${x} ${y + 20}V${y + 9}M${x + 6} ${y + 20}V${y + 3}M${x + 12} ${y + 20}v-7M${x + 18} ${y + 20}V${y}" ${common}/><path d="M${x - 2} ${y + 20}h22" ${common}/>` ,
    calendar: `<rect x="${x}" y="${y + 3}" width="20" height="18" rx="2" ${common}/><path d="M${x + 5} ${y}v6M${x + 15} ${y}v6M${x} ${y + 9}h20" ${common}/>` ,
    user: `<circle cx="${x + 10}" cy="${y + 6}" r="5" ${common}/><path d="M${x + 1} ${y + 22}a9 9 0 0 1 18 0" ${common}/>` ,
    help: `<circle cx="${x + 10}" cy="${y + 10}" r="9" ${common}/><path d="M${x + 7} ${y + 7}a3 3 0 1 1 4 3c-1 .5-1 1-1 2M${x + 10} ${y + 16}h.01" ${common}/>` ,
    filter: `<path d="M${x} ${y}h20l-8 9v7l-5 3V9L${x} ${y}Z" ${common}/>` ,
  }
  return paths[type] ?? ''
}

const wordmark = (x, y, light = false, compact = false) => group('UniTrack_Wordmark', `${rect(x, y, compact ? 34 : 42, compact ? 34 : 42, 'none', light ? C.white : C.orange, 2, 2)}${text(x + (compact ? 17 : 21), y + (compact ? 24 : 30), 'U', compact ? 21 : 27, 800, light ? C.white : C.orange, 'middle')}${text(x + (compact ? 46 : 56), y + (compact ? 24 : 29), 'UniTrack', compact ? 18 : 23, 800, light ? C.white : C.ink)}${!compact ? text(x + 57, y + 43, 'PLANEACIÓN UNIVERSITARIA', 8, 700, light ? '#AAB3C3' : C.mid) : ''}`)

function sidebar(active = 'Planeación') {
  const items = [
    ['Planeación', 'plan'],
    ['Progreso', 'chart'],
    ['Calendario', 'calendar'],
  ]
  let body = rect(0, 0, 224, 1024, C.dark, C.dark, 0, 0) + wordmark(28, 28, true)
  body += text(28, 120, 'PRINCIPAL', 10, 800, '#717B8F')
  items.forEach(([label, type], index) => {
    const y = 143 + index * 60
    if (label === active) body += rect(16, y, 192, 48, '#252336', 'none', 9)
    body += icon(30, y + 13, type, label === active ? C.orange : '#AAB3C3')
    body += text(62, y + 31, label, 14, 700, label === active ? C.white : '#AAB3C3')
    if (label === active) body += rect(220, y + 9, 4, 30, C.orange, C.orange, 2, 0)
  })
  body += group('Semester_Card', `${rect(20, 870, 184, 104, '#182134', '#2B364B', 12)}${text(42, 914, 'SEM', 10, 800, '#F7B9A4')}${text(90, 919, '04', 30, 800, C.white)}${text(90, 942, 'Periodo actual', 10, 400, '#9CA6B8')}`)
  return group('Sidebar', body)
}

function topbar() {
  return group('Topbar', `${rect(224, 0, 1216, 72, C.white, C.line, 0)}${icon(1138, 26, 'help', C.mid)}${text(1166, 42, 'Ayuda', 13, 700, C.mid)}${line(1240, 16, 1240, 56)}${circle(1282, 36, 19, C.orangeSoft, 'none')}${text(1282, 41, 'MT', 10, 800, C.orange, 'middle')}${text(1310, 34, 'Mariana Torres', 12, 700)}${text(1310, 49, '00345678', 9, 400, C.mid)}`)
}

function pageTitle(kicker, titleValue, subtitle, right = '') {
  return group('Page_Title', `${text(260, 118, kicker.toUpperCase(), 11, 800, C.orange)}${text(260, 159, titleValue, 34, 800)}${text(260, 187, subtitle, 14, 400, C.mid)}${right}`)
}

function desktopShell(active, kicker, titleValue, subtitle, body, right = '') {
  return sidebar(active) + topbar() + pageTitle(kicker, titleValue, subtitle, right) + body
}

function courseCard(x, y, width, name, credits, status = 'Pendiente', selected = false, accent = C.line) {
  return group(`Course_${name.replaceAll(' ', '_')}`, `${rect(x, y, width, 78, C.white, accent, 8, selected ? 2 : 1)}${rect(x + 12, y + 13, 14, 14, selected ? C.orange : C.white, selected ? C.orange : C.line, 3)}${selected ? text(x + 19, y + 24, '✓', 10, 800, C.white, 'middle') : ''}${text(x + 34, y + 25, name, 12, 700)}${text(x + 14, y + 48, `${credits} créditos`, 10, 400, C.mid)}${pill(x + width - 84, y + 43, 70, status, status === 'Cursada' ? '#EAF7EF' : status === 'En curso' ? '#FFF6E8' : C.soft, status === 'Cursada' ? C.green : status === 'En curso' ? C.yellow : C.mid)}`)
}

function semesterColumn(x, y, width, number, courses, accent = C.line) {
  let body = rect(x, y, width, 288, C.soft, C.line, 11)
  body += rect(x, y, width, 48, C.white, C.line, 11)
  body += text(x + 14, y + 29, `Semestre ${number}`, 13, 800)
  body += text(x + width - 14, y + 29, `${courses.length} materias`, 9, 500, C.mid, 'end')
  courses.forEach((course, index) => { body += courseCard(x + 10, y + 59 + index * 88, width - 20, course[0], course[1], course[2], course[3], course[4] ?? accent) })
  return group(`Semester_${number}`, body)
}

function loginScreen() {
  let body = rect(0, 0, 1440, 1024, C.white, C.white, 0, 0)
  body += group('Intro_Panel', `${rect(0, 0, 610, 1024, C.dark, C.dark, 0, 0)}${wordmark(62, 58, true)}${text(62, 300, 'Tu carrera,', 56, 800, C.white)}${text(62, 366, 'bajo control.', 56, 800, C.white)}${multiline(62, 430, ['Planea materias, visualiza tu progreso', 'y consulta fechas importantes.'], 18, 400, '#B9C2D0', 1.45)}${annotation(76, 835, '01', 'ACCESO')}${line(62, 880, 500, 880, '#39445A')}${text(62, 916, 'Planea', 13, 700, C.white)}${text(224, 916, 'Avanza', 13, 700, C.white)}${text(390, 916, 'Anticipa', 13, 700, C.white)}`)
  body += group('Login_Form', `${text(760, 210, 'SISTEMA UNIVERSITARIO', 11, 800, C.orange)}${text(760, 265, 'Bienvenido a UniTrack', 38, 800)}${text(760, 300, 'Inicia sesión con tus datos de demostración.', 15, 400, C.mid)}${field(760, 360, 490, 'Correo institucional', 'nombre@anahuac.mx')}${field(760, 455, 490, 'Contraseña', '••••••••••••')}${button(760, 570, 490, 'Iniciar sesión', true, 50)}${button(760, 635, 490, 'Crear cuenta', false, 50)}${rect(760, 720, 490, 82, C.softer, C.line, 10)}${circle(790, 761, 17, '#E7F7EF', 'none')}${text(790, 766, '✓', 12, 800, C.green, 'middle')}${text(820, 751, 'Cuenta para demostración', 12, 700)}${text(820, 775, 'Configura tus credenciales en .env', 11, 400, C.mid)}${text(1005, 882, 'Sin conexión a sistemas institucionales', 10, 400, C.muted, 'middle')}`)
  return screen('01 · Acceso', 1440, 1024, body, 'WF-UT-01')
}

function registerScreen() {
  let body = rect(0, 0, 1440, 1024, C.softer, C.softer, 0, 0)
  body += group('Register_Header', `${wordmark(54, 38)}${button(1220, 38, 150, 'Volver al acceso', false, 42)}${text(170, 160, 'Crea tu cuenta', 38, 800)}${text(170, 194, 'Datos locales para esta demostración.', 14, 400, C.mid)}`)
  let form = rect(150, 240, 1140, 650, C.white, C.line, 14)
  form += text(190, 286, 'Información del estudiante', 17, 800)
  form += line(190, 310, 1250, 310)
  form += field(190, 350, 500, 'Nombre completo') + field(750, 350, 500, 'Correo institucional')
  form += field(190, 445, 500, 'Matrícula') + field(750, 445, 500, 'Carrera', 'Diseño Multimedia      ▾')
  form += field(190, 540, 240, 'Semestre', '4º semestre   ▾') + field(460, 540, 230, 'Beca', 'Académica   ▾') + field(750, 540, 240, 'Porcentaje', '35 %')
  form += field(190, 635, 500, 'Contraseña') + field(750, 635, 500, 'Confirmar contraseña')
  form += `${rect(190, 735, 16, 16, C.white, C.line, 3)}${text(218, 748, 'Entiendo que esta cuenta es solo para demostración.', 11, 400, C.mid)}`
  form += button(950, 792, 300, 'Crear cuenta', true, 50)
  body += group('Registration_Form', form)
  body += annotation(168, 926, '02', 'REGISTRO Y VALIDACIONES EN LÍNEA')
  return screen('02 · Crear cuenta', 1440, 1024, body, 'WF-UT-02')
}

function planningScreen() {
  const headingRight = `${pill(1110, 118, 112, 'Datos de ejemplo', C.orangeSoft, C.orange)}${button(1234, 110, 150, 'Ver progreso', false, 44)}`
  let body = group('Planning_Toolbar', `${rect(260, 220, 1124, 72, C.white, C.line, 12)}${text(284, 250, '13', 25, 800, C.orange)}${text(322, 250, 'materias elegidas', 11, 500, C.mid)}${text(500, 250, '72', 25, 800, C.orange)}${text(538, 250, 'créditos planeados', 11, 500, C.mid)}${rect(1135, 233, 225, 46, C.soft, C.line, 9)}${rect(1141, 239, 112, 34, C.white, 'none', 7)}${text(1197, 261, 'Plan completo', 11, 700, C.ink, 'middle')}${text(1306, 261, 'Solo elegidas', 11, 700, C.mid, 'middle')}`)
  const columns = [
    [['Fundamentos del diseño', 6, 'Cursada', true, C.green], ['Cultura visual', 5, 'Cursada', true, C.green]],
    [['Diseño digital', 6, 'Cursada', true, C.green], ['Tipografía', 5, 'Cursada', true, C.green]],
    [['Animación I', 6, 'Cursada', true, C.green], ['Diseño de interacción', 6, 'Cursada', true, C.green]],
    [['Animación II', 6, 'En curso', true, C.yellow], ['Experiencia de usuario', 6, 'En curso', true, C.yellow]],
    [['Modelado 3D', 6, 'Pendiente', false], ['Diseño de información', 5, 'Pendiente', false]],
    [['Realidad extendida', 6, 'Pendiente', false], ['Taller electivo', 4, 'Elegir opción', false, C.purple]],
    [['Proyecto multimedia I', 8, 'Pendiente', false], ['Emprendimiento creativo', 5, 'Pendiente', false]],
    [['Proyecto multimedia II', 8, 'Pendiente', false], ['Portafolio profesional', 5, 'Pendiente', false]],
  ]
  columns.forEach((courses, index) => {
    const row = index < 4 ? 0 : 1
    const col = index % 4
    body += semesterColumn(260 + col * 282, 315 + row * 315, 265, index + 1, courses)
  })
  body += group('Elective_Dropdown_Open', `${rect(552, 822, 230, 128, C.white, C.purple, 8, 2)}${text(567, 846, 'Opciones del taller', 10, 800, C.purple)}${text(567, 874, 'Fotografía', 12, 600)}${text(567, 900, 'Cine', 12, 600)}${text(567, 926, 'Pintura', 12, 600)}${annotation(802, 842, 'A', 'clic / teclado / táctil')}`)
  body += group('Planning_Actions', `${rect(1115, 947, 269, 58, C.white, C.line, 12)}${button(1125, 954, 110, 'Revertir', false, 44)}${button(1245, 954, 129, 'Guardar', true, 44)}`)
  return screen('03 · Planeación', 1440, 1024, desktopShell('Planeación', 'Planeación académica', 'Diseña tu siguiente etapa', 'Selecciona, organiza y guarda materias ficticias.', body, headingRight), 'WF-UT-03')
}

function progressScreen() {
  let body = group('Progress_Hero', `${rect(260, 220, 1124, 230, C.dark, C.dark, 16)}${circle(390, 335, 78, 'none', '#3E4B63', 18)}<circle cx="390" cy="335" r="78" fill="none" stroke="${C.orange}" stroke-width="18" stroke-dasharray="294 490" transform="rotate(-90 390 335)"/>${text(390, 329, '60%', 30, 800, C.white, 'middle')}${text(390, 354, 'completado', 11, 500, '#B9C2D0', 'middle')}${text(535, 310, 'Sigues construyendo tu camino', 26, 800, C.white)}${multiline(535, 348, ['Créditos cursados ÷ créditos totales × 100.', 'Las materias en curso aún no se consideran completadas.'], 14, 400, '#B9C2D0', 1.5)}`)
  const metrics = [['68', 'Créditos completados', 'de 113 totales'], ['45', 'Créditos pendientes', '17 en curso'], ['12', 'Materias cursadas', 'de 21 materias']]
  metrics.forEach((m, i) => { const x = 260 + i * 380; body += group(`Metric_${i + 1}`, `${rect(x, 470, 364, 120, C.white, C.line, 12)}${text(x + 20, 500, m[1], 11, 700, C.mid)}${text(x + 20, 548, m[0], 34, 800)}${text(x + 20, 570, m[2], 10, 400, C.muted)}`) })
  body += group('Progress_Bar', `${rect(260, 610, 1124, 150, C.white, C.line, 12)}${text(284, 644, 'CRÉDITOS POR ESTADO', 10, 800, C.orange)}${rect(284, 677, 1076, 18, C.soft, 'none', 9)}${rect(284, 677, 646, 18, C.green, 'none', 9)}${rect(930, 677, 162, 18, C.yellow, 'none', 0)}${circle(300, 725, 5, C.green, 'none')}${text(314, 729, 'Cursados 68', 11, 600, C.mid)}${circle(430, 725, 5, C.yellow, 'none')}${text(444, 729, 'En curso 17', 11, 600, C.mid)}${circle(580, 725, 5, C.line, 'none')}${text(594, 729, 'Pendientes 28', 11, 600, C.mid)}`)
  const states = [['Cursadas', '12', C.green], ['En curso', '3', C.yellow], ['Pendientes', '6', C.muted]]
  states.forEach((state, i) => {
    const x = 260 + i * 380
    body += group(`Status_${state[0]}`, `${rect(x, 782, 364, 190, C.white, C.line, 12)}${rect(x, 782, 364, 4, state[2], state[2], 2, 0)}${text(x + 20, 820, state[0], 14, 800)}${pill(x + 310, 803, 34, state[1])}${line(x + 20, 840, x + 344, 840)}${line(x + 20, 870, x + 250, 870, '#D8DEE7', 6)}${line(x + 20, 905, x + 285, 905, '#D8DEE7', 6)}${line(x + 20, 940, x + 210, 940, '#D8DEE7', 6)}`)
  })
  return screen('04 · Progreso', 1440, 1024, desktopShell('Progreso', 'Progreso académico', 'Tu recorrido, de un vistazo', 'Indicadores calculados desde la planeación guardada.', body, pill(1248, 118, 136, 'Datos de ejemplo', C.orangeSoft, C.orange)), 'WF-UT-04')
}

const eventChip = (x, y, w, label, color = C.blue) => `${rect(x, y, w, 24, `${color}12`, color, 5)}${text(x + 8, y + 16, label, 8, 700, color)}`

function calendarMonthScreen() {
  let body = group('Calendar_Controls', `${rect(260, 210, 1124, 62, C.white, C.line, 11)}${rect(276, 221, 116, 40, C.white, C.line, 8)}${text(294, 246, 'Mes  ▾', 12, 700)}${button(410, 221, 42, '‹', false, 40)}${button(460, 221, 72, 'Hoy', false, 40)}${button(540, 221, 42, '›', false, 40)}${text(822, 247, 'Noviembre 2026', 18, 800, C.ink, 'middle')}${rect(1324, 221, 40, 40, C.orangeSoft, C.orange, 8)}${icon(1334, 231, 'filter', C.orange)}`)
  body += group('Legend', `${circle(934, 296, 5, C.blue, 'none')}${text(946, 300, 'Académico', 10, 600, C.mid)}${circle(1030, 296, 5, C.yellow, 'none')}${text(1042, 300, 'Trámite', 10, 600, C.mid)}${circle(1112, 296, 5, C.purple, 'none')}${text(1124, 300, 'Comunidad', 10, 600, C.mid)}${circle(1218, 296, 5, C.green, 'none')}${text(1230, 300, 'Receso', 10, 600, C.mid)}`)
  const gx = 260, gy = 320, gw = 868, cellW = 124, cellH = 104
  body += group('Month_Grid', rect(gx, gy, gw, 662, C.white, C.line, 12))
  ;['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'].forEach((d, i) => { body += rect(gx + i * cellW, gy, cellW, 42, C.softer, C.line, 0); body += text(gx + i * cellW + cellW / 2, gy + 26, d, 9, 800, C.mid, 'middle') })
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 7; col++) {
      const x = gx + col * cellW, y = gy + 42 + row * cellH, day = row * 7 + col - 1
      body += rect(x, y, cellW, cellH, day === 11 ? C.orangeSoft : C.white, C.line, 0)
      if (day > 0 && day < 31) body += text(x + 12, y + 21, day, 10, day === 11 ? 800 : 600, day === 11 ? C.orange : C.ink)
      if (day === 11) body += eventChip(x + 8, y + 34, cellW - 16, '10:00 Asesoría', C.blue)
      if (day === 11) body += eventChip(x + 8, y + 64, cellW - 16, '16:00 Feria', C.purple)
      if (day === 16) body += eventChip(x + 8, y + 34, cellW - 16, 'Trámite de beca', C.yellow)
      if (day === 20) body += eventChip(x + 8, y + 34, cellW - 16, 'Cortometrajes', C.purple)
    }
  }
  body += group('Filter_Panel', `${rect(1148, 320, 236, 314, C.white, C.line, 12)}${text(1170, 354, 'FILTRAR POR FECHA', 10, 800, C.orange)}${field(1170, 382, 192, 'Fecha escrita', '2026-11-11', 42)}${field(1170, 468, 192, 'Selector', '11 / 11 / 2026', 42)}${button(1170, 557, 192, 'Aplicar filtro', true, 42)}${text(1266, 619, 'Quitar filtro', 10, 700, C.orange, 'middle')}`)
  body += group('Event_Detail', `${rect(1148, 655, 236, 327, C.white, C.line, 12)}${pill(1170, 679, 88, 'Académico', '#EEF4FF', C.blue)}${multiline(1170, 735, ['Asesoría de', 'planeación académica'], 16, 800, C.ink, 1.35)}${text(1170, 802, '11 nov · 10:00–11:30', 11, 500, C.mid)}${text(1170, 830, 'Aula B-204', 11, 500, C.mid)}${line(1170, 854, 1362, 854)}${multiline(1170, 883, ['Evento ficticio para', 'demostrar los detalles.'], 11, 400, C.mid, 1.5)}${button(1170, 934, 192, 'Cerrar detalle', false, 36)}`)
  return screen('05 · Calendario / mes', 1440, 1024, desktopShell('Calendario', 'Calendario universitario', 'Todo lo importante, en contexto', 'Eventos ficticios · vistas sincronizadas.', body), 'WF-UT-05')
}

function calendarWeekScreen() {
  let body = group('Calendar_Controls', `${rect(260, 210, 1124, 62, C.white, C.line, 11)}${rect(276, 221, 126, 40, C.white, C.line, 8)}${text(294, 246, 'Semana  ▾', 12, 700)}${button(420, 221, 42, '‹', false, 40)}${button(470, 221, 72, 'Hoy', false, 40)}${button(550, 221, 42, '›', false, 40)}${text(834, 247, '9 – 15 noviembre 2026', 18, 800, C.ink, 'middle')}${rect(1324, 221, 40, 40, C.white, C.line, 8)}${icon(1334, 231, 'filter', C.mid)}`)
  const gx = 260, gy = 310, w = 160
  ;['LUN 9','MAR 10','MIÉ 11','JUE 12','VIE 13','SÁB 14','DOM 15'].forEach((day, i) => {
    const x = gx + i * w
    body += group(`Weekday_${i + 1}`, `${rect(x, gy, w, 640, i === 2 ? '#FFF9F6' : C.white, C.line, 0)}${rect(x, gy, w, 62, C.softer, C.line, 0)}${text(x + w / 2, gy + 25, day.split(' ')[0], 9, 800, C.mid, 'middle')}${circle(x + w / 2, gy + 44, 15, i === 2 ? C.orange : C.white, i === 2 ? C.orange : C.line)}${text(x + w / 2, gy + 48, day.split(' ')[1], 10, 800, i === 2 ? C.white : C.ink, 'middle')}`)
    if (i === 2) body += `${eventChip(x + 10, gy + 100, w - 20, '10:00 Asesoría', C.blue)}${eventChip(x + 10, gy + 160, w - 20, '16:00 Feria', C.purple)}`
    if (i === 4) body += eventChip(x + 10, gy + 220, w - 20, '08:00 Entrega', C.blue)
    if (i === 6) body += eventChip(x + 10, gy + 380, w - 20, '17:00 Convivencia', C.purple)
  })
  body += annotation(274, 980, '06', 'CAMBIO REAL ENTRE MES / SEMANA / DÍA')
  return screen('06 · Calendario / semana', 1440, 1024, desktopShell('Calendario', 'Calendario universitario', 'Vista semanal', 'Siete días con eventos y estados vacíos.', body), 'WF-UT-06')
}

function calendarDayScreen() {
  let body = group('Calendar_Controls', `${rect(260, 210, 1124, 62, C.white, C.line, 11)}${rect(276, 221, 110, 40, C.white, C.line, 8)}${text(294, 246, 'Día  ▾', 12, 700)}${button(404, 221, 42, '‹', false, 40)}${button(454, 221, 72, 'Hoy', false, 40)}${button(534, 221, 42, '›', false, 40)}${text(832, 247, 'Miércoles 11 de noviembre', 18, 800, C.ink, 'middle')}${rect(1324, 221, 40, 40, C.white, C.line, 8)}${icon(1334, 231, 'filter', C.mid)}`)
  body += group('Day_Agenda', `${rect(260, 310, 1124, 650, C.white, C.line, 12)}${text(290, 352, 'HORARIO', 9, 800, C.mid)}${line(360, 330, 360, 930)}${text(290, 430, '10:00', 13, 800)}${text(290, 455, '11:30', 10, 400, C.mid)}${rect(390, 390, 930, 112, '#F3F7FF', C.blue, 10)}${pill(414, 410, 86, 'Académico', '#EAF1FF', C.blue)}${text(414, 456, 'Asesoría de planeación académica', 18, 800)}${text(414, 481, 'Aula B-204 · Seleccionar para ver detalles', 11, 400, C.mid)}${text(290, 610, '16:00', 13, 800)}${text(290, 635, '19:00', 10, 400, C.mid)}${rect(390, 570, 930, 112, '#F8F2FF', C.purple, 10)}${pill(414, 590, 92, 'Comunidad', '#F1E9FF', C.purple)}${text(414, 636, 'Feria de asociaciones estudiantiles', 18, 800)}${text(414, 661, 'Explanada central · Evento ficticio', 11, 400, C.mid)}${line(290, 760, 1320, 760, '#E5E9EF', 1, '4 6')}${text(805, 805, 'Sin más eventos para esta fecha', 13, 500, C.muted, 'middle')}`)
  return screen('07 · Calendario / día', 1440, 1024, desktopShell('Calendario', 'Calendario universitario', 'Agenda del día', 'La fecha activa se conserva en todas las vistas.', body), 'WF-UT-07')
}

function tutorialScreen() {
  let base = desktopShell('Planeación', 'Planeación académica', 'Diseña tu siguiente etapa', 'Recorrido guiado de funciones principales.', `${rect(260, 220, 1124, 72, C.white, C.line, 12)}${semesterColumn(260, 315, 265, 1, [['Fundamentos del diseño', 6, 'Cursada', true, C.green], ['Cultura visual', 5, 'Cursada', true, C.green]])}${semesterColumn(542, 315, 265, 2, [['Diseño digital', 6, 'Cursada', true, C.green], ['Tipografía', 5, 'Cursada', true, C.green]])}${semesterColumn(824, 315, 265, 3, [['Animación I', 6, 'Cursada', true, C.green]])}${semesterColumn(1106, 315, 265, 4, [['Animación II', 6, 'En curso', true, C.yellow]])}`)
  base += `<rect x="0" y="0" width="1440" height="1024" fill="#111827" opacity="0.48"/>`
  base += group('Tutorial_Spotlight', `${rect(13, 138, 198, 180, 'none', '#FFB396', 12, 4)}${rect(846, 560, 500, 340, C.white, C.orange, 16, 2)}${circle(890, 610, 17, C.orange, 'none')}${text(890, 615, '1', 12, 800, C.white, 'middle')}${text(920, 615, 'NAVEGACIÓN PRINCIPAL', 11, 800, C.orange)}${text(884, 668, 'Tres espacios, un mismo plan', 25, 800)}${multiline(884, 710, ['Cambia entre Planeación, Progreso y Calendario', 'desde la barra lateral.'], 14, 400, C.mid, 1.5)}${rect(884, 782, 16, 16, C.white, C.line, 3)}${text(910, 795, 'No volver a mostrar', 11, 500, C.mid)}${button(1054, 830, 126, 'Cerrar', false, 46)}${button(1192, 830, 126, 'Siguiente', true, 46)}${line(844, 640, 230, 250, '#FFB396', 2, '8 8')}`)
  return screen('08 · Tutorial guiado', 1440, 1024, base, 'WF-UT-08')
}

function accountLogoutScreen() {
  let body = desktopShell('Planeación', 'Planeación académica', 'Diseña tu siguiente etapa', 'Estados de cuenta y cierre de sesión.', `${rect(260, 220, 1124, 72, C.white, C.line, 12)}${semesterColumn(260, 315, 265, 1, [['Fundamentos del diseño', 6, 'Cursada', true, C.green]])}${semesterColumn(542, 315, 265, 2, [['Diseño digital', 6, 'Cursada', true, C.green]])}`)
  body += group('Student_Profile_Popover', `${rect(1080, 78, 310, 292, C.white, C.line, 14)}${text(1102, 110, 'INFORMACIÓN DEL ESTUDIANTE', 9, 800, C.orange)}${text(1102, 144, 'Mariana Torres', 17, 800)}${text(1102, 170, 'Diseño Multimedia', 11, 500, C.mid)}${line(1102, 188, 1368, 188)}${text(1102, 218, 'Semestre', 11, 500, C.mid)}${text(1368, 218, '4º', 11, 800, C.ink, 'end')}${text(1102, 248, 'Beca', 11, 500, C.mid)}${text(1368, 248, '35%', 11, 800, C.ink, 'end')}${button(1102, 292, 266, 'Cerrar sesión', false, 46)}`)
  body += `<rect x="0" y="0" width="1440" height="1024" fill="#111827" opacity="0.46"/>`
  body += group('Logout_Modal', `${rect(500, 310, 440, 330, C.white, C.white, 16, 0)}${circle(720, 378, 30, '#FFF0EF', 'none')}${text(720, 386, '↪', 24, 700, C.orange, 'middle')}${text(720, 448, '¿Cerrar sesión?', 26, 800, C.ink, 'middle')}${multiline(720, 485, ['Tu planeación guardada seguirá disponible', 'para la próxima vez.'], 13, 400, C.mid, 1.45, 'middle')}${button(570, 558, 130, 'Cancelar', false, 48)}${button(716, 558, 154, 'Cerrar sesión', true, 48)}`)
  return screen('09 · Perfil y cierre', 1440, 1024, body, 'WF-UT-09')
}

function feedbackStatesScreen() {
  let body = group('State_Grid', '')
  body += group('Validation_Error', `${rect(260, 230, 350, 285, C.white, C.line, 12)}${text(282, 264, 'VALIDACIÓN DE REGISTRO', 10, 800, C.orange)}${field(282, 300, 306, 'Correo institucional', 'usuario@gmail.com')}${text(282, 382, 'Usa un correo institucional @anahuac.mx.', 10, 600, '#B42318')}${field(282, 420, 306, 'Confirmar contraseña', '••••••••')}${text(282, 502, 'Las contraseñas no coinciden.', 10, 600, '#B42318')}`)
  body += group('No_Plan_Empty', `${rect(630, 230, 350, 285, C.white, C.line, 12)}${circle(805, 307, 34, C.orangeSoft, 'none')}${text(805, 318, '◇', 30, 700, C.orange, 'middle')}${text(805, 374, 'No hay un plan disponible', 17, 800, C.ink, 'middle')}${multiline(805, 405, ['Esta carrera aún no tiene', 'datos de ejemplo.'], 11, 400, C.mid, 1.45, 'middle')}${rect(704, 464, 202, 38, C.soft, C.line, 8)}${text(805, 488, 'Acciones deshabilitadas', 10, 700, C.muted, 'middle')}`)
  body += group('Calendar_Empty', `${rect(1000, 230, 384, 285, C.white, C.line, 12)}${circle(1192, 307, 34, C.soft, 'none')}${icon(1182, 297, 'calendar', C.muted)}${text(1192, 374, 'No hay eventos para esta fecha', 17, 800, C.ink, 'middle')}${multiline(1192, 405, ['Prueba con otro día o', 'quita el filtro aplicado.'], 11, 400, C.mid, 1.45, 'middle')}${button(1116, 464, 152, 'Ir a Hoy', false, 38)}`)
  body += group('Feedback_Toasts', `${rect(260, 545, 548, 218, C.white, C.line, 12)}${text(282, 579, 'MENSAJES DE RETROALIMENTACIÓN', 10, 800, C.orange)}${rect(282, 612, 240, 52, C.green, C.green, 9)}${circle(306, 638, 11, 'none', C.white)}${text(306, 642, '✓', 9, 800, C.white, 'middle')}${text(329, 643, 'Guardado', 12, 800, C.white)}${rect(540, 612, 246, 70, '#B42318', '#B42318', 9)}${circle(564, 638, 11, 'none', C.white)}${text(564, 642, '!', 9, 800, C.white, 'middle')}${multiline(587, 633, ['Error al momento de guardar.', 'Intente de nuevo'], 10, 700, C.white, 1.4)}${text(282, 722, 'Los cambios permanecen en pantalla cuando falla el guardado.', 10, 400, C.mid)}`)
  body += group('Loading_And_Disabled', `${rect(828, 545, 556, 218, C.white, C.line, 12)}${text(850, 579, 'CARGA Y ACCIONES DESHABILITADAS', 10, 800, C.orange)}${button(850, 616, 160, '◌  Restaurando…', false, 46)}${rect(1028, 616, 150, 46, C.soft, C.line, 9)}${text(1103, 644, 'Revertir', 12, 700, C.muted, 'middle')}${rect(1194, 616, 168, 46, C.soft, C.line, 9)}${text(1278, 644, 'Guardar', 12, 700, C.muted, 'middle')}${text(850, 706, 'Revertir: solo con una versión guardada y cambios pendientes.', 10, 400, C.mid)}${text(850, 729, 'Guardar: solo cuando existe una modificación.', 10, 400, C.mid)}`)
  body += group('Status_Reference', `${rect(260, 790, 1124, 175, C.white, C.line, 12)}${text(282, 824, 'ESTADOS DE MATERIA Y EVENTO', 10, 800, C.orange)}${pill(282, 852, 90, 'Pendiente')}${pill(388, 852, 90, 'En curso', '#FFF6E8', C.yellow)}${pill(494, 852, 90, 'Cursada', '#EAF7EF', C.green)}${pill(630, 852, 90, 'Académico', '#EEF4FF', C.blue)}${pill(736, 852, 90, 'Trámite', '#FFF6E8', C.yellow)}${pill(842, 852, 100, 'Comunidad', '#F4EDFF', C.purple)}${pill(958, 852, 80, 'Receso', '#EAF7EF', C.green)}${line(282, 908, 1362, 908)}${text(282, 940, 'Usar texto + color + símbolo; nunca depender solo del color.', 11, 600, C.mid)}`)
  return screen('10 · Estados y feedback', 1440, 1024, desktopShell('Planeación', 'Biblioteca de estados', 'Vacíos, errores y confirmaciones', 'Referencia para cubrir los casos críticos de UniTrack.', body), 'WF-UT-10')
}

function mobileChrome(titleValue, body, active = 'Planeación') {
  const nav = [['Planeación', 'plan'], ['Progreso', 'chart'], ['Calendario', 'calendar']]
  let result = rect(0, 0, 390, 844, C.softer, C.softer, 0, 0)
  result += group('Mobile_Topbar', `${rect(0, 0, 390, 64, C.white, C.line, 0)}${wordmark(16, 15, false, true)}${circle(350, 32, 18, C.orangeSoft, 'none')}${text(350, 36, 'MT', 9, 800, C.orange, 'middle')}`)
  result += text(18, 102, titleValue, 25, 800)
  result += body
  let navBody = rect(0, 776, 390, 68, C.white, C.line, 0)
  nav.forEach(([label, type], i) => { const x = 65 + i * 130; navBody += icon(x - 10, 790, type, label === active ? C.orange : C.mid); navBody += text(x, 827, label, 9, 700, label === active ? C.orange : C.mid, 'middle') })
  result += group('Mobile_Bottom_Nav', navBody)
  return result
}

function mobileLoginScreen() {
  let body = rect(0, 0, 390, 844, C.white, C.white, 0, 0)
  body += wordmark(24, 24, false, true)
  body += text(24, 150, 'Bienvenido a', 28, 800)
  body += text(24, 187, 'UniTrack', 36, 800, C.orange)
  body += text(24, 220, 'Planea tu carrera desde cualquier lugar.', 13, 400, C.mid)
  body += field(24, 286, 342, 'Correo institucional', 'nombre@anahuac.mx')
  body += field(24, 382, 342, 'Contraseña', '••••••••••')
  body += button(24, 494, 342, 'Iniciar sesión', true, 50)
  body += button(24, 560, 342, 'Crear cuenta', false, 50)
  body += group('Demo_Card', `${rect(24, 642, 342, 90, C.softer, C.line, 10)}${text(42, 676, 'Cuenta de demostración', 11, 800)}${text(42, 702, 'demo@anahuac.mx', 11, 400, C.mid)}`)
  return screen('11 · Móvil / acceso', 390, 844, body, 'WF-UT-11')
}

function mobilePlanningScreen() {
  let body = `${text(18, 128, 'PLANEACIÓN ACADÉMICA', 9, 800, C.orange)}${multiline(18, 163, ['Diseña tu', 'siguiente etapa'], 25, 800, C.ink, 1.15)}${rect(18, 238, 354, 74, C.white, C.line, 11)}${text(38, 270, '13', 23, 800, C.orange)}${text(70, 270, 'materias', 10, 500, C.mid)}${text(202, 270, '72', 23, 800, C.orange)}${text(236, 270, 'créditos', 10, 500, C.mid)}${rect(18, 330, 354, 44, C.soft, C.line, 9)}${rect(24, 336, 168, 32, C.white, 'none', 7)}${text(108, 357, 'Plan completo', 10, 700, C.ink, 'middle')}${text(279, 357, 'Solo elegidas', 10, 700, C.mid, 'middle')}`
  body += `${rect(18, 392, 354, 312, C.soft, C.line, 12)}${text(34, 426, 'Semestre 4', 14, 800)}${pill(284, 410, 70, '3 materias')}${courseCard(30, 450, 330, 'Animación II', 6, 'En curso', true, C.yellow)}${courseCard(30, 540, 330, 'Experiencia de usuario', 6, 'En curso', true, C.yellow)}${courseCard(30, 630, 330, 'Producción sonora', 5, 'En curso', true, C.yellow)}${rect(230, 720, 142, 44, C.orange, C.orange, 10)}${text(301, 747, 'Guardar', 12, 800, C.white, 'middle')}`
  return screen('12 · Móvil / planeación', 390, 844, mobileChrome('', body), 'WF-UT-12')
}

function mobileCalendarScreen() {
  let body = `${text(18, 128, 'CALENDARIO UNIVERSITARIO', 9, 800, C.orange)}${text(18, 166, 'Miércoles 11 nov.', 25, 800)}${rect(18, 190, 354, 54, C.white, C.line, 10)}${text(34, 223, 'Día  ▾', 11, 700)}${button(118, 197, 46, '‹', false, 40)}${button(172, 197, 64, 'Hoy', false, 40)}${button(244, 197, 46, '›', false, 40)}${rect(316, 197, 40, 40, C.orangeSoft, C.orange, 8)}${icon(326, 207, 'filter', C.orange)}`
  body += group('Mobile_Agenda', `${text(18, 280, 'AGENDA DEL DÍA', 10, 800, C.mid)}${line(66, 304, 66, 700)}${text(18, 354, '10:00', 11, 800)}${rect(84, 320, 288, 116, '#F3F7FF', C.blue, 10)}${pill(100, 337, 78, 'Académico', '#EAF1FF', C.blue)}${multiline(100, 382, ['Asesoría de planeación', 'académica'], 14, 800, C.ink, 1.25)}${text(100, 421, 'Aula B-204', 10, 400, C.mid)}${text(18, 530, '16:00', 11, 800)}${rect(84, 494, 288, 116, '#F8F2FF', C.purple, 10)}${pill(100, 511, 84, 'Comunidad', '#F1E9FF', C.purple)}${multiline(100, 556, ['Feria de asociaciones', 'estudiantiles'], 14, 800, C.ink, 1.25)}${text(100, 595, 'Explanada central', 10, 400, C.mid)}${text(195, 676, 'Sin más eventos', 11, 500, C.muted, 'middle')}`)
  return screen('13 · Móvil / calendario', 390, 844, mobileChrome('', body, 'Calendario'), 'WF-UT-13')
}

function screen(label, width, height, body, code) {
  const meta = `${rect(0, 0, width, height, C.white, C.line, 0, 1)}${body}${group('Wireframe_Metadata', `${rect(width - 124, height - 26, 112, 18, C.dark, C.dark, 4, 0)}${text(width - 68, height - 13, code, 9, 800, C.white, 'middle')}`)}`
  return { label, width, height, body: meta, code }
}

function wrapSvg(item) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${item.width}" height="${item.height}" viewBox="0 0 ${item.width} ${item.height}" role="img" aria-label="${esc(item.label)}">
  <title>${esc(item.label)} · UniTrack</title>
  <desc>Wireframe vectorial editable para importar en Figma.</desc>
  ${item.body}
</svg>
`
}

const screens = [
  ['01-acceso.svg', loginScreen()],
  ['02-registro.svg', registerScreen()],
  ['03-planeacion.svg', planningScreen()],
  ['04-progreso.svg', progressScreen()],
  ['05-calendario-mes.svg', calendarMonthScreen()],
  ['06-calendario-semana.svg', calendarWeekScreen()],
  ['07-calendario-dia.svg', calendarDayScreen()],
  ['08-tutorial.svg', tutorialScreen()],
  ['09-perfil-cierre.svg', accountLogoutScreen()],
  ['10-estados-feedback.svg', feedbackStatesScreen()],
  ['11-mobile-acceso.svg', mobileLoginScreen()],
  ['12-mobile-planeacion.svg', mobilePlanningScreen()],
  ['13-mobile-calendario.svg', mobileCalendarScreen()],
]

for (const [filename, item] of screens) writeFileSync(join(OUT, filename), wrapSvg(item), 'utf8')

const boardWidth = 2200
const desktopScale = .43
const mobileScale = .72
let boardBody = rect(0, 0, boardWidth, 3400, '#E9EDF2', '#E9EDF2', 0, 0)
boardBody += text(70, 82, 'UniTrack · Wireframes', 34, 800)
boardBody += text(70, 116, '13 pantallas · escritorio y móvil · listas para importar en Figma', 15, 400, C.mid)

screens.slice(0, 10).forEach(([, item], index) => {
  const col = index % 3
  const row = Math.floor(index / 3)
  const x = 70 + col * 710
  const y = 170 + row * 540
  boardBody += text(x, y - 16, item.label, 13, 800)
  boardBody += `<g transform="translate(${x} ${y}) scale(${desktopScale})">${item.body}</g>`
})

screens.slice(10).forEach(([, item], index) => {
  const x = 310 + index * 620
  const y = 2400
  boardBody += text(x, y - 16, item.label, 13, 800)
  boardBody += `<g transform="translate(${x} ${y}) scale(${mobileScale})">${item.body}</g>`
})

boardBody += group('Import_Notes', `${rect(70, 3060, 2060, 270, C.white, C.line, 14)}${text(100, 3105, 'Entrega para Figma', 18, 800)}${multiline(100, 3144, ['1. Arrastra los SVG individuales al lienzo de Figma para conservar el tamaño de cada frame.', '2. Desagrupa una vez para editar textos, tarjetas, líneas y estados.', '3. Convierte Sidebar, Topbar, Button, Field y Course Card en componentes.', '4. Usa este board únicamente como índice visual; los archivos numerados son los originales editables.'], 14, 400, C.mid, 1.7)}`)

const board = { label: 'Board general · UniTrack', width: boardWidth, height: 3400, body: boardBody }
writeFileSync(join(OUT, '00-unitrack-wireframes-board.svg'), wrapSvg(board), 'utf8')

const cards = screens.map(([filename, item]) => `<article><div class="label"><strong>${esc(item.label)}</strong><span>${esc(item.code)}</span></div><img src="./${filename}" alt="${esc(item.label)}" /></article>`).join('\n')
writeFileSync(join(OUT, 'preview.html'), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UniTrack · Wireframes</title><style>
body{margin:0;background:#dfe4ea;color:#172033;font-family:Inter,Arial,sans-serif}.header{padding:36px 4vw 20px}.header h1{margin:0 0 8px}.header p{margin:0;color:#5f6878}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:28px;padding:24px 4vw 60px}article{background:#fff;border:1px solid #cbd5e1;border-radius:14px;box-shadow:0 12px 35px rgba(17,24,39,.08);overflow:hidden}.label{display:flex;justify-content:space-between;padding:14px 16px;border-bottom:1px solid #e2e8f0}.label span{color:#f4511e;font-size:12px;font-weight:800}img{width:100%;display:block;background:#fff}</style></head><body><header class="header"><h1>UniTrack · Wireframes</h1><p>Vista previa del paquete editable para Figma.</p></header><main class="grid">${cards}</main></body></html>`, 'utf8')

console.log(`Generados ${screens.length + 2} archivos visuales en ${OUT}`)
