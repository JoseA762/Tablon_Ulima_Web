# Parte 1 · Cuenta y acceso (HU-1) — guía de integración

Rama: `parte-1-cuenta` · Carpeta propia: `src/features/cuenta/` · Vistas 1.1 a 1.8

## Observaciones del profesor que atiende esta parte

- G1 (1): con la sesión iniciada, recargar cualquier página ya no lleva a /catalogo. La sesión se restaura antes del primer render y cada ruta se conserva (la causa, el módulo anterior de publicaciones, la retira la Parte 2; mientras tanto el puente evita el salto).
- G2: el login y el registro existen una sola vez (esta carpeta) y todos los módulos usan el mismo AuthContext; se evitan los estilos en línea (hoja cuenta.css).
- G1 (6) y G3: README raíz con la subcarpeta de la app y la lista de integrantes (núcleo).

## Qué cambia

- 1.1 Landing con cifras reales del tablón, categorías que abren el catálogo filtrado y avisos recientes con la tarjeta compartida.
- 1.2 Inicio de sesión con «Recordarme», enlace de recuperación y cuentas de demostración.
- 1.3 Registro con validación en línea y modal «Cuenta creada» (1.8).
- 1.4 Recuperación en 3 pasos: temporizador de reenvío, enlace vencido y nueva contraseña (1.8).
- 1.5 Mi cuenta: datos personales, cambio de contraseña, punto de encuentro preferido, foto, reputación y actividad del ciclo.
- 1.6 Acceso denegado con mensaje según la sección y el rol; 1.7 página 404.
- 1.8 Error de credenciales con intentos restantes, bloqueo temporal tras 5 intentos y botón «Verificando…».

## Archivos de la parte (dentro de `react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/`)

**Creados:**

- `src/features/cuenta/components/AvatarUploader.jsx`
- `src/features/cuenta/components/ChangePasswordForm.jsx`
- `src/features/cuenta/components/CuentaCreadaModal.jsx`
- `src/features/cuenta/components/MeetingPointCard.jsx`
- `src/features/cuenta/components/PersonalDataForm.jsx`
- `src/features/cuenta/components/ProfileCard.jsx`
- `src/features/cuenta/cuenta.css`
- `src/features/cuenta/loginAttempts.js`
- `src/features/cuenta/pages/AccountPage.jsx`
- `src/features/cuenta/pages/AdminHomePage.jsx`
- `src/features/cuenta/pages/ForbiddenPage.jsx`
- `src/features/cuenta/pages/LandingPage.jsx`
- `src/features/cuenta/pages/LoginPage.jsx`
- `src/features/cuenta/pages/NotFoundPage.jsx`
- `src/features/cuenta/pages/RecoverPasswordPage.jsx`
- `src/features/cuenta/pages/RegisterPage.jsx`
- `src/features/cuenta/routes.jsx`

**Eliminados (código anterior reemplazado):**

- `src/pages/auth`
- `src/components/auth`

**Núcleo compartido** (llega idéntico en las seis partes; si otra rama ya lo integró, Git no mostrará diferencias):

