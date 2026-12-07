// Carga de datos desde el API REST hacia la caché en memoria (src/services/storage.js).
// Las vistas leen con los hooks de src/hooks/useData.js; los servicios llaman a refrescar() después de escribir.
import http, { getToken } from '../api/http';
import { STORAGE_KEYS as K } from './keys';
import { read, write as guardar } from './storage';

const VACIO = [];

// Solo actualiza la caché (y vuelve a renderizar) si los datos del API cambiaron.
function write(key, valor) {
  const previo = read(key);
  if (previo !== undefined && previo !== null && JSON.stringify(previo) === JSON.stringify(valor)) return previo;
  return guardar(key, valor);
}

// Colecciones públicas (también para visitantes).
export const refrescarUsuarios = async () => write(K.usuarios, await http.get('/usuarios'));
export const refrescarAvisos = async () => write(K.avisos, await http.get('/avisos'));
export const refrescarCalificaciones = async () => write(K.calificaciones, await http.get('/calificaciones'));

// Reputación de un usuario (la calcula el API: promedio, distribución, cerrados, confiable).
export async function cargarReputacion(id) {
  const rep = await http.get(`/reputacion/${id}`);
  return write(K.reputaciones, { ...(read(K.reputaciones) || {}), [id]: rep });
}

// Colecciones del usuario en sesión.
export async function refrescarYo() {
  return write(K.yo, await http.get('/usuarios/me'));
}

export async function refrescarFavoritos() {
  const yo = read(K.yo);
  if (!yo || yo.rol !== 'USUARIO') return write(K.favoritos, {});
  return write(K.favoritos, { [yo.id]: await http.get('/favoritos') });
}

export async function refrescarOfertas() {
  const yo = read(K.yo);
  return write(K.ofertas, yo?.rol === 'USUARIO' ? await http.get('/ofertas') : VACIO);
}

export async function refrescarAcuerdos() {
  const yo = read(K.yo);
  return write(K.acuerdos, yo?.rol === 'USUARIO' ? await http.get('/acuerdos') : VACIO);
}

const REFRESCOS = {
  usuarios: refrescarUsuarios,
  avisos: refrescarAvisos,
  calificaciones: refrescarCalificaciones,
  yo: refrescarYo,
  favoritos: refrescarFavoritos,
  ofertas: refrescarOfertas,
  acuerdos: refrescarAcuerdos
};

// refrescar('avisos', 'ofertas') vuelve a pedir esas colecciones al API (en paralelo).
export async function refrescar(...nombres) {
  await Promise.all(nombres.map(n => REFRESCOS[n]()));
}

export function limpiarPrivados() {
  write(K.yo, null);
  write(K.favoritos, {});
  write(K.ofertas, VACIO);
  write(K.acuerdos, VACIO);
  write(K.reputaciones, {});
}

// Carga inicial (y después de iniciar o cerrar sesión).
export async function cargarTodo() {
  if (getToken()) {
    try {
      await refrescarYo();
    } catch {
      limpiarPrivados(); // token vencido: se sigue como visitante
    }
  } else {
    limpiarPrivados();
  }
  await Promise.all([
    refrescarUsuarios(), refrescarAvisos(), refrescarCalificaciones(),
    refrescarFavoritos(), refrescarOfertas(), refrescarAcuerdos()
  ]);
}
