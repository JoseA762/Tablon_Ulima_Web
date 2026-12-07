# Contrato técnico del grupo — Tablón ULima

Este documento es la **interfaz entre las seis historias**. Define rutas, almacenamiento, entidades, servicios y
componentes compartidos. Cambiarlo requiere acuerdo del grupo (un PR que lo revisen al menos dos integrantes).

## 1. Estructura y dueños

```
src/
├─ main.jsx, App.jsx, index.css        ← núcleo (no se edita en las ramas de historia)
├─ routes/                             ← núcleo: registro de módulos y protección por rol
├─ context/                            ← núcleo: AuthContext, ToastContext, DialogContext
├─ services/                           ← núcleo: capa de datos (un servicio por entidad)
├─ hooks/                              ← núcleo: useForm, useData (lectura reactiva de las colecciones)
├─ data/                               ← núcleo: imagenes.js (resuelve las fotos 'img:<archivo>' que entrega el API)
├─ api/                                ← núcleo: http.js, único lugar con fetch
├─ utils/                              ← núcleo: constants (rutas y valores), format, validators, image
├─ components/shared/, components/layout/  ← núcleo: módulo compartido (tarjeta, galería, badges, diálogos…)
└─ features/
   ├─ cuenta/          ← Parte 1 · HU-1 Cuenta y acceso
   ├─ publicaciones/   ← Parte 2 · HU-2 Publicaciones
   ├─ catalogo/        ← Parte 3 · HU-3 Catálogo y búsqueda
   ├─ ofertas/         ← Parte 4 · HU-4 Ofertas
   ├─ acuerdos/        ← Parte 5 · HU-5 Acuerdos de entrega
   └─ reputacion/      ← Parte 6 · HU-6 Reputación
```

**Regla de oro:** cada rama solo crea o modifica archivos dentro de **su** carpeta `src/features/<modulo>/`
. El núcleo viaja idéntico en las seis ramas: Git fusiona sin conflictos los cambios
idénticos, así que no importa el orden en que se integren.

## 2. Registro de rutas (sin tocar App.jsx)

Cada módulo exporta su lista de rutas en `src/features/<modulo>/routes.jsx`. `src/routes/registry.jsx` las descubre
con `import.meta.glob` y `App.jsx` las monta. La protección por rol se declara en la ruta:

```jsx
export default [
  { path: '/favoritos', element: <FavoritosPage />, roles: ['USUARIO'] }, // RequireRole
  { path: '/login', element: <LoginPage />, guestOnly: true },            // GuestOnly
];
export const Global = MiComponente;                  // opcional: se monta una vez en toda la app
export const slots = { 'oferta.enviar': EnviarOfertaModal }; // opcional: componente que otra historia usa
```

| Módulo | Rutas (ver `RUTAS` en `src/utils/constants.js`) |
| --- | --- |
| cuenta | `/` · `/login` · `/registro` · `/recuperar` · `/mi-cuenta` · `/acceso-denegado` · `/admin` · `*` (404) |
| publicaciones | `/mis-publicaciones` · `/publicar` · `/mis-publicaciones/:id/editar` · `/mis-publicaciones/:id/fotografias` |
| catalogo | `/catalogo` (filtros en la URL: `?q=&categoria=&curso=&min=&max=&condicion=&orden=&p=`) · `/catalogo/aviso/:id` · `/catalogo/vendedor/:id` · `/favoritos` |
| ofertas | `/ofertas?tab=recibidas\|enviadas&aviso=` · `/ofertas/:id` (hilo de negociación) |
| acuerdos | `/acuerdos` · `/acuerdos/:id` · `/acuerdos/:id/coordinar` · `/acuerdos/:id/generado` |
| reputacion | `/calificaciones` · `/calificaciones/calificar/:acuerdoId` · `/perfil/:userId` |

Todas las rutas de usuario llevan `roles: ['USUARIO']` (incluida `/acuerdos`). Sin sesión se va a `/login`
(y se vuelve a la ruta pedida al ingresar); con un rol no permitido se va a `/acceso-denegado`.

**Slots** (un módulo usa un componente de otro sin importarlo directamente; `getSlot()` se llama dentro del componente):

| Slot | Dueño | Props | Lo usa |
| --- | --- | --- | --- |
| `oferta.enviar` | ofertas (4.5) | `aviso`, `onClose()`, `onSent(oferta)` | catalogo, botón «Ofertar» del detalle |

