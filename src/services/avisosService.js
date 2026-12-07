// Servicio de avisos (dueño: HU-2 · Publicaciones).
// Lo leen Catálogo (HU-3), Ofertas (HU-4) y Acuerdos (HU-5); solo HU-2 crea, edita y elimina.
// 2.ª entrega: las escrituras llaman a /api/avisos (async). Las reglas se validan aquí para mostrar el error
// junto al campo y se vuelven a validar en el servidor (backend/src/modules/publicaciones).
import http from '../api/http';
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';
import { refrescar } from './datos';
import { AVISO, CATEGORIAS, CONDICIONES } from '../utils/constants';

const NINGUNO = [];

export const listar = () => read(K.avisos, NINGUNO) || NINGUNO;
export const obtener = id => listar().find(a => a.id === id) || null;
export const delVendedor = userId => listar().filter(a => a.vendedorId === userId);
export const publicados = () => listar().filter(a => a.estado === 'publicado');

// Monto mínimo efectivo: si no acepta ofertas menores, el mínimo es el precio pedido.
export const minimoDe = aviso => (aviso.aceptaOfertas && aviso.minimo ? Number(aviso.minimo) : Number(aviso.precio));

// Transiciones permitidas al dueño. «reservado» y la venta por acuerdo las maneja HU-5.
export const TRANSICIONES = {
  borrador: ['publicado'],
  publicado: ['pausado', 'vendido'],
  pausado: ['publicado', 'vendido'],
  reservado: [],
  vendido: []
};

// Reglas para publicar. Devuelve { campo: 'mensaje' } (vacío si es válido).
export function validarAviso(d) {
  const e = {};
  const titulo = (d.titulo || '').trim();
  const descripcion = (d.descripcion || '').trim();
  const precio = Number(d.precio);
  const minimo = Number(d.minimo);
  if (titulo.length < AVISO.tituloMin) e.titulo = `El título debe tener al menos ${AVISO.tituloMin} caracteres e incluir autor o modelo.`;
  else if (titulo.length > AVISO.tituloMax) e.titulo = `El título no puede superar ${AVISO.tituloMax} caracteres.`;
  if (descripcion.length < AVISO.descripcionMin) e.descripcion = `Describe el producto con al menos ${AVISO.descripcionMin} caracteres.`;
  else if (descripcion.length > AVISO.descripcionMax) e.descripcion = `La descripción no puede superar ${AVISO.descripcionMax} caracteres.`;
  if (!CATEGORIAS.includes(d.categoria)) e.categoria = 'Este campo es obligatorio.';
  if (!CONDICIONES.includes(d.condicion)) e.condicion = 'Elige el estado del producto.';
  if (d.precio === '' || d.precio === null || d.precio === undefined || !(precio > 0)) e.precio = 'Ingresa un precio mayor que S/ 0.00.';
  else if (precio > AVISO.precioMax) e.precio = `El precio no puede superar S/ ${AVISO.precioMax.toLocaleString('en-US')}.00.`;
  if (d.aceptaOfertas) {
    if (d.minimo === '' || d.minimo === null || d.minimo === undefined || !(minimo > 0)) e.minimo = 'Ingresa el monto mínimo que aceptarás.';
    else if (precio > 0 && minimo > precio) e.minimo = 'El mínimo no puede ser mayor que el precio pedido.';
  }
  if (!d.fotos || d.fotos.length === 0) e.fotos = 'Necesitas al menos una fotografía para publicar.';
  else if (d.fotos.length > AVISO.fotosMax) e.fotos = `Puedes subir como máximo ${AVISO.fotosMax} fotografías.`;
  return e;
}

function limpiar(d) {
  const aceptaOfertas = Boolean(d.aceptaOfertas);
  return {
    titulo: (d.titulo || '').trim(),
    descripcion: (d.descripcion || '').trim(),
    categoria: d.categoria || '',
    curso: d.curso || null,
    condicion: d.condicion || '',
    precio: d.precio === '' || d.precio === null || d.precio === undefined ? null : Number(d.precio),
    aceptaOfertas,
    minimo: aceptaOfertas && d.minimo !== '' && d.minimo !== null && d.minimo !== undefined ? Number(d.minimo) : null,
    fotos: (d.fotos || []).slice(0, AVISO.fotosMax)
  };
}

