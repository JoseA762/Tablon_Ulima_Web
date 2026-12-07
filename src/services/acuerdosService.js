// Servicio de acuerdos de entrega (dueño: HU-5 · Acuerdos de entrega).
// Ciclo: por_coordinar → propuesta ⇄ (alternativa) → acordado (código de entrega, visible solo al vendedor) → entregado (el comprador ingresa el código)
//        cualquier estado en curso → cancelado (con motivo; el aviso vuelve a publicado).
// 2.ª entrega: las acciones llaman a /api/acuerdos (async); el servidor valida y cambia el aviso (HU-2) en la misma transacción.
import http from '../api/http';
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';
import { refrescar } from './datos';
import { ACUERDOS_EN_CURSO, FRANJAS, MOTIVOS_CANCELACION, PUNTOS_ENCUENTRO } from '../utils/constants';
import { isoDia } from '../utils/format';

const NINGUNO = [];

export const listar = () => read(K.acuerdos, NINGUNO) || NINGUNO;
export const obtener = id => listar().find(a => a.id === id) || null;
export const deUsuario = userId => listar().filter(a => a.vendedorId === userId || a.compradorId === userId);
export const enCurso = a => ACUERDOS_EN_CURSO.includes(a.estado);

export function rolEn(a, userId) {
  if (a.vendedorId === userId) return 'vendedor';
  if (a.compradorId === userId) return 'comprador';
  return null;
}

export const contraparteId = (a, userId) => (a.vendedorId === userId ? a.compradorId : a.vendedorId);

// Pasaron 48 h sin coordinar: cualquiera puede cancelar sin penalidad.
export const pendiente = (a, ahora = new Date()) =>
  ['por_coordinar', 'propuesta'].includes(a.estado) && new Date(a.coordinarAntesDe) < ahora;

// Estado tal como lo ve cada parte (5.2 / 5.3)
export function estadoPara(a, userId) {
  if (a.estado === 'propuesta') return a.propuesta?.autorId === userId ? 'esperando' : 'recibida';
  return a.estado;
}

function guardar(fn) {
  update(K.acuerdos, NINGUNO, fn);
}

// Reemplaza el acuerdo que devolvió el API en la caché.
function poner(acuerdo) {
  guardar(l => (l.some(a => a.id === acuerdo.id) ? l.map(a => (a.id === acuerdo.id ? acuerdo : a)) : [acuerdo, ...l]));
  return obtener(acuerdo.id);
}

function exigir(id, userId) {
  const a = obtener(id);
  if (!a) throw new Error('El acuerdo ya no existe.');
  const rol = rolEn(a, userId);
  if (!rol) throw new Error('No participas en este acuerdo.');
  return { a, rol };
}

export function validarPropuesta({ lugar, fecha, franja }) {
  const e = {};
  if (!PUNTOS_ENCUENTRO.includes(lugar)) e.lugar = 'Elige un punto de encuentro del campus.';
  if (!fecha) e.fecha = 'Elige una fecha.';
  else if (fecha < isoDia()) e.fecha = 'La fecha no puede ser anterior a hoy.';
  if (!FRANJAS.includes(franja)) e.franja = 'Elige una franja horaria.';
  return e;
}

// Propone punto y horario (o una alternativa a la propuesta de la otra parte, o modifica uno ya acordado).
export async function proponer(id, userId, { lugar, fecha, franja, mensaje = '' }) {
  const { a } = exigir(id, userId);
  if (!enCurso(a)) throw new Error('El acuerdo ya está cerrado.');
  const errores = validarPropuesta({ lugar, fecha, franja });
  if (Object.keys(errores).length) throw Object.assign(new Error('Revisa la propuesta.'), { errores });
  return poner(await http.put(`/acuerdos/${id}/propuesta`, { lugar, fecha, franja, mensaje: mensaje.trim() }));
}

// La contraparte acepta la propuesta: se fija el encuentro y el servidor genera el código de entrega.
export async function aceptarPropuesta(id, userId) {
  const { a } = exigir(id, userId);
  if (a.estado !== 'propuesta' || !a.propuesta) throw new Error('No hay una propuesta pendiente.');
  if (a.propuesta.autorId === userId) throw new Error('Espera a que la otra parte responda tu propuesta.');
  return poner(await http.patch(`/acuerdos/${id}/propuesta/aceptacion`));
}

// El COMPRADOR cierra el acuerdo ingresando el código que ve solo el vendedor (la única confirmación).
// El servidor compara el código; si coincide: entregado, aviso vendido y se abre la calificación.
export async function confirmarEntrega(id, userId, codigo) {
  const { a, rol } = exigir(id, userId);
  if (rol !== 'comprador') throw new Error('Solo el comprador cierra el acuerdo, ingresando el código que le muestre el vendedor.');
  if (a.estado !== 'acordado') throw new Error('Solo se cierra un acuerdo con punto y horario acordados.');
  const actualizado = poner(await http.post(`/acuerdos/${id}/confirmaciones`, { codigo }));
  await refrescar('avisos', 'usuarios');
  return actualizado;
}

// Cancela con motivo obligatorio. El aviso vuelve a publicado y puede recibir ofertas otra vez.
export async function cancelar(id, userId, motivo, comentario = '') {
  const { a } = exigir(id, userId);
  if (!enCurso(a)) throw new Error('El acuerdo ya está cerrado.');
  if (!MOTIVOS_CANCELACION.includes(motivo)) throw new Error('Selecciona un motivo para poder cancelar el acuerdo.');
  const actualizado = poner(await http.patch(`/acuerdos/${id}/cancelacion`, { motivo, comentario: comentario.trim() }));
  await refrescar('avisos', 'usuarios');
  return actualizado;
}