- `CONTRATO.md` (nuevo)
- `README.md` (modificado)
- `VERIFICACION.md` (modificado)
- `index.html` (modificado)
- `package.json` (modificado)
- `public/favicon.svg` (nuevo)
- `public/img/logo-tablon.svg` (nuevo)
- `src/App.jsx` (modificado)
- `src/components/layout/Footer.jsx` (modificado)
- `src/components/layout/Header.jsx` (modificado)
- `src/components/shared/AvisoCard.jsx` (nuevo)
- `src/components/shared/Breadcrumb.jsx` (nuevo)
- `src/components/shared/EmptyState.jsx` (nuevo)
- `src/components/shared/FormField.jsx` (nuevo)
- `src/components/shared/Gallery.jsx` (nuevo)
- `src/components/shared/Modal.jsx` (nuevo)
- `src/components/shared/Pagination.jsx` (nuevo)
- `src/components/shared/PasswordField.jsx` (nuevo)
- `src/components/shared/Stars.jsx` (nuevo)
- `src/components/shared/StatusBadge.jsx` (nuevo)
- `src/components/shared/UserAvatar.jsx` (nuevo)
- `src/components/shared/index.js` (nuevo)
- `src/context/AuthContext.jsx` (modificado)
- `src/context/DialogContext.jsx` (nuevo)
- `src/context/ToastContext.jsx` (modificado)
- `src/data/imagenes.js` (nuevo)
- `src/data/seed.json` (nuevo)
- `src/hooks/useData.js` (nuevo)
- `src/index.css` (modificado)
- `src/main.jsx` (modificado)
- `src/routes/ProtectedRoute.jsx` (modificado)
- `src/routes/legacyBridge.jsx` (nuevo)
- `src/routes/registry.jsx` (nuevo)
- `src/services/acuerdosService.js` (nuevo)
- `src/services/avisosService.js` (nuevo)
- `src/services/calificacionesService.js` (nuevo)
- `src/services/favoritosService.js` (nuevo)
- `src/services/keys.js` (nuevo)
- `src/services/ofertasService.js` (nuevo)
- `src/services/seed.js` (nuevo)
- `src/services/storage.js` (nuevo)
- `src/services/userService.js` (modificado)
- `src/utils/constants.js` (modificado)
- `src/utils/format.js` (nuevo)
- `src/utils/image.js` (modificado)
- `.github/pull_request_template.md` (raíz del repositorio)
- `.gitignore` (raíz del repositorio)
- `README.md` (raíz del repositorio)
- `docs/integracion/parte-1.md` (esta guía)

## Pasos en Git (commits pequeños, sin subir por la web)

```bash
git checkout main && git pull
git checkout -b parte-1-cuenta
# Copia el contenido de parte-1.zip sobre el repositorio (reemplazando archivos) y luego:
git rm -r --quiet --ignore-unmatch "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/pages/auth" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/components/auth"
git add .gitignore README.md .github "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/CONTRATO.md" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/README.md" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/VERIFICACION.md" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/package.json" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/index.html" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/public" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/main.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/App.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/index.css" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/routes" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/context" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/services" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/hooks" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/data" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/utils" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/components/shared" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/components/layout"
git commit -m "chore(nucleo): contrato compartido del grupo (servicios, contextos, componentes y registro de rutas)"
git add "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/routes.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/loginAttempts.js" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/pages/LoginPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/pages/RegisterPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/pages/RecoverPasswordPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/components/CuentaCreadaModal.jsx"
git commit -m "feat(cuenta): inicio de sesión, registro y recuperación de contraseña (1.2-1.4, 1.8)"
git add "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/pages/AccountPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/components"
git commit -m "feat(cuenta): Mi cuenta con datos, contraseña, punto de encuentro y actividad (1.5)"
git add "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/pages/LandingPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/pages/ForbiddenPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/pages/NotFoundPage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/pages/AdminHomePage.jsx" "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src/features/cuenta/cuenta.css"
git commit -m "feat(cuenta): landing, acceso denegado y 404 (1.1, 1.6, 1.7)"
git add -A "react/TablonULima-VerFinal-Grupo 4/TablonULima-Integrado/src" docs
git commit -m "refactor(cuenta): retira el código anterior reemplazado por features/cuenta y documenta la integración"
git merge main   # trae lo ya integrado por otras ramas (no genera conflictos) y deja el PR solo con tu parte
git push -u origin parte-1-cuenta
```

Luego abre el pull request hacia `main`, completa la plantilla y pide la revisión de otro integrante.

## Cómo probarla

1. Ingresa con una contraseña errada: aparece el error con los intentos restantes y el botón pasa a «Verificando…».
2. Ingresa como Rosa (20201234@aloe.ulima.edu.pe / Rosa1234), abre /mi-cuenta y recarga: la ruta se mantiene.
3. Crea una cuenta nueva: aparece «Cuenta creada»; con «Demo: simular clic en el enlace» queda verificada.
4. Recupera la contraseña de Rosa: paso 2 con temporizador, paso 3 con la nueva contraseña, luego ingresa con ella.
5. Como administrador (20150001@aloe.ulima.edu.pe / Admin1234) abre /favoritos: se muestra Acceso denegado.
