// Servicio de ofertas (dueño: HU-4 · Ofertas).
// Reglas: una sola oferta activa por aviso y comprador; el monto va entre el mínimo y el precio pedido;
// el comprador puede retirarla mientras el vendedor no responda; vence a los 7 días sin respuesta.
// El servidor marca las ofertas vencidas (y su historial); aquí solo se muestra lo que devuelve el API.
// 2.ª entrega: las acciones llaman a /api/ofertas (async) y el servidor vuelve a validar todas las reglas.
// Al aceptar, el servidor genera el acuerdo (HU-5), reserva el aviso (HU-2) y rechaza las demás en una transacción.
import http from '../api/http';
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';
import { refrescar } from './datos';
import { OFERTAS_ACTIVAS } from '../utils/constants';
import { soles } from '../utils/format';
import { obtener as obtenerAviso, minimoDe } from './avisosService';

const NINGUNO = [];

export const esActiva = o => OFERTAS_ACTIVAS.includes(o.estado);

export const listar = () => read(K.ofertas, NINGUNO) || NINGUNO;
export const obtener = id => listar().find(o => o.id === id) || null;
export const recibidas = userId => listar().filter(o => o.vendedorId === userId);
export const enviadas = userId => listar().filter(o => o.compradorId === userId);
export const deAviso = avisoId => listar().filter(o => o.avisoId === avisoId);
export const activasDeAviso = avisoId => deAviso(avisoId).filter(esActiva);
export const activaDe = (avisoId, compradorId) =>
  listar().find(o => o.avisoId === avisoId && o.compradorId === compradorId && esActiva(o)) || null;

// Monto que propone ahora cada parte
export const montoActual = o => (o.turno === 'comprador' && o.montoVendedor ? o.montoVendedor : o.montoComprador);

// Reemplaza (o agrega) la oferta que devolvió el API en la caché.
function poner(oferta) {
  update(K.ofertas, NINGUNO, l => (l.some(o => o.id === oferta.id) ? l.map(o => (o.id === oferta.id ? oferta : o)) : [oferta, ...l]));
  return obtener(oferta.id);
}

export function rolEn(o, userId) {
  if (o.compradorId === userId) return 'comprador';
  if (o.vendedorId === userId) return 'vendedor';
  return null;
}

function exigir(id, userId) {
  const o = obtener(id);
  if (!o) throw new Error('La oferta ya no existe.');
  const rol = rolEn(o, userId);
  if (!rol) throw new Error('No participas en esta negociación.');
  if (!esActiva(o)) throw new Error(`La oferta ya está ${o.estado}.`);
  return { o, rol };
}

// Valida el monto contra el aviso. Devuelve '' si es válido o el mensaje de error.
export function validarMonto(aviso, monto) {
  const m = Number(monto);
  const minimo = minimoDe(aviso);
  if (!(m > 0)) return 'Ingresa un monto mayor que S/ 0.00.';
  if (m < minimo) return `El vendedor no acepta ofertas por debajo de ${soles(minimo)}.`;
  if (m > Number(aviso.precio)) return `La oferta no puede superar el precio pedido de ${soles(aviso.precio)}.`;
  return '';
}

export async function crear({ avisoId, compradorId, monto, mensaje = '' }) {
  const aviso = obtenerAviso(avisoId);
  if (!aviso || aviso.estado !== 'publicado') throw new Error('El aviso ya no recibe ofertas.');
  if (aviso.vendedorId === compradorId) throw new Error('No puedes ofertar por tu propio aviso.');
  const previa = activaDe(avisoId, compradorId);
  if (previa) throw new Error(`Ya tienes una oferta activa de ${soles(montoActual(previa))} en este aviso.`);
  const error = validarMonto(aviso, monto);
  if (error) throw new Error(error);
  return poner(await http.post('/ofertas', { avisoId, monto: Number(monto), mensaje: mensaje.trim() }));
}

// Solo el comprador y solo mientras el vendedor no haya respondido.
export async function retirar(id, userId) {
  const { o, rol } = exigir(id, userId);
  if (rol !== 'comprador') throw new Error('Solo el comprador puede retirar su oferta.');
  if (o.historial.some(h => h.autorId === o.vendedorId)) throw new Error('El vendedor ya respondió: no puedes retirar la oferta.');
  return poner(await http.patch(`/ofertas/${id}/retiro`));
}

// Cualquiera de las partes propone un monto nuevo; el turno pasa a la otra parte.
export async function contraofertar(id, userId, monto, mensaje = '') {
  const { o, rol } = exigir(id, userId);
  const aviso = obtenerAviso(o.avisoId);
  if (!aviso || aviso.estado !== 'publicado') throw new Error('El aviso ya no recibe ofertas.');
  const m = Number(monto);
  const error = validarMonto(aviso, m);
  if (error) throw new Error(error);
  if (rol === 'vendedor' && m <= o.montoComprador) throw new Error(`La contraoferta debe ser mayor que la oferta recibida (${soles(o.montoComprador)}).`);
  if (rol === 'comprador' && o.montoVendedor && m >= o.montoVendedor) throw new Error(`Tu propuesta debe ser menor que la contraoferta del vendedor (${soles(o.montoVendedor)}).`);
  return poner(await http.post(`/ofertas/${id}/contraofertas`, { monto: m, mensaje: mensaje.trim() }));
}

export async function rechazar(id, userId, mensaje = '') {
  exigir(id, userId);
  return poner(await http.patch(`/ofertas/${id}/rechazo`, { mensaje: mensaje.trim() }));
}

// Acepta la última propuesta de la otra parte: el servidor genera el acuerdo, reserva el aviso
// y rechaza automáticamente las demás ofertas activas del aviso. Devuelve { oferta, acuerdo, rechazadas }.
export async function aceptar(id, userId) {
  const { o, rol } = exigir(id, userId);
  const aviso = obtenerAviso(o.avisoId);
  if (!aviso || aviso.estado !== 'publicado') throw new Error('El aviso ya no está disponible.');
  const montoFinal = rol === 'vendedor' ? o.montoComprador : o.montoVendedor;
  if (!montoFinal) throw new Error('Todavía no hay una propuesta del vendedor para aceptar.');
  const r = await http.post(`/ofertas/${id}/aceptacion`);
  await refrescar('ofertas', 'avisos', 'acuerdos', 'usuarios');
  return { oferta: obtener(id) || r.oferta, acuerdo: r.acuerdo, rechazadas: r.rechazadas };
}
