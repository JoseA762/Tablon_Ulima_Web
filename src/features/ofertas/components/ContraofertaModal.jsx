// 4.5 Contraoferta con comparación visual (oferta recibida · tu propuesta · precio pedido).
// La usa el vendedor (contraoferta) y también el comprador para proponer otro monto.
import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Modal } from '../../../components/shared';
import { minimoDe } from '../../../services/avisosService';
import { contraofertar, validarMonto } from '../../../services/ofertasService';
import { findById } from '../../../services/userService';
import { nombreCorto, puntaje, soles } from '../../../utils/format';

export default function ContraofertaModal({ oferta, aviso, rep, onClose }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const soyVendedor = oferta.vendedorId === user.id;
  const otra = findById(soyVendedor ? oferta.compradorId : oferta.vendedorId);
  const recibida = soyVendedor ? oferta.montoComprador : oferta.montoVendedor;
  const minimo = minimoDe(aviso);
  const inicial = soyVendedor
    ? Math.min(aviso.precio, Math.ceil((oferta.montoComprador + aviso.precio) / 2))
    : Math.max(minimo, Math.floor((oferta.montoComprador + oferta.montoVendedor) / 2));
  const [monto, setMonto] = useState(String(inicial));
  const [mensaje, setMensaje] = useState('');
  const m = Number(monto);

  let error = validarMonto(aviso, monto);
  if (!error && soyVendedor && m <= oferta.montoComprador) error = `Tu contraoferta debe ser mayor que ${soles(oferta.montoComprador)}.`;
  if (!error && !soyVendedor && m >= oferta.montoVendedor) error = `Tu propuesta debe ser menor que ${soles(oferta.montoVendedor)}.`;

  const enviar = async e => {
    e.preventDefault();
    if (error) return;
    try {
      await contraofertar(oferta.id, user.id, m, mensaje);
      showToast(`${soyVendedor ? 'Contraoferta enviada' : 'Propuesta enviada'}. Te avisaremos cuando ${otra.nombres.split(' ')[0]} responda.`);
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const diferencia = soyVendedor
    ? `${soles(m - recibida)} sobre la oferta recibida y ${soles(aviso.precio - m)} bajo tu precio pedido.`
    : `${soles(recibida - m)} bajo la contraoferta del vendedor y ${soles(m - minimo)} sobre su mínimo.`;

  return (
    <Modal open title={soyVendedor ? 'Enviar contraoferta' : 'Proponer otro monto'} onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" form="form-contraoferta" className="btn btn-primary" disabled={Boolean(error)}>
            {soyVendedor ? 'Enviar contraoferta' : 'Enviar propuesta'}
          </button>
        </>
      )}>
      <form id="form-contraoferta" onSubmit={enviar} noValidate>
        <div className="of-modal-aviso">
          <b>{aviso.titulo}</b>
          <span className="hint">{soyVendedor ? 'Oferta' : 'Contraoferta'} de {nombreCorto(otra)} · {puntaje(rep?.promedio)} ★</span>
        </div>
        <div className="of-comparacion">
          <div><span>{soyVendedor ? 'Oferta recibida' : 'Contraoferta del vendedor'}</span><b>{soles(recibida)}</b></div>
          <div className="is-propia"><span>{soyVendedor ? 'Tu contraoferta' : 'Tu propuesta'}</span><b>{error ? '—' : soles(m)}</b></div>
          <div><span>Precio pedido</span><b>{soles(aviso.precio)}</b></div>
        </div>
        <div className="field">
          <label htmlFor="of-rango">Monto que propones</label>
          <input id="of-rango" type="range" className="of-rango" min={minimo} max={aviso.precio} step="1" value={Number.isNaN(m) ? minimo : m}
            onChange={e => setMonto(e.target.value)} aria-valuetext={soles(m)} />
          <div className="of-rango-marcas"><span>mín. {soles(minimo)}</span><span>pedido {soles(aviso.precio)}</span></div>
          <div className={`input-prefix of-monto${error ? ' is-invalid' : ''}`}>
            <span>S/</span>
            <input type="number" aria-label="Monto exacto" inputMode="decimal" step="0.5" value={monto} onChange={e => setMonto(e.target.value)} />
          </div>
          {error ? <span className="error-msg">{error}</span> : <span className="hint">{diferencia}</span>}
        </div>
        <div className="field">
          <label htmlFor="of-cmensaje">Mensaje (opcional)</label>
          <textarea id="of-cmensaje" rows={3} maxLength={200} placeholder="Escribe un mensaje corto…" value={mensaje} onChange={e => setMensaje(e.target.value)} />
        </div>
      </form>
    </Modal>
  );
}
