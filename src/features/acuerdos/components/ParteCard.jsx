// Tarjeta de una de las partes del acuerdo. El teléfono solo se muestra a las dos partes.
import { Link } from 'react-router-dom';
import { useReputacion } from '../../../hooks/useData';
import { RUTAS } from '../../../utils/constants';
import { fechaHora, nombreCompleto, puntaje } from '../../../utils/format';
import { UserAvatar } from '../../../components/shared';

export default function ParteCard({ usuario, rol, esYo, confirmadoEn, mostrarConfirmacion = false }) {
  const rep = useReputacion(usuario?.id);
  if (!usuario) return null;
  return (
    <div className="ac-parte">
      <span className="eyebrow-label">{rol === 'vendedor' ? 'Vendedor' : 'Comprador'}</span>
      <div className="ac-parte-datos">
        <UserAvatar user={usuario} size="md" />
        <div>
          <b>{nombreCompleto(usuario)}{esYo ? ' (tú)' : ''}</b>
          <p className="hint">
            {usuario.carrera} · {puntaje(rep.promedio)} ★{usuario.telefono ? ` · ${usuario.telefono}` : ''}
          </p>
          {!esYo && <Link className="btn-link" to={RUTAS.perfil(usuario.id)}>Ver perfil</Link>}
        </div>
      </div>
      {mostrarConfirmacion && (
        confirmadoEn
          ? <span className="badge badge-ok">✓ Ingresó el código el {fechaHora(confirmadoEn)}</span>
          : <span className="badge badge-neutral">{esYo ? 'Aún no ingresas el código' : 'Aún no ingresa el código'}</span>
      )}
    </div>
  );
}
