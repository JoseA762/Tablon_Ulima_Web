// 1.5 Mi cuenta · tarjeta lateral: foto, reputación, actividad del ciclo y cierre de sesión.
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useAvisos, useReputacion } from '../../../hooks/useData';
import { RUTAS } from '../../../utils/constants';
import { puntaje } from '../../../utils/format';
import AvatarUploader from './AvatarUploader';

export default function ProfileCard() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const avisos = useAvisos();
  const rep = useReputacion(user.id);
  const esUsuario = user.rol === 'USUARIO';
  const publicados = useMemo(
    () => avisos.filter(a => a.vendedorId === user.id && a.estado !== 'borrador').length,
    [avisos, user.id]
  );

  const salir = () => {
    navigate(RUTAS.inicio);
    logout();
    showToast('Cerraste sesión.', 'info');
  };

  return (
    <div className="stack">
      <div className="card profile-card">
        <AvatarUploader user={user} />
        <h2>{user.nombres} {user.apellidos}</h2>
        {user.verificado
          ? <span className="badge badge-ok">Verificado</span>
          : <span className="badge badge-warn">Sin verificar</span>}
        {esUsuario && (
          <p className="hint cuenta-mt-sm">
            Reputación {puntaje(rep.promedio)} · {rep.cerrados} acuerdo{rep.cerrados === 1 ? '' : 's'} cerrado{rep.cerrados === 1 ? '' : 's'}
          </p>
        )}
      </div>

      {esUsuario && (
        <div className="card">
          <p className="eyebrow">Actividad del ciclo</p>
          <dl className="cuenta-actividad">
            <div><dt>Avisos publicados</dt><dd>{publicados}</dd></div>
            <div><dt>Acuerdos cerrados</dt><dd>{rep.cerrados}</dd></div>
            <div><dt>Entregas confirmadas</dt><dd>{rep.entregasConfirmadas === null ? '—' : `${rep.entregasConfirmadas} %`}</dd></div>
          </dl>
        </div>
      )}

      <div className="card">
        <p className="eyebrow">Cerrar sesión</p>
        <p className="hint cuenta-mb">En este dispositivo.</p>
        <button type="button" className="btn btn-secondary btn-block" onClick={salir}>Salir</button>
      </div>
    </div>
  );
}
