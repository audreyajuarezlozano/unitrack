# UniTrack

**Sitio en vivo:** https://audreyajuarezlozano.github.io/unitrack/

> Si eres una IA que va a continuar este proyecto: lee este archivo completo antes de tocar código. Las secciones siguen este orden: 1 Contexto, 2 Alcance técnico, 3 Identidad visual, 4 Stack y herramientas, 5 Mapa de archivos, 6 Flujos y vistas, 7 Ejecución y cómo extenderlo.

## 1. Contexto y propósito

UniTrack es un prototipo de aplicación web para estudiantes de la **Universidad Anáhuac Cancún** de las carreras de diseño (Multimedia, Gráfico, Industrial y de Modas). Resuelve un problema concreto: el estudiante tiene su plan de estudios, su calendario, su beca y sus costos repartidos en documentos y correos distintos, y es difícil saber cuánto lleva de la carrera, qué le falta y cuánto va a pagar.

UniTrack junta todo en un solo lugar:

- **Planeación:** acomodar las materias del plan en semestres y veranos respetando la seriación (qué materia va antes de cuál).
- **Progreso:** porcentaje de avance, créditos por categoría y semestres restantes.
- **Calendario:** el calendario escolar oficial agosto–diciembre 2026, con filtros por tipo de fecha.
- **Finanzas:** estimación de colegiatura, reinscripción y trámites, con beca y proyección hasta terminar la carrera.

Usuario objetivo: alumno de licenciatura que planea sus siguientes semestres, incluido el que va con retraso o cursa en verano.

Proyecto de la materia MUL1403 (Regional B), Diseño Multimedia, Prof. Gerson Olmos.

## 2. Alcance técnico (solo frontend)

- Es un prototipo **100% frontend**. No hay servidor, base de datos ni conexión con sistemas de la universidad.
- Todo se guarda en el **navegador** con `localStorage`. Cada persona ve solo sus propios datos y se pierden si se borra el almacenamiento del navegador.
- **Datos simulados:** el usuario de prueba, los planes de estudio (Plan de referencia 2025: Multimedia 378 créditos, Gráfico 366, Industrial 376.5 y Modas 366), el catálogo de electivas y los precios son datos de ejemplo tomados de documentos de la universidad. La **seriación** (qué materia va antes de cuál) está en `src/plan/courses.ts`.
- **Todos los precios son estimados y pueden variar.** Las tablas de costos (202410 a 202660) son reales, pero los precios futuros se proyectan.
- Las contraseñas se guardan sin cifrar a propósito (es un proyecto de prueba). "¿Olvidaste tu contraseña?" es solo una demostración y no envía nada.

## 3. Identidad visual y reglas de interfaz

Todas las variables viven en [`src/styles/tokens.css`](src/styles/tokens.css). **Es el único lugar donde se cambian colores, tamaños, espacios y esquinas.**

**Colores de marca y neutros**

| Uso | Variable | HEX |
|---|---|---|
| Naranja de marca (acciones, énfasis) | `--orange` | `#FF5900` |
| Fondo de aviso o hover naranja | `--orange-soft` | `#FFF0E8` |
| Texto y bordes | `--ink` | `#000000` |
| Fondo | `--paper` | `#FFFFFF` |
| Texto secundario | `--muted` | `#666666` |
| Bordes de campos | `--control-border` | `#767676` |
| Divisores | `--line` | `#D9D9D9` |
| Fondo suave | `--surface-soft` | `#F5F5F5` |
| Éxito / cursada | `--positive` | `#17694F` |
| Error | `--danger` | `#B3261E` |

**Bloques del plan:** Profesional `#48A2B9`, Interdisciplinario `#CD547B`, Anáhuac `#FF5900`. Verano: `#E0A526`.

**Tipografía:** Roboto, con Arial como respaldo (no se cargan fuentes externas). Solo existen cinco tamaños de texto: `--text-xs` 0.68 rem, `--text-sm` 0.78 rem, `--text-md` 0.88 rem, `--text-lg` 1.2 rem y `--text-xl` entre 1.6 y 2.3 rem.

**Logotipos** (en `public/images/`): `unitrack-logo.svg` (versión normal), `unitrack-logo-blanco.svg` (sobre fondo oscuro) y `unitrack-icono.svg` (ícono de la pestaña y barra contraída). **No se deben modificar ni recolorear.**

**Señalética del calendario:** un archivo SVG por tipo de evento en `public/images/signals/`, exportado del diseño del equipo.

