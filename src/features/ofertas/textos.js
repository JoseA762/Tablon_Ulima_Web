// HU-4 · Textos derivados del estado de una oferta (bandejas e hilo).
import { fecha, soles } from '../../utils/format';

export const ultimoMovimiento = o => o.historial[o.historial.length - 1];
export const vendedorRespondio = o => o.historial.some(h => h.autorId === o.vendedorId);

// Línea de detalle en la bandeja de recibidas (vista del vendedor).
export function detalleRecibida(o, minimo) {
  const ult = ultimoMovimiento(o);
  const cita = m => (m ? ` · «${m}»` : '');
  switch (o.estado) {
    case 'enviada':
      return `${fecha(o.creadaEn)}${cita(o.historial[0].mensaje)}`;
    case 'contraofertada':
      return o.turno === 'comprador'
        ? `${fecha(ult.fecha)} · tu contraoferta de ${soles(o.montoVendedor)} está pendiente`
        : `${fecha(ult.fecha)} · nueva propuesta del comprador${cita(ult.mensaje)}`;
    case 'aceptada':
      return `${fecha(o.creadaEn)} · aceptada el ${fecha(ult.fecha)}`;
    case 'vencida':
      return `${fecha(o.creadaEn)} · venció por falta de respuesta a los 7 días`;
    case 'rechazada':
      return `${fecha(o.creadaEn)}${cita(o.historial[0].mensaje)}${o.montoComprador < minimo ? ' · por debajo del mínimo' : ''}${ult.autorId === null ? ` · ${ult.mensaje}` : ''}`;
    default:
      return fecha(o.creadaEn);
  }
}

// Fecha que acompaña al vendedor en la bandeja de enviadas (vista del comprador).
export function cuandoEnviada(o) {
  const ult = ultimoMovimiento(o);
  switch (o.estado) {
    case 'contraofertada': return o.turno === 'comprador' ? `contraoferta del ${fecha(ult.fecha)}` : `propuesta enviada el ${fecha(ult.fecha)}`;
    case 'aceptada': return `aceptada el ${fecha(ult.fecha)}`;
    case 'rechazada': return `rechazada el ${fecha(ult.fecha)}`;
    case 'vencida': return `venció el ${fecha(o.venceEn || ult.fecha)}`;
    default: return `ofertada el ${fecha(o.creadaEn)}`;
  }
}

// Texto del badge según quién mira (hilo 4.4).
export function estadoHilo(o, soyVendedor) {
  if (o.estado === 'enviada') return soyVendedor ? 'Enviada — te toca responder' : 'Enviada — esperando al vendedor';
  if (o.estado === 'contraofertada') {
    const esperaComprador = o.turno === 'comprador';
    if (soyVendedor) return esperaComprador ? 'Contraofertada — esperando al comprador' : 'Contraofertada — te toca responder';
    return esperaComprador ? 'Contraofertada — te toca responder' : 'Contraofertada — esperando al vendedor';
  }
  return { aceptada: 'Aceptada — acuerdo generado', rechazada: 'Rechazada', vencida: 'Vencida', retirada: 'Retirada por el comprador' }[o.estado];
}