## 3. Datos y almacenamiento en el navegador

Todos los datos vienen del API REST (sección 8). Las colecciones se guardan solo en una caché en memoria
(`src/services/storage.js` + `src/services/datos.js`); `localStorage`/`sessionStorage` guardan únicamente el token JWT
(`tablon_token`: localStorage si «Recordarme», si no sessionStorage). Claves de la caché en `src/services/keys.js`:

| Clave | Dueño | Contenido (endpoint) |
| --- | --- | --- |
| `tablon_users` / `tablon_me` | HU-1 | perfiles públicos (`GET /usuarios`) / cuenta en sesión (`GET /usuarios/me`) |
| `tablon_avisos` | HU-2 | `Aviso[]` (`GET /avisos`) |
| `tablon_favoritos` | HU-3 | `{ [userId]: [...] }` (`GET /favoritos`) |
| `tablon_ofertas` | HU-4 | `Oferta[]` (`GET /ofertas`); el servidor marca las vencidas |
| `tablon_acuerdos` | HU-5 | `Acuerdo[]` (`GET /acuerdos`) |
| `tablon_calificaciones` / `tablon_reputaciones` | HU-6 | `Calificacion[]` / reputación por usuario (`GET /reputacion/:id`) |

El bloqueo de inicio de sesión (423 tras 5 intentos) lo calcula el servidor; el cliente solo muestra su mensaje.
Los catálogos de UI (carreras, ciclos, puntos de encuentro, categorías, cursos, condiciones, motivos) son constantes de
`src/utils/constants.js` porque el API aún no expone un endpoint de catálogos.

## 4. Entidades

Fechas en ISO 8601; `fecha` de encuentro en `AAAA-MM-DD`; montos en soles (número).

**Usuario** `{ id, nombres, apellidos, correo, carrera, ciclo, telefono, puntoEncuentroPreferido, rol: 'USUARIO'|'ADMINISTRADOR', bloqueado, verificado, foto, creadoEn, tiempoRespuesta, reputacionPrevia, estadisticas }` (la contraseña no sale del servidor)

**Aviso** `{ id, vendedorId, titulo, descripcion, categoria, curso|null, condicion, precio, aceptaOfertas, minimo|null, fotos: string[] (la 1.ª es la portada), estado: 'borrador'|'publicado'|'pausado'|'reservado'|'vendido', creadoEn, actualizadoEn, publicadoEn, vendidoEn }`
Transiciones del dueño: borrador→publicado · publicado⇄pausado · publicado/pausado→vendido. `reservado` lo pone HU-4 al aceptar una oferta;
HU-5 lo devuelve a `publicado` (cancelación) o lo pasa a `vendido` (entrega confirmada por ambos).

**Oferta** `{ id, avisoId, compradorId, vendedorId, aviso: { titulo, precio, minimo }, estado: 'enviada'|'contraofertada'|'aceptada'|'rechazada'|'vencida'|'retirada', turno: 'vendedor'|'comprador'|null, montoComprador, montoVendedor, montoFinal, acuerdoId, historial: [{ autorId, tipo: 'oferta'|'contraoferta'|'aceptada'|'rechazada'|'retirada'|'vencida', monto, mensaje, fecha }], creadaEn, actualizadaEn, venceEn }`
Reglas: una oferta activa por aviso y comprador · monto entre el mínimo y el precio pedido · se retira solo si el vendedor no respondió ·
vence a los 7 días sin respuesta · al aceptar se genera el acuerdo, el aviso queda reservado y las demás ofertas activas se rechazan.

**Acuerdo** `{ id: 'A-0000', ofertaId, avisoId, vendedorId, compradorId, monto, aviso: { titulo, precio, categoria, curso, condicion }, estado: 'por_coordinar'|'propuesta'|'acordado'|'entregado'|'cancelado', propuesta: { lugar, fecha, franja, mensaje, autorId, enviadaEn }|null, encuentro: { lugar, fecha, franja }|null, codigoEntrega (solo lo recibe el vendedor; para el comprador es null), fueAcordado, confirmaciones: { vendedor: null, comprador } (solo el comprador confirma, al ingresar el código), cancelacion: { motivo, comentario, autorId, fecha, sinPenalidad }|null, historial: [{ tipo, texto, autorId, fecha }], creadoEn, coordinarAntesDe, entregadoEn }`

