// Acciones sobre una oferta con los diálogos y notificaciones del grupo (sin alert ni confirm del navegador).
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useDialog } from '../../../context/DialogContext';
import * as ofertasService from '../../../services/ofertasService';
import { findById } from '../../../services/userService';
import { RUTAS } from '../../../utils/constants';
import { nombreCompleto, soles } from '../../../utils/format';

export function useAccionesOferta() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const navigate = useNavigate();

  const intentar = async fn => {
    try { return await fn(); } catch (err) { showToast(err.message, 'error'); return null; }
  };

  // El vendedor acepta la oferta del comprador, o el comprador acepta la contraoferta del vendedor.
  const aceptar = async oferta => {
    const soyVendedor = oferta.vendedorId === user.id;
    const monto = soyVendedor ? oferta.montoComprador : oferta.montoVendedor;
    const otra = findById(soyVendedor ? oferta.compradorId : oferta.vendedorId);
    const otrasActivas = soyVendedor
      ? ofertasService.activasDeAviso(oferta.avisoId).filter(o => o.id !== oferta.id).length
      : 0;
    const ok = await confirm({
      title: `Aceptar ${soyVendedor ? 'la oferta' : 'la contraoferta'} de ${soles(monto)}`,
      message: `Cerrarás el trato con ${nombreCompleto(otra)}. Se generará un acuerdo de entrega y el aviso quedará reservado.`,
      warning: otrasActivas ? `Las otras ${otrasActivas === 1 ? 'oferta activa' : `${otrasActivas} ofertas activas`} de este aviso se rechazarán automáticamente.` : null,
      confirmLabel: 'Aceptar y generar acuerdo'
    });
    if (!ok) return;
    const r = await intentar(() => ofertasService.aceptar(oferta.id, user.id));
    if (!r) return;
    showToast(`Oferta aceptada. Se generó el acuerdo ${r.acuerdo.id}.`);
    navigate(RUTAS.acuerdoGenerado(r.acuerdo.id));
  };

  const rechazar = async oferta => {
    const soyVendedor = oferta.vendedorId === user.id;
    const otra = findById(soyVendedor ? oferta.compradorId : oferta.vendedorId);
    const ok = await confirm({
      title: soyVendedor ? 'Rechazar la oferta' : 'Rechazar la contraoferta',
      message: `La negociación con ${nombreCompleto(otra)} terminará y se le avisará. ${soyVendedor ? 'El comprador' : 'Podrás'} enviar una oferta nueva más adelante.`,
      confirmLabel: 'Rechazar',
      tone: 'danger'
    });
    if (!ok) return;
    if (await intentar(() => ofertasService.rechazar(oferta.id, user.id))) {
      showToast(`Oferta rechazada. Se notificó a ${otra?.nombres.split(' ')[0] || 'la otra parte'}.`, 'info');
    }
  };

  const retirar = async oferta => {
    const ok = await confirm({
      title: 'Retirar oferta',
      message: `Vas a retirar tu oferta de ${soles(oferta.montoComprador)}. Luego podrás enviar otro monto.`,
      confirmLabel: 'Retirar oferta'
    });
    if (!ok) return;
    if (await intentar(() => ofertasService.retirar(oferta.id, user.id))) {
      showToast('Oferta retirada. Puedes enviar una nueva cuando quieras.', 'info');
    }
  };

  return { aceptar, rechazar, retirar };
}
