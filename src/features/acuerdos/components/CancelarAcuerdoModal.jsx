// 5.5 Cancelación del acuerdo: motivo obligatorio; sin motivo, el botón queda deshabilitado.
import { useState } from 'react';
import { Modal } from '../../../components/shared';
import { MOTIVOS_CANCELACION } from '../../../utils/constants';

export default function CancelarAcuerdoModal({ acuerdo, sinPenalidad, onVolver, onConfirmar }) {
  const [motivo, setMotivo] = useState('');
  const [comentario, setComentario] = useState('');

  return (
    <Modal open tone="danger" title={`Cancelar el acuerdo ${acuerdo.id}`} onClose={onVolver}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onVolver}>Volver</button>
          <button type="button" className="btn btn-danger" disabled={!motivo} onClick={() => onConfirmar(motivo, comentario)}>Cancelar el acuerdo</button>
        </>
      )}>
      {sinPenalidad
        ? <p className="modal-text">Pasaron 48 horas sin coordinar: puedes cancelarlo <b>sin penalidad</b>. El aviso volverá al estado publicado y podrá recibir ofertas nuevamente.</p>
        : <p className="modal-text">Cancelar un acuerdo afecta tu reputación y se registra en el historial de ambas partes. El aviso volverá al estado publicado y podrá recibir ofertas nuevamente.</p>}
      {!motivo && <div className="notice notice-warn">Selecciona un motivo para poder cancelar el acuerdo.</div>}
      <fieldset className="ac-motivos">
        <legend className="eyebrow-label">Motivo de la cancelación *</legend>
        {MOTIVOS_CANCELACION.map(m => (
          <label key={m} className={`ac-motivo${motivo === m ? ' activa' : ''}`}>
            <input type="radio" name="motivo" value={m} checked={motivo === m} onChange={() => setMotivo(m)} />
            {m}
          </label>
        ))}
      </fieldset>
      <div className="field">
        <label htmlFor="ac-comentario">Comentario para la contraparte (opcional)</label>
        <textarea id="ac-comentario" rows={3} maxLength={300} placeholder="Cuéntale brevemente qué pasó…" value={comentario} onChange={e => setComentario(e.target.value)} />
      </div>
    </Modal>
  );
}
