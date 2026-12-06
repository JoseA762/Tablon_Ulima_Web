// Intentos fallidos de inicio de sesión por correo (sessionStorage).
// Tras 5 intentos fallidos el correo queda bloqueado temporalmente 5 minutos.
import { STORAGE_KEYS } from '../../services/keys';
import { session } from '../../services/storage';

export const MAX_INTENTOS = 5;
const BLOQUEO_MS = 5 * 60 * 1000;

const leer = () => session.get(STORAGE_KEYS.intentosLogin, {});
const clave = email => (email || '').trim().toLowerCase();

export function estadoIntentos(email) {
  const r = leer()[clave(email)];
  if (!r) return { restantes: MAX_INTENTOS, bloqueadoHasta: null };
  if (r.bloqueadoHasta && r.bloqueadoHasta > Date.now()) return { restantes: 0, bloqueadoHasta: r.bloqueadoHasta };
  if (r.bloqueadoHasta) return { restantes: MAX_INTENTOS, bloqueadoHasta: null }; // ya pasó el bloqueo
  return { restantes: MAX_INTENTOS - r.fallidos, bloqueadoHasta: null };
}

export function registrarFallo(email) {
  const todos = leer();
  const previo = estadoIntentos(email);
  const fallidos = MAX_INTENTOS - previo.restantes + 1;
  todos[clave(email)] = fallidos >= MAX_INTENTOS
    ? { fallidos, bloqueadoHasta: Date.now() + BLOQUEO_MS }
    : { fallidos, bloqueadoHasta: null };
  session.set(STORAGE_KEYS.intentosLogin, todos);
  return estadoIntentos(email);
}

export function limpiarIntentos(email) {
  const todos = leer();
  delete todos[clave(email)];
  session.set(STORAGE_KEYS.intentosLogin, todos);
}