function guardar(fn) {
  update(K.avisos, NINGUNO, fn);
}

// Reemplaza (o agrega) el aviso que devolvió el API en la caché.
function poner(aviso) {
  guardar(lista => (lista.some(a => a.id === aviso.id) ? lista.map(a => (a.id === aviso.id ? aviso : a)) : [aviso, ...lista]));
  return aviso;
}

function exigirDueno(id, userId) {
  const aviso = obtener(id);
  if (!aviso) throw new Error('El aviso ya no existe.');
  if (aviso.vendedorId !== userId) throw new Error('Solo el vendedor puede modificar este aviso.');
  return aviso;
}

// estado: 'borrador' (se guarda aunque tenga errores) o 'publicado' (debe ser válido).
export async function crear(vendedorId, datos, estado = 'borrador') {
  const d = limpiar(datos);
  if (estado === 'publicado') {
    const errores = validarAviso(d);
    if (Object.keys(errores).length) throw Object.assign(new Error('Revisa los campos marcados.'), { errores });
  }
  return poner(await http.post('/avisos', { ...d, estado: estado === 'publicado' ? 'publicado' : 'borrador' }));
}

// Edita los datos. Si el aviso está publicado (o se publica ahora), debe seguir siendo válido.
export async function actualizar(id, userId, datos, publicar = false) {
  const actual = exigirDueno(id, userId);
  if (['vendido', 'reservado'].includes(actual.estado)) throw new Error('Un aviso reservado o vendido ya no se puede editar.');
  const d = limpiar({ ...actual, ...datos });
  const quedaPublicado = publicar || actual.estado === 'publicado';
  if (quedaPublicado) {
    const errores = validarAviso(d);
    if (Object.keys(errores).length) throw Object.assign(new Error('Revisa los campos marcados.'), { errores });
  }
  return poner(await http.put(`/avisos/${id}`, { ...d, publicar }));
}

export async function guardarFotos(id, userId, fotos) {
  const actual = exigirDueno(id, userId);
  if (actual.estado === 'publicado' && fotos.length === 0) throw new Error('Un aviso publicado necesita al menos una fotografía.');
  if (fotos.length > AVISO.fotosMax) throw new Error(`Puedes subir como máximo ${AVISO.fotosMax} fotografías.`);
  return poner(await http.put(`/avisos/${id}/fotos`, { fotos }));
}

// Cambio de estado por el dueño. Devuelve { aviso, ofertasAfectadas }.
export async function cambiarEstado(id, userId, nuevo) {
  const actual = exigirDueno(id, userId);
  if (!TRANSICIONES[actual.estado]?.includes(nuevo)) {
    throw new Error(`No se puede pasar de «${actual.estado}» a «${nuevo}».`);
  }
  if (nuevo === 'publicado') {
    const errores = validarAviso(actual);
    if (Object.keys(errores).length) throw Object.assign(new Error('Completa los datos del aviso antes de publicarlo.'), { errores });
  }
  const r = await http.patch(`/avisos/${id}/estado`, { estado: nuevo });
  poner(r.aviso);
  if (r.ofertasAfectadas) await refrescar('ofertas');
  return r;
}

// Elimina el aviso y rechaza sus ofertas activas. Devuelve el número de ofertas rechazadas.
export async function eliminar(id, userId) {
  const actual = exigirDueno(id, userId);
  if (actual.estado === 'reservado') throw new Error('El aviso tiene un acuerdo en curso. Cancela el acuerdo antes de eliminarlo.');
  const { ofertasRechazadas } = await http.delete(`/avisos/${id}`);
  guardar(lista => lista.filter(a => a.id !== id));
  await refrescar('ofertas', 'favoritos');
  return ofertasRechazadas;
}

// Copia un aviso existente como nuevo borrador.
export async function duplicar(id, userId) {
  exigirDueno(id, userId);
  return poner(await http.post(`/avisos/${id}/duplicados`));
}

// Los cambios de estado del sistema (reservado, vendido, de vuelta a publicado) los hace el servidor
// al aceptar una oferta (HU-4) o al confirmar o cancelar un acuerdo (HU-5).
