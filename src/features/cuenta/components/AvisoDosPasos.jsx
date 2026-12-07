// HU-1 · Recuadro flotante tras iniciar sesión: invita a activar la verificación en dos pasos en Mi cuenta.
// Se monta una sola vez en toda la app (Global de features/cuenta/routes.jsx).
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { RUTAS } from '../../../utils/constants';
import { descartarAvisoDosPasos, useAvisoDosPasos } from '../avisoDosPasos';
import '../cuenta.css';

const ANCLA = 'dos-pasos'; // id de la tarjeta de verificación en Mi cuenta (TwoFactorCard)

export default function AvisoDosPasos() {
  const { user } = useAuth();
  const pendiente = useAvisoDosPasos();
  const navigate = useNavigate();
  const habiaSesion = useRef(false);

  // La marca se descarta al cerrar la sesión, si la cuenta ya activó la verificación o si es de otra cuenta.
  useEffect(() => {
    if (user) habiaSesion.current = true;
    else if (habiaSesion.current) {
      habiaSesion.current = false;
      if (pendiente) descartarAvisoDosPasos();
    }
    if (user && pendiente && (user.dosPasos || pendiente !== user.id)) descartarAvisoDosPasos();
  }, [user, pendiente]);

  if (!user || user.dosPasos || pendiente !== user.id) return null;

  const redireccionar = () => {
    descartarAvisoDosPasos();
    navigate(`${RUTAS.miCuenta}#${ANCLA}`);
    // Si ya estaba en Mi cuenta con el ancla, la ruta no cambia: se desplaza a mano.
    requestAnimationFrame(() => document.getElementById(ANCLA)?.scrollIntoView({ behavior: 'smooth' }));
  };

  return (
    <aside className="aviso-2fa" role="dialog" aria-labelledby="aviso-2fa-titulo" aria-describedby="aviso-2fa-texto">
      <button type="button" className="aviso-2fa-cerrar" onClick={descartarAvisoDosPasos} aria-label="Cerrar aviso">
        <span aria-hidden="true">×</span>
      </button>
      <h2 id="aviso-2fa-titulo">Autenticación en dos pasos</h2>
      <p id="aviso-2fa-texto">
        Para proteger tu perfil, activa la autenticación en dos pasos en la sección <b>Mi cuenta</b>.
      </p>
      <button type="button" className="aviso-2fa-btn" onClick={redireccionar}>Redireccionar</button>
    </aside>
  );
}
