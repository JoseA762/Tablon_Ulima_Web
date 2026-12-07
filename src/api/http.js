// Cliente HTTP centralizado (2.ª entrega). Todos los servicios llaman al API REST por aquí.
// - Base: VITE_API_URL (p. ej. http://localhost:3005/api o https://tablon-api.vercel.app/api).
// - Envía el token JWT de la sesión en «Authorization: Bearer …».
// - Si el API responde 401 en una ruta protegida, cierra la sesión y avisa a la app (ver useSesionExpirada en App.jsx).
// - Los errores llegan como ApiError con el mensaje del servidor listo para mostrar en un toast
//   y, cuando aplica, los errores por campo en error.errores.
import { STORAGE_KEYS as K } from '../services/keys';
import { readRaw, session, writeRaw } from '../services/storage';

const API_BASE = import.meta.env.VITE_API_URL;
if (import.meta.env.PROD && !API_BASE) {
  // Vite incrusta VITE_API_URL al construir: definirla en Vercel y volver a desplegar.
  console.error('Falta VITE_API_URL: la web no puede llamar al API en producción.');
}
export const API_URL = (API_BASE || 'http://localhost:3005/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(status, data = {}) {
    super(data.message || (status ? `Error ${status}` : 'No se pudo conectar con el servidor. Revisa tu conexión.'));
    this.name = 'ApiError';
    this.status = status;
    Object.assign(this, data); // errores, reason, restantes, minutos…
  }
}

// ===== Token de la sesión («Recordarme» = localStorage; si no, sessionStorage) =====
export const getToken = () => readRaw(K.token) || session.get(K.token, null);

export function setToken(token, recordar = true) {
  clearToken();
  if (recordar) writeRaw(K.token, token);
  else session.set(K.token, token);
}

export function clearToken() {
  writeRaw(K.token, null);
  session.remove(K.token);
}

export const EVENTO_SESION_EXPIRADA = 'tablon:sesion-expirada';

async function request(method, path, body) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(0);
  }

  if (res.status === 204) return null;
  let data = null;
  const texto = await res.text();
  if (texto) {
    try { data = JSON.parse(texto); } catch { data = { message: texto }; }
  }

  if (!res.ok) {
    // Sesión vencida o inválida en una ruta protegida: se cierra y se redirige al inicio de sesión.
    if (res.status === 401 && token && !path.startsWith('/auth/')) {
      clearToken();
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    }
    throw new ApiError(res.status, data || {});
  }
  return data;
}

export const http = {
  get: path => request('GET', path),
  post: (path, body = {}) => request('POST', path, body),
  put: (path, body = {}) => request('PUT', path, body),
  patch: (path, body = {}) => request('PATCH', path, body),
  delete: (path, body) => request('DELETE', path, body) // cuerpo opcional (p. ej. desactivar 2FA)
};

export default http;
