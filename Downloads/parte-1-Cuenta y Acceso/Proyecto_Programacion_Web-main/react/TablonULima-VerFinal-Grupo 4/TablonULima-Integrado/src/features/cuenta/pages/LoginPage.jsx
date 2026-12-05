// 1.2 Inicio de sesión · 1.8 error de credenciales, intentos restantes y botón en estado de carga.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import useForm from '../../../hooks/useForm';
import { emailRule, required } from '../../../utils/validators';
import { RUTAS } from '../../../utils/constants';
import { restablecerDemo } from '../../../services/seed';
import { FormField, PasswordField } from '../../../components/shared';
import { estadoIntentos, limpiarIntentos, registrarFallo } from '../loginAttempts';
import '../cuenta.css';

const rules = { email: emailRule, password: required };
const ESPERA_MS = 700; // simula la verificación en el servidor

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const [error, setError] = useState('');
  const [verificando, setVerificando] = useState(false);
  const [recordar, setRecordar] = useState(true);
  const form = useForm({ email: location.state?.email || '', password: '' }, rules);

  // Llegó desde una ruta protegida sin sesión
  useEffect(() => {
    if (location.state?.needLogin) showToast('Inicia sesión para continuar.', 'info');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = e => {
    e.preventDefault();
    setError('');
    if (form.validateAll()) return;
    const { email, password } = form.values;
    const previo = estadoIntentos(email);
    if (previo.bloqueadoHasta) {
      const min = Math.ceil((previo.bloqueadoHasta - Date.now()) / 60000);
      setError(`Bloqueo temporal por demasiados intentos. Vuelve a intentarlo en ${min} min.`);
      return;
    }
    setVerificando(true);
    setTimeout(() => {
      const result = login(email, password, { recordar });
      setVerificando(false);
      if (!result.ok) {
        if (result.reason === 'credenciales') {
          const { restantes } = registrarFallo(email);
          form.setFieldError('password', 'Verifica tu contraseña.');
          setError(restantes > 0
            ? `${result.message} Te quedan ${restantes} intento${restantes === 1 ? '' : 's'} antes del bloqueo temporal.`
            : 'Bloqueo temporal por demasiados intentos. Vuelve a intentarlo en 5 min.');
        } else {
          setError(result.message);
        }
        return;
      }
      limpiarIntentos(email);
      showToast('Sesión iniciada.');
      if (!result.user.verificado) {
        showToast('Cuenta sin verificar. Confirma tu correo para ofertar o publicar avisos.', 'warn');
      }
      // GuestOnly redirige a la ruta pendiente o a la vista principal del rol
    }, ESPERA_MS);
  };

  const restablecer = () => {
    restablecerDemo();
    showToast('Se restablecieron los datos de demostración.', 'info');
  };

  return (
    <section className="auth-split">
      <div className="auth-photo">
        <div className="quote">
          «Vendí mis libros de Cálculo en tres días y compré los de Física del ciclo siguiente.»
          <small>Rosa María Quispe Ríos · Administración</small>
        </div>
      </div>
      <div className="auth-form">
        <div className="box">
          <h1>Iniciar sesión</h1>
          <p className="sub">Usa tu correo institucional @aloe.ulima.edu.pe para ofertar, publicar y coordinar entregas.</p>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit} noValidate>
            <fieldset className="cuenta-fieldset" disabled={verificando}>
              <FormField label="Correo institucional" name="email" type="email" placeholder="20201234@aloe.ulima.edu.pe" autoComplete="username"
                value={form.values.email} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errors.email} />
              <PasswordField label="Contraseña" name="password" toggle autoComplete="current-password"
                value={form.values.password} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errors.password} />
              <div className="form-foot">
                <label className="check-label">
                  <input type="checkbox" checked={recordar} onChange={e => setRecordar(e.target.checked)} /> Recordarme
                </label>
                <Link to={RUTAS.recuperar}>¿Olvidaste tu contraseña?</Link>
              </div>
            </fieldset>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={verificando}>
              {verificando ? <><span className="cuenta-spinner" aria-hidden="true" /> Verificando…</> : 'Ingresar'}
            </button>
          </form>
          <p className="switch">¿No tienes cuenta? <Link to={RUTAS.registro}><b>Crear cuenta</b></Link></p>
          <div className="demo">
            Demo: <code>20201234@aloe.ulima.edu.pe</code> / <code>Rosa1234</code> (vendedora) · <code>20204455@aloe.ulima.edu.pe</code> / <code>Diego1234</code> (comprador)
            · admin: <code>20150001@aloe.ulima.edu.pe</code> / <code>Admin1234</code>
            <button type="button" className="btn-link cuenta-demo-reset" onClick={restablecer}>Restablecer datos de demostración</button>
          </div>
        </div>
      </div>
    </section>
  );
}
