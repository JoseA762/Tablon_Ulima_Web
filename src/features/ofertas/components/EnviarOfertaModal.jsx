// 4.5 Enviar una oferta · estado normal y monto inválido.
// Se expone como slot 'oferta.enviar': el detalle del aviso (HU-3) lo abre sin importar este archivo.
import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Modal } from '../../../components/shared';
import { minimoDe } from '../../../services/avisosService';
import { crear, validarMonto } from '../../../services/ofertasService';
import { soles } from '../../../utils/format';

const MENSAJE_MAX = 200;

export default function EnviarOfertaModal({ aviso, onClose, onSent }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [monto, setMonto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [tocado, setTocado] = useState(false);
  const minimo = minimoDe(aviso);
  const error = monto === '' ? 'Ingresa el monto de tu oferta.' : validarMonto(aviso, monto);
  const mostrarError = tocado && monto !== '' && error;

  const enviar = async e => {
    e.preventDefault();
    setTocado(true);
    if (error) return;
    try {
      const oferta = await crear({ avisoId: aviso.id, compradorId: user.id, monto: Number(monto), mensaje });
      showToast(`Éxito. Tu oferta de ${soles(monto)} se envió. Te avisaremos cuando el vendedor responda.`);
      onSent?.(oferta);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <Modal open title="Enviar una oferta" onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" form="form-oferta" className="btn btn-primary" disabled={Boolean(error)}>Enviar oferta</button>
        </>
      )}>
      <form id="form-oferta" onSubmit={enviar} noValidate>
        <div className="of-modal-aviso">
          <b>{aviso.titulo}</b>
          <span className="hint">{[aviso.condicion, aviso.curso || aviso.categoria].filter(Boolean).join(' · ')}</span>
        </div>
        <dl className="of-modal-filas">
          <div><dt>Precio pedido</dt><dd>{soles(aviso.precio)}</dd></div>
          <div><dt>Monto mínimo aceptado</dt><dd>{soles(minimo)}</dd></div>
        </dl>
        <div className="field">
          <label htmlFor="of-monto">Monto de tu oferta</label>
          <div className={`input-prefix of-monto${mostrarError ? ' is-invalid' : ''}`}>
            <span>S/</span>
            <input id="of-monto" type="number" inputMode="decimal" min={minimo} max={aviso.precio} step="0.5" placeholder={String(minimo)}
              value={monto} onChange={e => { setMonto(e.target.value); setTocado(true); }} aria-invalid={Boolean(mostrarError)} aria-describedby="of-monto-ayuda" />
          </div>
          {mostrarError
            ? <span className="error-msg" id="of-monto-ayuda">{error}</span>
            : <span className="hint" id="of-monto-ayuda">Entre {soles(minimo)} y {soles(aviso.precio)}.</span>}
        </div>
        <div className="field">
          <label htmlFor="of-mensaje">Mensaje (opcional)</label>
          <textarea id="of-mensaje" rows={3} maxLength={MENSAJE_MAX} placeholder="Ej. ¿Podrías entregarlo en la Biblioteca esta semana?"
            value={mensaje} onChange={e => setMensaje(e.target.value)} />
        </div>
        {mostrarError
          ? <div className="notice notice-err">Corrige el monto. Sube tu oferta a {soles(minimo)} o más para poder enviarla.</div>
          : <div className="notice notice-neutral">Solo puedes tener una oferta activa por aviso. Podrás retirarla mientras el vendedor no responda.</div>}
      </form>
    </Modal>
  );
}