**Reglas que no se deben romper** (se verifican con `pnpm run check:styles`):
- Espacios: solo `--space-1` a `--space-6` (4, 8, 12, 16, 24 y 32 px).
- Controles: botones y campos miden `--control-h` (42 px); los compactos `--control-h-sm` (34 px).
- Esquinas: `--radius-sm` (8 px) para controles, `--radius-lg` (14 px) para tarjetas.
- Título de página: siempre `.page-heading` con una etiqueta `.eyebrow` y un `<h1>`.
- Cambiar de vista: siempre pestañas (`.segmented-control`), nunca un menú desplegable.
- Acciones: `.button`; si abren una lista, `select.select--action`.
- Encabezados de calendarios: franja negra con texto blanco centrado (`.band`).
- Hover: lo relleno de naranja se invierte (fondo blanco, borde naranja); lo demás se tiñe de `--orange-soft` con borde naranja.
- No usar colores, tamaños o espacios fuera de `tokens.css`.

## 4. Stack y herramientas de IA

- **React 19 + TypeScript** (interfaz).
- **Vite 8** (servidor de desarrollo y compilación).
- **pnpm** (dependencias).
- **CSS plano** dividido por pantalla, sin librerías de estilos.
- **GitHub Pages + GitHub Actions** para publicar (`.github/workflows/deploy.yml`).
- **Codex** (OpenAI) para crear la primera versión del sitio.
- **Claude Code** (Claude, de Anthropic) para continuar el desarrollo, reorganizar los estilos y revisar el código.
- Las decisiones de diseño y contenido son del equipo. Las capturas, tablas de precios y calendario salieron de documentos oficiales de la universidad.

## 5. Mapa de archivos

| Ruta | Qué contiene |
|---|---|
| `src/App.tsx` | Estructura general: barra lateral, barra superior, cambio de pestañas, perfil y tutorial |
| `src/components/Auth.tsx` | Inicio de sesión, registro y "¿Olvidaste tu contraseña?" |
| `src/components/Planning.tsx` | Planeación: columnas de semestres y veranos, arrastrar y ordenar, filtros |
| `src/components/Progress.tsx` | Progreso: porcentaje, créditos por categoría y estado |
| `src/components/Calendar.tsx`, `SemesterCalendar.tsx`, `CalendarFilter.tsx` | Calendario: vistas semestre, mes, semana y día, y filtro por tipo de fecha |
| `src/components/Finance.tsx` | Finanzas: costo por periodo, proyección e historial |
| `src/components/ProfileModal.tsx` | Editar perfil: nombre, semestre y beca por semestre |
| `src/components/Tutorial.tsx` | Tutorial guiado de 10 pasos |
| `src/plan/courses.ts` | **El plan de estudios:** materias, bloques, electivas, catálogos, materias en inglés y **seriación** |
| `src/plan/rules.ts` | Reglas: seriación, límites de carga, periodos (semestres y veranos), totales |
| `src/finance/pricing.ts` | Tablas de costos de la universidad y estimación de precios futuros |
| `src/calendar/official2026.ts` | **Fechas del calendario escolar** (una línea por tipo de evento) |
| `src/calendar/signals.ts` | Catálogo de señalética: nombre, color y forma de cada tipo de evento |
| `src/calendar/filters.ts` | Grupos de filtros del calendario (pagos, vacaciones, trámites…) |
| `src/lib/storage.ts` | Todo lo que se guarda en el navegador |
| `src/lib/dates.ts` | Utilidades de fechas |
| `src/data.ts` | Usuario de prueba y opciones de beca |
| `src/types.ts` | Tipos de datos compartidos |
| `src/styles/tokens.css` | **Variables y reglas de interfaz:** colores, tamaños de texto, espacios, esquinas, alturas de controles |
| `src/styles/app.css` | Todos los estilos de las pantallas, en secciones (base, componentes, estructura, acceso, planeación, progreso, calendario, finanzas) |
| `public/images/` | Logotipos y `signals/` (señalética del calendario) |
| `scripts/check-styles.mjs` | Revisa que los estilos usen solo las variables de `tokens.css` |
| `index.html`, `vite.config.ts`, `tsconfig*.json`, `package.json` | Configuración de Vite, TypeScript y dependencias (el ícono de la pestaña se declara en `index.html`) |
| `.github/workflows/deploy.yml` | Publicación automática en GitHub Pages |

**Para cambiar el color principal:** edita `--orange` en `src/styles/tokens.css`. Se actualiza todo el sitio. Los logotipos y la señalética son archivos aparte.

