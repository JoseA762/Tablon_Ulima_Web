// Servicio de calificaciones y reputación (dueño: HU-6 · Reputación).
// Una calificación por acuerdo y por parte; solo para acuerdos entregados; editable 7 días después de la entrega.
// 2.ª entrega: las acciones llaman a /api/calificaciones (async) y el servidor repite todas las validaciones.
import http from '../api/http';
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';
import { DESTACADOS, REPUTACION } from '../utils/constants';
import { sumarDias } from '../utils/format';
import { obtener as obtenerAcuerdo, deUsuario as acuerdosDe, rolEn } from './acuerdosService';

const NINGUNO = [];

export const listar = () => read(K.calificaciones, NINGUNO) || NINGUNO;
export const obtener = id => listar().find(c => c.id === id) || null;
export const emitidas = userId => listar().filter(c => c.autorId === userId);
export const recibidas = userId => listar().filter(c => c.destinatarioId === userId);
export const deAcuerdo = (acuerdoId, autorId) => listar().find(c => c.acuerdoId === acuerdoId && c.autorId === autorId) || null;
export const editable = (c, ahora = new Date()) => new Date(c.editableHasta) >= ahora;

// Acuerdos entregados en los que el usuario todavía no calificó a la otra parte.
export const pendientes = userId =>
  acuerdosDe(userId).filter(a => a.estado === 'entregado' && !deAcuerdo(a.id, userId) && plazoAbierto(a));

const plazoAbierto = (a, ahora = new Date()) => sumarDias(a.entregadoEn, REPUTACION.diasEdicion) >= ahora;

const CONTACTO = /(\d[\s.-]?){7,}|[^\s@]+@[^\s@]+\.[a-z]{2,}/i;

export function validarCalificacion({ puntaje, comentario = '', destacados = [] }) {
  const e = {};
  if (!(puntaje >= 1 && puntaje <= 5)) e.puntaje = 'Selecciona un puntaje para publicar tu calificación.';
  if (comentario.length > REPUTACION.comentarioMax) e.comentario = `Máximo ${REPUTACION.comentarioMax} caracteres.`;
  else if (CONTACTO.test(comentario)) e.comentario = 'Evita datos personales como teléfonos o correos.';
  if (destacados.some(d => !DESTACADOS.includes(d))) e.destacados = 'Destacado no válido.';
  return e;
}

function guardar(fn) {
  update(K.calificaciones, NINGUNO, fn);
}

export async function calificar(acuerdoId, autorId, datos) {
  const a = obtenerAcuerdo(acuerdoId);
  if (!a) throw new Error('El acuerdo no existe.');
  const rol = rolEn(a, autorId);
  if (!rol) throw new Error('Solo las partes del acuerdo pueden calificar.');
  if (a.estado !== 'entregado') throw new Error('Podrás calificar cuando el comprador cierre el acuerdo con el código de entrega.');
  if (deAcuerdo(acuerdoId, autorId)) throw new Error('Ya calificaste este acuerdo. Puedes editar tu calificación.');
  if (!plazoAbierto(a)) throw new Error('El plazo para calificar este acuerdo venció.');
  const errores = validarCalificacion(datos);
  if (Object.keys(errores).length) throw Object.assign(new Error('Revisa tu calificación.'), { errores });
  const c = await http.post('/calificaciones', {
    acuerdoId,
    puntaje: Number(datos.puntaje),
    destacados: datos.destacados || [],
    comentario: (datos.comentario || '').trim()
  });
  guardar(l => [c, ...l]);
  return c;
}

function exigirEditable(id, autorId) {
  const c = obtener(id);
  if (!c) throw new Error('La calificación no existe.');
  if (c.autorId !== autorId) throw new Error('Solo quien la escribió puede modificarla.');
  if (!editable(c)) throw new Error('Plazo vencido. Ya no puedes editar esta calificación.');
  return c;
}

export async function editar(id, autorId, datos) {
  const c = exigirEditable(id, autorId);
  const nuevos = { puntaje: datos.puntaje ?? c.puntaje, destacados: datos.destacados ?? c.destacados, comentario: datos.comentario ?? c.comentario };
  const errores = validarCalificacion(nuevos);
  if (Object.keys(errores).length) throw Object.assign(new Error('Revisa tu calificación.'), { errores });
  const editada = await http.put(`/calificaciones/${id}`, { ...nuevos, comentario: nuevos.comentario.trim() });
  guardar(l => l.map(x => (x.id === id ? editada : x)));
  return editada;
}

export async function eliminar(id, autorId) {
  exigirEditable(id, autorId);
  await http.delete(`/calificaciones/${id}`);
  guardar(l => l.filter(x => x.id !== id));
}
