// Servicio de favoritos (dueño: HU-3 · Catálogo y búsqueda). Persisten por usuario en /api/favoritos.
// Estructura en caché: { [userId]: [{ avisoId, guardadoEn, avisadoVendido }] }
import http from '../api/http';
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';

const VACIO = {};
const NINGUNO = [];

export const todos = () => read(K.favoritos, VACIO) || VACIO;
export const deUsuario = userId => (userId && todos()[userId]) || NINGUNO;
export const esFavorito = (userId, avisoId) => deUsuario(userId).some(f => f.avisoId === avisoId);

function guardar(userId, fn) {
  update(K.favoritos, VACIO, mapa => ({ ...mapa, [userId]: fn(mapa[userId] || []) }));
}

// Devuelve true si quedó guardado, false si se quitó.
export async function alternar(userId, avisoId) {
  if (!userId) throw new Error('Inicia sesión para guardar favoritos.');
  const estaba = esFavorito(userId, avisoId);
  if (estaba) {
    await http.delete(`/favoritos/${encodeURIComponent(avisoId)}`);
    guardar(userId, lista => lista.filter(f => f.avisoId !== avisoId));
  } else {
    const nuevo = await http.post('/favoritos', { avisoId });
    guardar(userId, lista => [nuevo, ...lista.filter(f => f.avisoId !== avisoId)]);
  }
  return !estaba;
}

export async function quitar(userId, avisoId) {
  await http.delete(`/favoritos/${encodeURIComponent(avisoId)}`);
  guardar(userId, lista => lista.filter(f => f.avisoId !== avisoId));
}

// Marca que ya se avisó al usuario que el favorito se vendió (para no repetir la notificación).
export async function marcarAvisados(userId, avisoIds) {
  if (!avisoIds.length) return;
  // Se marca primero en la caché para no repetir la notificación mientras responde el API.
  guardar(userId, lista => lista.map(f => (avisoIds.includes(f.avisoId) ? { ...f, avisadoVendido: true } : f)));
  const lista = await http.patch('/favoritos/avisados', { avisoIds });
  guardar(userId, () => lista);
}
