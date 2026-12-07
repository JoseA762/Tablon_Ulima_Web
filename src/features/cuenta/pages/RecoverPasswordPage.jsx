// 1.4 Recuperar contraseña · paso 1 de 3 · 1.8 pasos 2 y 3, enlace vencido y resultado.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import useForm from '../../../hooks/useForm';
import { emailRule, matchRule, passRule } from '../../../utils/validators';
import { RUTAS } from '../../../utils/constants';
import { FormField, PasswordField } from '../../../components/shared';
import '../cuenta.css';

const PASOS = ['Paso 1 · Correo', 'Paso 2 · Enlace', 'Paso 3 · Nueva contraseña'];
const ESPERA_REENVIO = 180; // segundos

function PasoCorreo({ onEnviado }) {
  const form = useForm({ email: '' }, { email: emailRule });
  const enviar = e => {
    e.preventDefault();
    if (form.validateAll()) return;
    onEnviado(form.values.email.trim().toLowerCase());
  };
  return (
    <form className="recover-step" onSubmit={enviar} noValidate>
      <h1>Ingresa tu correo institucional</h1>
      <p className="sub">Te enviaremos un enlace para crear una nueva contraseña. El enlace vence en 30 minutos.</p>
      <FormField label="Correo institucional" name="email" type="email" placeholder="20201234@aloe.ulima.edu.pe"
        value={form.values.email} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errors.email} />
      <div className="form-foot">
        <Link to={RUTAS.login}><b>Volver al inicio de sesión</b></Link>
        <button type="submit" className="btn btn-primary">Enviar enlace</button>
      </div>
    </form>
  );
}

function PasoEnlace({ email, onAbrir, onVencido, onOtroCorreo }) {
  const { showToast } = useToast();
  const [segundos, setSegundos] = useState(ESPERA_REENVIO);

  useEffect(() => {
    if (segundos <= 0) return undefined;
    const t = setTimeout(() => setSegundos(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [segundos]);

  const mmss = `${String(Math.floor(segundos / 60)).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`;
  const reenviar = () => {
    setSegundos(ESPERA_REENVIO);
    showToast(`Enviamos un nuevo enlace a ${email}.`, 'info');
  };

  return (
    <div className="recover-step cuenta-center">
      <div className="big-icon"><i className="fa-regular fa-envelope" /></div>
      <h1>Revisa tu correo</h1>
      <p className="sub">Enviamos el enlace a <b>{email}</b>. Si no lo ves, revisa la carpeta de correo no deseado.</p>
      {segundos > 0
        ? <p className="hint cuenta-mb">Puedes reenviar el enlace en {mmss}.</p>
        : <button type="button" className="btn-link cuenta-mb" onClick={reenviar}>Reenviar el enlace</button>}
      <button type="button" className="btn btn-primary btn-block" onClick={onAbrir}>Demo: abrir el enlace del correo</button>
      <button type="button" className="btn btn-secondary btn-block" onClick={onOtroCorreo}>Usar otro correo</button>
      <button type="button" className="btn-link cuenta-demo-link" onClick={onVencido}>Demo: abrir un enlace vencido</button>
    </div>
  );
}

const reglasNueva = { pass: passRule, confirm: matchRule('pass') };

function PasoNueva({ email }) {
  const { resetPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const form = useForm({ pass: '', confirm: '' }, reglasNueva);
  const { values, errors, handleChange, handleBlur } = form;

  const guardar = async e => {
    e.preventDefault();
    if (form.validateAll()) return;
    try {
      await resetPassword(email, values.pass);
      showToast('Listo. Ya puedes iniciar sesión con tu nueva contraseña.');
      navigate(RUTAS.login, { state: { email } });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <form className="recover-step" onSubmit={guardar} noValidate>
      <h1>Crea tu nueva contraseña</h1>
      <div className="cuenta-mt">
        <PasswordField label="Nueva contraseña" name="pass" toggle hint="Mínimo 8 caracteres, con una mayúscula y un número."
          value={values.pass} onChange={handleChange} onBlur={handleBlur} error={errors.pass} />
      </div>
      <PasswordField label="Confirmar contraseña" name="confirm"
        value={values.confirm} onChange={handleChange} onBlur={handleBlur} error={errors.confirm} />
      <button type="submit" className="btn btn-primary btn-block">Guardar contraseña</button>
    </form>
  );
}

export default function RecoverPasswordPage() {
  const { showToast } = useToast();
  const [paso, setPaso] = useState(1);
  const [email, setEmail] = useState('');

  const vencido = () => {
    showToast('Enlace vencido. Solicita uno nuevo para continuar.', 'error');
    setPaso(1);
  };

  return (
    <div className="wrap">
      <div className="steps-bar">
        {PASOS.map((label, i) => (
          <div key={label} className={`step-item${i + 1 <= paso ? ' active' : ''}`}><span></span>{label}</div>
        ))}
      </div>
      <div className="card card-mid cuenta-mb-lg">
        {paso === 1 && <PasoCorreo onEnviado={e => { setEmail(e); setPaso(2); }} />}
        {paso === 2 && <PasoEnlace email={email} onAbrir={() => setPaso(3)} onVencido={vencido} onOtroCorreo={() => setPaso(1)} />}
        {paso === 3 && <PasoNueva email={email} />}
      </div>
      {paso === 1 && (
        <p className="hint cuenta-center cuenta-mb-lg">
          Si no recibes el correo en 5 minutos, revisa la carpeta de correo no deseado o escribe a tablon@ulima.edu.pe.
        </p>
      )}
    </div>
  );
}
