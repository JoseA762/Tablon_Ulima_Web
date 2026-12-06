// 1.6 Acceso denegado · permisos insuficientes
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { HOME_BY_ROLE, RUTAS } from '../../../utils/constants';
import '../cuenta.css';

function mensaje(user, desde) {
  const rol = user ? user.rol.toLowerCase() : 'visitante';
  if (desde?.startsWith(RUTAS.admin)) {
    return `Tu cuenta de ${rol} no tiene permisos sobre la bandeja de reportes, que es exclusiva del administrador del tablón.`;
  }
  if (user?.rol === 'ADMINISTRADOR') {
    return 'Tu cuenta de administrador no tiene acceso a esta sección, que es exclusiva de los usuarios que compran y venden en el tablón.';
  }
  return `Tu cuenta de ${rol} no tiene permisos para acceder a esta sección.`;
}

export default function ForbiddenPage() {
  const { user } = useAuth();
  const { state } = useLocation();
  const inicio = user ? HOME_BY_ROLE[user.rol] : RUTAS.inicio;
  return (
    <div className="wrap">
      <div className="empty">
        <div className="big-icon danger"><i className="fa-solid fa-lock" aria-hidden="true" /></div>
        <h1>Acceso denegado</h1>
        <p className="sub">{mensaje(user, state?.from)} Si crees que se trata de un error, escribe a tablon@ulima.edu.pe.</p>
        <div className="btn-row">
          <Link className="btn btn-primary" to={inicio}>{user?.rol === 'ADMINISTRADOR' ? 'Volver a reportes' : 'Volver al catálogo'}</Link>
          <a className="btn btn-secondary" href="mailto:tablon@ulima.edu.pe?subject=Acceso%20denegado">Escribir a la mesa de ayuda</a>
        </div>
      </div>
    </div>
  );
}
