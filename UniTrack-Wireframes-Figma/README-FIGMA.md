# Wireframes de UniTrack - entrega para Figma

Este paquete contiene los flujos principales de **UniTrack** en SVG. Los archivos son vectoriales y pueden editarse en Figma después de importarlos. La propuesta es de fidelidad media: define jerarquía, navegación, estados y contenido sin convertir todavía el wireframe en una interfaz final.

## Importación

1. Crea una página en Figma llamada `01 - Wireframes`.
2. Arrastra los SVG individuales al lienzo. Para conservar la escala, no uses copiar y pegar desde el navegador.
3. Selecciona cada SVG importado y usa **Desagrupar** una vez (`Ctrl/Cmd + Shift + G`) si necesitas editar sus vectores y textos por separado.
4. Envuelve cada pantalla en un Frame y aplica el nombre indicado en el archivo, por ejemplo `WF / 01 Acceso / Desktop`.
5. Mantén el archivo panorámico `00-unitrack-wireframes-board.svg` como índice visual; usa los SVG individuales para prototipar.

Figma puede sustituir la tipografía durante la importación. Usa **Inter**; si no está disponible, conserva **Arial** como fallback. No rasterices ni aplanes los SVG antes de importarlos.

## Tamaños de referencia

| Dispositivo | Frame recomendado | Uso |
|---|---:|---|
| Escritorio | `1440 × 1024 px` | Flujo principal y demostración en clase |
| Tableta | `1024 × 768 px` | Reacomodo de columnas y navegación |
| Móvil | `390 × 844 px` | Navegación inferior y contenido en una columna |

Los wireframes de escritorio usan una retícula de 12 columnas, margen exterior de 48 px y separación base de 8 px. Para móvil, usa margen de 16 px y una sola columna.

## Convención de capas

Renombra los grupos importados con una estructura estable:

```text
WF / 01 Acceso / Desktop
  Brand / UniTrack
  Content / Formulario
  Field / Correo
  Field / Contraseña
  Action / Iniciar sesión

WF / 03 Planeación / Desktop
  Navigation / Sidebar
  Navigation / Topbar
  Summary / Materias y créditos
  Semester / 01
  Course / Materia / Estado
  Action / Guardar
```

Usa los prefijos `Navigation`, `Field`, `Action`, `Card`, `Status`, `Modal`, `Tooltip` y `Data` para que sea sencillo localizar elementos y convertirlos en componentes.

## Componentes recomendados

Convierte en componentes los elementos que se repiten antes de aplicar estilos visuales:

- `Brand / UniTrack`: monograma y nombre.
- `Navigation / Item`: variantes `Default`, `Active` y `Hover/Focus`.
- `Field / Input`: variantes `Default`, `Focus`, `Error` y `Disabled`.
- `Action / Button`: variantes `Primary`, `Secondary`, `Text` y `Disabled`.
- `Course / Card`: propiedades `Pendiente`, `En curso`, `Cursada` y `Seleccionada`.
- `Semester / Column`: encabezado, contador y lista de materias.
- `Metric / Card`: etiqueta, cifra y texto auxiliar.
- `Calendar / Event`: propiedades `Académico`, `Trámite`, `Comunidad` y `Receso`.
- `Overlay / Tutorial`, `Overlay / Modal` y `Toast / Feedback`.

Después de crear cada componente, reemplaza las copias del wireframe con instancias. Las tarjetas de materia y los eventos del calendario funcionan especialmente bien con propiedades de texto y variantes.

## Flujo de prototipo

Conecta las pantallas en este orden:

```text
Acceso → Planeación → Progreso → Planeación
   └──→ Crear cuenta → Confirmación → Acceso
Planeación → Calendario → Detalle de evento
Planeación → Tutorial guiado
Perfil → Confirmar cierre de sesión → Acceso
```

En Planeación, agrega interacciones para seleccionar materias, elegir taller/electiva, habilitar Guardar y abrir Progreso. En Calendario, conecta Mes, Semana y Día, el filtro de fecha y el detalle del evento.

## Criterios de continuidad

- Todo el producto se nombra **UniTrack**; no debe quedar texto visible con “SIU”.
- La barra lateral mantiene Planeación, Progreso y Calendario.
- Los datos académicos y eventos se presentan como ficticios.
- El naranja `#F4511E` puede reservarse para focos, llamadas de flujo y el estado activo; el resto del wireframe permanece en escala de grises.
- Al pasar a alta fidelidad, usa estilos/tokens en lugar de colores y espaciados sueltos.

