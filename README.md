# UniTrack

UniTrack es una aplicación web de demostración para que los estudiantes de la Universidad Anáhuac Cancún lleven el registro de sus materias, vean el porcentaje de carrera que llevan, planeen su plan de estudios, consulten el calendario institucional y calculen el costo de sus créditos con o sin beca.

El plan de estudios (Diseño Multimedia 2025, 378 créditos) está dividido en tres bloques: Profesional, Interdisciplinario y Anáhuac. Las electivas son espacios que el alumno llena con una materia de un catálogo variable, y las materias seriadas no se pueden adelantar a sus requisitos.

Es un prototipo **solo frontend**: no hay servidor ni base de datos. Los datos son de ejemplo y se guardan en el navegador (localStorage). No se conecta con sistemas universitarios oficiales.

## Tecnología

- React + TypeScript
- Vite
- pnpm para gestionar dependencias

## Requisitos

- Node.js 18 o posterior
- pnpm (`npm install -g pnpm` si aún no lo tienes)

## Instalar y ejecutar

1. Abre una terminal dentro de la carpeta del proyecto.
2. Instala las dependencias:

   ```bash
   pnpm install
   ```

3. Inicia la aplicación:

   ```bash
   pnpm run dev
   ```

4. Abre la dirección que muestre la terminal; normalmente es `http://localhost:5173`. Para verla desde un celular en la misma red Wi-Fi, usa la dirección marcada como `Network`.

En Windows también puedes ejecutar `ABRIR-UNITRACK.cmd`, que abre la aplicación local en el puerto `4180`.

## Usuario de prueba

La pantalla de acceso ya trae escritos el correo y la contraseña de prueba, así que basta con pulsar **Iniciar sesión**.

| Dato | Valor |
|---|---|
| Correo | `demo@anahuac.mx` |
| Contraseña | `Demo1234` |

Para revisar el flujo de registro, pulsa **Crear cuenta**. El correo debe terminar en `@anahuac.mx` y la contraseña necesita 8 caracteres, mayúscula, minúscula y número. Las cuentas nuevas solo existen en el navegador donde se crean.

## Estructura del proyecto

| Ruta | Qué contiene |
|---|---|
| `src/App.tsx` | Estructura general: barra lateral, barra superior y cambio de secciones |
| `src/components/` | Una pantalla por archivo: `Auth`, `Planning`, `Progress`, `Calendar`, `Finance`, además del tutorial, íconos y logotipo |
| `src/plan/` | El plan de estudios: `courses.ts` (materias, bloques, electivas y seriación) y `rules.ts` (reglas de seriación y totales) |
| `src/data.ts` | Datos de ejemplo: usuario de prueba y eventos del calendario |
| `src/lib/` | Almacenamiento en el navegador (`storage.ts`) y utilidades de fechas (`dates.ts`) |
| `src/styles/` | Estilos separados por tema. **`tokens.css` define colores, esquinas y sombras de todo el sitio** |
| `public/images/` | Imágenes públicas, por ejemplo la foto del acceso (`login-campus.jpg`) |
| `docs/wireframes/` | Wireframes en SVG para importar a Figma |

## Cambiar la apariencia

Los colores, el redondeo de esquinas y las sombras están en `src/styles/tokens.css`. Cambia el valor allí y se actualiza en todo el sitio. La regla de color del sistema está explicada al inicio de ese archivo.

## Comandos útiles

```bash
pnpm run build
pnpm run preview
```

`pnpm run build` genera la versión lista para publicar en `dist/`.
