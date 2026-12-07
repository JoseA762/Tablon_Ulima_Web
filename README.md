# Tablón ULima — aplicación React (Grupo 4)

Aplicación React + Vite + React Router (frontend). Consume el API REST del repositorio `backend`
mediante `src/api/http.js`.

## Cómo ejecutarla

Se levanta desde la subcarpeta `frontend/` (requiere Node.js 20.19+ o 22.12+). El API (`backend/`) debe estar en marcha.

```bash
cd frontend
npm install
cp .env.example .env   # en Windows: copy .env.example .env
npm run dev        # abre http://localhost:5173
npm run build      # compila en dist/ (no se sube al repositorio)
```

Los datos vienen del API REST (repositorio `backend`, PostgreSQL). Configura la URL del API en `.env`
(copia `.env.example`): `VITE_API_URL=http://localhost:3005/api`. Las cuentas de demostración las crea la semilla del
backend (ver el `README.md` de la raíz); no se muestran en la aplicación. Con `VITE_PERMITIR_DEMO=true` (solo desarrollo) el
inicio de sesión ofrece «Restablecer datos de demostración», que le pide al API recargar la semilla.

## Despliegue en Vercel

1. Importa este repositorio en Vercel (framework: Vite; comando `npm run build`; carpeta `dist`).
2. En *Settings → Environment Variables* agrega `VITE_API_URL` con la URL del API desplegado, terminada en `/api`.
3. `vercel.json` redirige todas las rutas a `index.html` para que React Router funcione al recargar.

## Organización

- `src/features/<modulo>/`: una carpeta por historia (cuenta, publicaciones, catalogo, ofertas, acuerdos, reputacion), con sus
  páginas, componentes, estilos y `routes.jsx`.
- Núcleo compartido: `src/services` (datos), `src/context` (sesión, notificaciones, diálogos), `src/components/shared`
  (tarjeta de aviso, galería, badges, modal, estado vacío…), `src/routes` (registro de módulos y protección por rol).

Las reglas para trabajar sin pisarse (rutas, claves de almacenamiento, entidades, servicios y componentes compartidos)
están en **[CONTRATO.md](./CONTRATO.md)**.

## Verificación antes de cada pull request

1. `npm install` y `npm run build` terminan sin errores.
2. `npm run dev`: recorrer las vistas de la parte y **recargar la página** en cada una (la ruta debe mantenerse).
3. Las acciones de escritura muestran una notificación; las destructivas piden confirmación en un diálogo del grupo.
4. Las vistas que pueden quedar sin datos muestran su estado vacío (probar con una cuenta nueva).
5. Los datos creados (avisos, favoritos, ofertas, acuerdos, calificaciones) siguen ahí después de recargar (vienen del API).
6. Después de fusionar en `main`: `npm run build` y recorrido completo: publicar un aviso, ofertar desde otra cuenta, aceptar,
   coordinar punto y horario, confirmar la entrega ambos y calificarse.

## Verificación en dos pasos

En **Mi cuenta** se puede activar la verificación en dos pasos (Google Authenticator u otra app TOTP): se escanea el QR, se confirma con un
código de 6 dígitos y se guardan 10 códigos de respaldo (se muestran una sola vez). Al iniciar sesión, si la cuenta la tiene activa,
la pantalla de acceso pide el código (o un código de respaldo) después de la contraseña. Si la cuenta no la tiene activa,
al iniciar sesión aparece un aviso flotante en la esquina inferior derecha con el botón «Redireccionar», que lleva a esa
sección de Mi cuenta. Rutas y flujo: `CONTRATO.md`.

## Integrantes

| Integrante | Historia |
| --- | --- |
| Leonardo Aaron Saenz Sevillano | HU-1 · Cuenta y acceso |
| Sebastian Solorzano Sullca | HU-2 · Publicaciones |
| Carlos Gustavo Osorio Yovera | HU-3 · Catálogo y búsqueda |
| José Ariel Ramos García | HU-4 · Ofertas |
| Freddy Axel Albites Montalvo | HU-5 · Acuerdos de entrega |
| Alvaro Ernesto Marroquin Ramos | HU-6 · Reputación |
