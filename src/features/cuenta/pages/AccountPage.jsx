// 1.5 Mi cuenta
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { mesAnio } from '../../../utils/format';
import PersonalDataForm from '../components/PersonalDataForm';
import ChangePasswordForm from '../components/ChangePasswordForm';
import MeetingPointCard from '../components/MeetingPointCard';
import ProfileCard from '../components/ProfileCard';
import '../cuenta.css';

export default function AccountPage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const confirmarCorreo = () => {
    updateProfile({ verificado: true });
    showToast('Correo confirmado. Ya puedes ofertar y publicar avisos.');
  };

  return (
    <div className="wrap">
      <div className="page-head">
        <h1>Mi cuenta</h1>
        <p className="sub">
          {user.nombres} {user.apellidos} · {user.carrera}, {user.ciclo.toLowerCase()} ciclo
          {user.creadoEn && <> · en el tablón desde {mesAnio(user.creadoEn)}</>}
        </p>
      </div>
      {!user.verificado && (
        <div className="notice notice-warn cuenta-verificar">
          <span><b>Cuenta sin verificar.</b> Confirma tu correo para ofertar o publicar avisos.</span>
          <button type="button" className="btn btn-sm btn-secondary" onClick={confirmarCorreo}>Demo: confirmar correo</button>
        </div>
      )}
      <div className="account-grid">
        <div className="stack">
          <PersonalDataForm />
          <ChangePasswordForm />
          {user.rol === 'USUARIO' && <MeetingPointCard />}
        </div>
        <aside><ProfileCard /></aside>
      </div>
    </div>
  );
}