**Calificación** `{ id, acuerdoId, autorId, destinatarioId, rolDestinatario, puntaje 1-5, destacados[], comentario (≤300, sin teléfonos ni correos), creadaEn, editadaEn, editableHasta (entrega + 7 días) }`
Vendedor confiable: más de 10 acuerdos cerrados y promedio ≥ 4.5.

## 5. Servicios (capa de datos)

Las vistas **leen** con los hooks de `src/hooks/useData.js` (`useAvisos`, `useOfertas`, `useAcuerdos`, `useCalificaciones`,
`useFavoritos(userId)`, `useUsuario(id)`, `useReputacion(userId)`, `useReputaciones(ids)`) y **escriben** solo con los servicios. Los servicios validan
las reglas («en el servidor») y lanzan `Error` con un mensaje listo para mostrar (y `error.errores` por campo cuando aplica).

| Servicio | Funciones principales |
| --- | --- |
| `userService` | `findById` · `createUser` · `updateUser` · `iniciarSesion` · `clearSession` |
| `avisosService` | `validarAviso` · `crear` · `actualizar` · `guardarFotos` · `cambiarEstado` · `eliminar` · `duplicar` · `minimoDe` · `TRANSICIONES` |
| `favoritosService` | `deUsuario` · `esFavorito` · `alternar` · `quitar` · `marcarAvisados` |
| `ofertasService` | `crear` · `retirar` · `contraofertar` · `aceptar` · `rechazar` · `recibidas` · `enviadas` · `activaDe` · `validarMonto` · `montoActual` · |
| `acuerdosService` | `proponer` · `aceptarPropuesta` · `confirmarEntrega(id, userId, codigo)` · `cancelar` · `estadoPara` · `pendiente` · `rolEn` · `contraparteId` |
| `calificacionesService` | `calificar` · `editar` · `eliminar` · `emitidas` · `recibidas` · `pendientes` · `editable` (la reputación la entrega el API: hook `useReputacion`) |

Estos servicios llaman a la API REST (`src/api/http.js`); las vistas no cambian.

## 6. Módulo compartido (`src/components/shared`)

`AvisoCard` (tarjeta de aviso) · `Gallery` (galería con visor ampliado) · `StatusBadge` (estado con texto y color) ·
`Modal` · `EmptyState` (ícono, título, texto y una acción) · `Pagination` + `paginar()` · `Stars` · `UserAvatar` ·
`Breadcrumb` · `FormField` · `PasswordField`. Encabezado y pie en `src/components/layout`.

- Notificaciones: `const { showToast } = useToast(); showToast('Tu aviso se publicó correctamente.', 'success' | 'error' | 'info' | 'warn')`.
- Confirmaciones: `const { confirm } = useDialog(); if (await confirm({ title, message, confirmLabel, tone: 'danger', typeToConfirm: 'ELIMINAR' })) …`
- **Prohibido** `alert()`, `confirm()` del navegador, manipular el DOM con `document.querySelector` y estilos en línea:
  cada módulo tiene su hoja de estilos con prefijo propio (`cuenta-`, `pub-`, `cat-`, …).

## 7. API REST

El frontend ya no guarda datos en `localStorage`: `src/api/http.js` llama al API (`VITE_API_URL`) con el token JWT
y los servicios de `src/services/` mantienen sus mismos nombres, ahora `async`. Las colecciones llegan a una caché en
memoria (`src/services/storage.js` + `src/services/datos.js`) y las vistas siguen leyendo con los hooks de `useData.js`.
Cada historia es dueña de sus tablas en el backend (`backend/src/{controllers,routes,repositories,services,validators}/<modulo>.*`); cuando una historia necesita
cambiar algo de otra, llama a su servicio dentro de una transacción de Sequelize.

