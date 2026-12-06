// 1.8 Cuenta creada · confirmación (el proyecto no envía correos reales: se simula el enlace).
import { useState } from 'react';
import { Modal } from '../../../components/shared';

export default function CuentaCreadaModal({ correo, onIrLogin, onConfirmar }) {
  const [reenviado, setReenviado] = useState(false);
  return (
    <Modal open title="Cuenta creada" onClose={onIrLogin} size="sm"
      footer={<button type="button" className="btn btn-primary btn-block" onClick={onIrLogin}>Ir a iniciar sesión</button>}>
      <div className="cuenta-check" aria-hidden="true">✓</div>
      <p className="modal-text cuenta-center">
        Enviamos un enlace de confirmación a <b>{correo}</b>. Tienes 24 horas para activarla.
      </p>
      <div className="cuenta-center cuenta-stack">
        <button type="button" className="btn-link" disabled={reenviado} onClick={() => setReenviado(true)}>
          {reenviado ? 'Correo reenviado ✓' : 'Reenviar el correo de confirmación'}
        </button>
        <button type="button" className="btn-link cuenta-demo-link" onClick={onConfirmar}>Demo: simular clic en el enlace de confirmación</button>
      </div>
    </Modal>
  );
}
