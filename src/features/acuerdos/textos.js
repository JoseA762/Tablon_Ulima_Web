// HU-5 · Textos y etiquetas derivados del estado del acuerdo según quién lo mira.
import { fecha } from '../../utils/format';

// Estado visto por el usuario (acuerdosService.estadoPara) → { label, tone }
export const ETIQUETAS = {
  por_coordinar: { label: 'Por coordinar', tone: 'warn' },
  esperando: { label: 'Esperando respuesta', tone: 'info' },
  recibida: { label: 'Propuesta recibida', tone: 'warn' },
  acordado: { label: 'Acordado', tone: 'ok' },
  entregado: { label: 'Entregado', tone: 'ok' },
  cancelado: { label: 'Cancelado', tone: 'err' }
};

export const TITULOS = {
  por_coordinar: 'Sin punto definido — propongan punto y horario',
  esperando: 'Tu propuesta enviada — esperando respuesta',
  recibida: 'Propuesta recibida — te toca responder',
  acordado: 'Acordado — pendiente de entrega',
  entregado: 'Entregado — acuerdo cerrado',
  cancelado: 'Cancelado'
};

// «vendes a» / «compraste a» …
export function relacion(a, rol) {
  const cerrado = ['entregado', 'cancelado'].includes(a.estado);
  if (rol === 'vendedor') return a.estado === 'cancelado' ? 'vendías a' : cerrado ? 'vendiste a' : 'vendes a';
  return a.estado === 'cancelado' ? 'comprabas a' : cerrado ? 'compraste a' : 'compras a';
}

export const lineaEncuentro = p => (p ? `${p.lugar} · ${fecha(p.fecha)} · ${p.franja}` : '');

export function resumen(a) {
  if (a.estado === 'por_coordinar') return 'Sin punto de encuentro definido';
  if (a.estado === 'propuesta') return `Propuesta: ${lineaEncuentro(a.propuesta)}`;
  if (a.estado === 'acordado') return lineaEncuentro(a.encuentro);
  if (a.estado === 'entregado') return `Entregado${a.encuentro ? ` en ${a.encuentro.lugar}` : ''} · ${fecha(a.entregadoEn)}`;
  return `Cancelado: ${a.cancelacion?.motivo.toLowerCase() || 'sin motivo'}`;
}

export const articulo = rol => (rol === 'vendedor' ? 'el vendedor' : 'el comprador');
