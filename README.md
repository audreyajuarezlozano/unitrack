# UniTrack

UniTrack es una aplicación web de demostración para que estudiantes consulten su planeación, progreso, calendario académico y estimación de colegiatura.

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

3. Crea tu configuración local a partir del ejemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Edita `.env` y coloca las credenciales de demostración que usarás localmente.
5. Inicia la aplicación:

   ```bash
   pnpm run dev
   ```

6. Abre la dirección que muestre la terminal; normalmente es `http://localhost:5173`.

En Windows también puedes ejecutar `ABRIR-UNITRACK.cmd`, que abre la aplicación local en el puerto `4180`.

## Comandos útiles

```bash
pnpm run build
pnpm run preview
```

`pnpm run build` genera la versión lista para publicar en `dist/`.

## Trabajo en equipo y seguridad

- Nunca subas el archivo `.env` a GitHub. Ya está incluido en `.gitignore`.
- Comparte solo `.env.example`, que contiene valores de referencia sin secretos.
- Las variables `VITE_*` se incluyen en el navegador al compilar. No coloques contraseñas reales, llaves privadas o secretos de producción en ellas. Un proyecto productivo debe validarlos desde un servidor seguro.

## Alcance

La aplicación usa datos locales de demostración y no se conecta con sistemas universitarios oficiales.
