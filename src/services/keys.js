// CONTRATO · Claves de los datos en el navegador.
// 2.ª entrega: las colecciones llegan del API y se guardan solo en memoria (caché de la sesión);
// en localStorage/sessionStorage queda únicamente el token JWT de la sesión.
export const STORAGE_KEYS = {
  usuarios: 'tablon_users',              // HU-1 · perfiles públicos (GET /api/usuarios)
  yo: 'tablon_me',                       // HU-1 · cuenta en sesión (GET /api/usuarios/me)
  token: 'tablon_token',                 // HU-1 · JWT (localStorage si «Recordarme», si no sessionStorage)
  avisos: 'tablon_avisos',               // HU-2 · Publicaciones (GET /api/avisos)
  favoritos: 'tablon_favoritos',         // HU-3 · Catálogo y búsqueda (GET /api/favoritos)
  ofertas: 'tablon_ofertas',             // HU-4 · Ofertas (GET /api/ofertas)
  acuerdos: 'tablon_acuerdos',           // HU-5 · Acuerdos de entrega (GET /api/acuerdos)
  calificaciones: 'tablon_calificaciones', // HU-6 · Reputación (GET /api/calificaciones)
  reputaciones: 'tablon_reputaciones'    // HU-6 · reputación por usuario (GET /api/reputacion/:id)
};
