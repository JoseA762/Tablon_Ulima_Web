// Servicio de usuarios (dueño: HU-1). Mantiene la API original para no romper a quien ya lo usa.
// 2.ª entrega: los datos vienen de /api/usuarios y la contraseña se valida y cifra en el servidor (bcrypt).
import http, { clearToken, setToken } from '../api/http';
import { STORAGE_KEYS as K } from './keys';
import { read } from './storage';
import { cargarTodo, refrescar } from './datos';

const NINGUNO = [];

export const findById = id => (read(K.usuarios, NINGUNO) || NINGUNO).find(u => u.id === id);

export async function createUser(data) {
  return http.post('/auth/registro', {
    nombres: data.nombres.trim(),
    apellidos: data.apellidos.trim(),
    correo: data.correo.trim().toLowerCase(),
    password: data.password,
    carrera: data.carrera,
    ciclo: data.ciclo
  });
}

// Demo: simula el clic en el enlace de verificación del correo.
export async function verificarCorreo(correo) {
  await http.post('/auth/verificar', { correo });
}

// patch: campos a modificar de la cuenta en sesión.
export async function updateUser(patch) {
  await http.patch('/usuarios/me', patch);
  await refrescar('yo', 'usuarios');
  return read(K.yo, null);
}

export async function cambiarPassword(actual, nueva) {
  await http.put('/usuarios/me/password', { actual, nueva });
}

export async function recuperarPassword(correo, password) {
  await http.post('/auth/recuperar', { correo, password });
}

// ===== Sesión (JWT) =====
// Devuelve el usuario, o { requiere2fa: true, desafio } si la cuenta pide el segundo paso (aún sin token).
export async function iniciarSesion(correo, password, recordar = true) {
  const data = await http.post('/auth/login', { correo: correo.trim().toLowerCase(), password });
  if (data.requiere2fa) return { requiere2fa: true, desafio: data.desafio };
  return completarSesion(data, recordar);
}

// Segundo paso: código de la app (6 dígitos) o de respaldo (XXXX-XXXX).
export async function verificarDosPasos(desafio, codigo, recordar = true) {
  const data = await http.post('/auth/login/2fa', { desafio, codigo: codigo.trim() });
  return completarSesion(data, recordar);
}

async function completarSesion({ token, usuario }, recordar) {
  setToken(token, recordar);
  await cargarTodo();
  notificarSesion();
  return usuario;
}

export async function clearSession() {
  clearToken();
  await cargarTodo().catch(() => {});
  notificarSesion();
}

// Mismo evento que usaban los módulos anteriores para avisar cambios de sesión.
function notificarSesion() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('tablon:auth-changed'));
}