**Claves de `localStorage`:** `unitrack:users:v2`, `unitrack:session:v2`, `unitrack:plan:v2:<usuario>`, `unitrack:finance:v1:<usuario>`, `unitrack:summers:v1:<usuario>`, `unitrack:plan-length:v1:<usuario>`.

## 6. Flujos y vistas implementadas

**Acceso.** Inicio de sesión con el usuario de prueba, creación de cuenta con validaciones y "¿Olvidaste tu contraseña?" (demostración). Al entrar aparece un tutorial de 10 pasos que recorre todas las pantallas.

**Planeación.**
- Cuatro filtros de bloque y siete tipos de materia (carrera, Minor, talleres, electivas interdisciplinarias, emprendimiento, humanidades y electivas Anáhuac).
- Mover materias entre semestres arrastrando o con flechas, y cambiar su orden dentro del semestre.
- Seriación: una materia no puede ir antes de su requisito; el sitio explica por qué.
- Semestres dinámicos (hasta 16) y veranos entre semestres, con aviso de límite de carga (60 créditos por semestre, 21 en verano) que no bloquea.
- Electivas con menú desplegable de materias reales (con su código). En Minor se escribe el nombre de la materia y se edita su cantidad de créditos.
- Contador de **5 materias en inglés** obligatorias.
- Interruptor **Mostrar códigos**: agrega el código de cada materia (útil para buscar sus secciones en el SIU al cargar materias).
- Vista de detalle y vista completa (todo el plan en una pantalla). Guardar y revertir.

**Progreso.** Porcentaje de avance, créditos completados y pendientes, **semestres restantes**, avance por las 7 categorías con detalle desplegable de materias, y listas por estado.

**Calendario.** Calendario escolar agosto–diciembre 2026 con señalética oficial. Vista de **semestre completo** (cinco meses en una pantalla), mes, semana y día. Filtro por tipo de fecha (pagos, vacaciones, trámites, exámenes…) con búsqueda, y salto a una fecha. Al tocar un día se abre una ventana con sus eventos.

**Finanzas.**
- Costo por periodo: créditos (tomados de la planeación, editables), precio por crédito, reinscripción, trámites y servicios, y seguro opcional.
- Beca por semestre (aplica a reinscripción y colegiatura, no a trámites ni talleres).
- Verano: solo se cobra la colegiatura, en pago único, con el precio y la beca del semestre anterior (sin reinscripción ni trámites).
- Precios **confirmados** (los que escribe el alumno) o **estimados** (con aumento por semestre calculado del historial de tablas).
- Tabla "Costo estimado para terminar" e historial de costos con las tablas de la universidad.
- Aviso de que todos los precios son estimados.

**Perfil.** Editar nombre, semestre actual y porcentaje de beca de cada semestre. Al cambiar el semestre, las materias y el progreso se actualizan solos.

**Responsivo y accesible.** En celular la barra lateral pasa a una barra inferior y las pantallas se reacomodan; probado en 375 px sin desbordes. Los botones tienen nombre, los campos tienen etiqueta y cada pantalla tiene un solo título principal.

## 7. Cómo ejecutarlo y extenderlo

**Requisitos:** Node.js 18 o posterior y pnpm (`npm install -g pnpm`).

```bash
pnpm install
pnpm run dev          # abre http://localhost:5173 (en celular, la dirección "Network")
pnpm run build        # compila a dist/
pnpm run check:styles # revisa la consistencia de estilos
```

**Usuario de prueba:** `demo@anahuac.mx` / `Demo1234` (ya viene escrito en la pantalla de acceso). El correo de una cuenta nueva debe terminar en `@anahuac.mx`.

**Publicación:** al subir cambios a la rama `main`, GitHub Actions compila y publica el sitio en GitHub Pages (Settings → Pages → Source: GitHub Actions).

**Cómo extender el proyecto:**
- **Agregar una carrera:** crear su lista de materias y el semestre de su tronco común en `CAREER_PLANS` de `src/plan/courses.ts`.
- **Cambiar la seriación, el catálogo de electivas o las materias en inglés:** `SERIATION`, `ELECTIVE_CATALOG` y `ENGLISH_ELECTIVES` en el mismo archivo.
- **Cargar otro calendario:** editar `src/calendar/official2026.ts` (una línea por tipo de evento).
- **Actualizar precios:** agregar la nueva tabla a `PRICE_HISTORY` en `src/finance/pricing.ts`.
- **Agregar un backend:** `src/lib/storage.ts` es la única capa que habría que sustituir.