| Historia | Recurso | Endpoints |
| --- | --- | --- |
| HU-1 | `/api/auth` · `/api/usuarios` | `POST /auth/registro` 201 · `POST /auth/login` 200/401/403/423 · `POST /auth/recuperar` 204 · `POST /auth/verificar` 204 · `GET /usuarios` · `GET /usuarios/:id` · `GET /usuarios/me` · `PATCH /usuarios/me` · `PUT /usuarios/me/password` 204 · 2FA: ver «Verificación en dos pasos» |
| HU-2 | `/api/avisos` | `GET /avisos` · `GET /avisos/:id` · `POST /avisos` 201 · `PUT /avisos/:id` · `PUT /avisos/:id/fotos` · `PATCH /avisos/:id/estado` (409 si la transición no está permitida) · `POST /avisos/:id/duplicados` 201 · `DELETE /avisos/:id` |
| HU-3 | `/api/favoritos` | `GET /favoritos` · `POST /favoritos` 201/409 · `PATCH /favoritos/avisados` · `DELETE /favoritos/:avisoId` 204 |
| HU-4 | `/api/ofertas` | `GET /ofertas` · `GET /ofertas/:id` · `POST /ofertas` 201/409 · `POST /ofertas/:id/contraofertas` · `PATCH /ofertas/:id/retiro` · `PATCH /ofertas/:id/rechazo` · `POST /ofertas/:id/aceptacion` 201 (crea el acuerdo) |
| HU-5 | `/api/acuerdos` | `GET /acuerdos` · `GET /acuerdos/:id` · `PUT /acuerdos/:id/propuesta` · `PATCH /acuerdos/:id/propuesta/aceptacion` · `POST /acuerdos/:id/confirmaciones` `{ codigo }` 201 (solo el comprador; 400 si el código no coincide, 403 si es el vendedor, 409 si no está acordado) · `PATCH /acuerdos/:id/cancelacion` |
| HU-6 | `/api/calificaciones` · `/api/reputacion` | `GET /calificaciones` · `POST /calificaciones` 201/409 · `PUT /calificaciones/:id` (403 fuera de los 7 días) · `DELETE /calificaciones/:id` 204 · `GET /reputacion/:userId` |
| Núcleo | `/api` | `GET /salud` · `POST /demo/restablecer` 204 · `GET /tareas/vencer-ofertas` (Vercel Cron) |

Errores: `{ success: false, message, errores?: { campo: 'mensaje' } }` con 400 (validación), 401 (sin sesión o token
vencido: el frontend cierra la sesión y lleva a `/login`), 403 (rol o dueño), 404, 409 (conflicto de estado o duplicado)
y 423 (bloqueo temporal tras 5 intentos de inicio de sesión).

### Verificación en dos pasos (TOTP / Google Authenticator)

`GET /usuarios/me` incluye `dosPasos` (boolean). Servicios: `userService.js` (inicio de sesión) y `dosPasosService.js` (cuenta).

| Ruta | Respuesta |
| --- | --- |
| `POST /usuarios/me/2fa/configuracion` | 200 `{ secreto, otpauthUrl, qr }` (`qr` = data URL PNG) · 409 si ya está activa |
| `POST /usuarios/me/2fa/activacion` `{ codigo }` | 200 `{ codigosRespaldo: [10] }` (única vez) · 400 `{ errores: { codigo } }` |
| `DELETE /usuarios/me/2fa` `{ password, codigo }` | 204 · 400 `{ errores: { password \| codigo } }` (`http.delete(path, body)` acepta cuerpo opcional) |
| `POST /auth/login` | 200 `{ token, usuario }`, o 200 `{ requiere2fa: true, desafio }` (sin token) |
| `POST /auth/login/2fa` `{ desafio, codigo }` | 200 `{ token, usuario }` · 401 `{ message, restantes }` código inválido · 423 `{ message, minutos }` bloqueo · 401 sin `restantes` = desafío vencido |

Flujo en el frontend: `login()` devuelve `{ ok: true, requiere2fa, desafio }` sin guardar token; `LoginPage` muestra en la misma
pantalla `LoginTwoFactorStep` (código de 6 dígitos o de respaldo `XXXX-XXXX`) y llama `verifyTwoFactor(desafio, codigo, { recordar })`,
que guarda el token y completa la sesión como el login normal. Si el desafío venció se vuelve al paso de contraseña.
En «Mi cuenta», `TwoFactorCard` cubre activar (QR + código), códigos de respaldo (se muestran una vez) y desactivar (contraseña + código);
tras activar/desactivar se refresca el usuario en sesión (`dosPasos`).
Aviso post-login: si el login termina sin segundo paso y `usuario.dosPasos` es `false`, `LoginPage` llama `pedirAvisoDosPasos(usuario.id)`
(`features/cuenta/avisoDosPasos.js`). El `Global` de HU-1 (`AvisoDosPasos`) muestra el recuadro flotante hasta que se cierre con la «X»,
se pulse «Redireccionar» (`/mi-cuenta#dos-pasos`), se active la verificación o se cierre la sesión.
