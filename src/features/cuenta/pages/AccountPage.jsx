// 1.5 Mi cuenta
import { useAuth } from '../../../context/AuthContext';
import { mesAnio } from '../../../utils/format';
import PersonalDataForm from '../components/PersonalDataForm';
import ChangePasswordForm from '../components/ChangePasswordForm';
import TwoFactorCard from '../components/TwoFactorCard';
import MeetingPointCard from '../components/MeetingPointCard';
import ProfileCard from '../components/ProfileCard';
import '../cuenta.css';

export default function AccountPage() {
  const { user } = useAuth();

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
        </div>
      )}
      <div className="account-grid">
        <div className="stack">
          <PersonalDataForm />
          <ChangePasswordForm />
          <TwoFactorCard />
          {user.rol === 'USUARIO' && <MeetingPointCard />}
        </div>
        <aside><ProfileCard /></aside>
      </div>
    </div>
  );
}
