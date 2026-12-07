// 1.3 Registro con validación en línea · 1.8 cuenta creada.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import useForm from '../../../hooks/useForm';
import { verificarCorreo } from '../../../services/userService';
import { CARRERAS, CICLOS, RUTAS } from '../../../utils/constants';
import { emailRule, matchRule, nameRule, passRule, required, termsRule } from '../../../utils/validators';
import { FormField, PasswordField } from '../../../components/shared';
import CuentaCreadaModal from '../components/CuentaCreadaModal';
import '../cuenta.css';

const rules = {
  nombres: nameRule('nombres'),
  apellidos: nameRule('apellidos'),
  correo: emailRule, // si el correo ya está registrado, el servidor responde 409 y el error se muestra en este campo
  password: passRule,
  confirm: matchRule('password'),
  carrera: required,
  ciclo: required,
  terms: termsRule
};

const initial = { nombres: '', apellidos: '', correo: '', password: '', confirm: '', carrera: '', ciclo: '', terms: false };

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const form = useForm(initial, rules);
  const [errorCount, setErrorCount] = useState(0);
  const [creada, setCreada] = useState(null);
  const { values, errors, handleChange, handleBlur } = form;
  const bind = name => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur, error: errors[name] });

  const handleSubmit = async e => {
    e.preventDefault();
    const count = form.validateAll();
    setErrorCount(count);
    if (count) return;
    try {
      setCreada(await register(values));
    } catch (err) {
      const errores = err.errores || { correo: err.message };
      Object.entries(errores).forEach(([campo, msg]) => form.setFieldError(campo === 'password' ? 'password' : campo, msg));
      setErrorCount(Object.keys(errores).length);
    }
  };

  const irLogin = () => navigate(RUTAS.login, { state: { email: creada.correo } });

  const confirmar = async () => {
    try {
      await verificarCorreo(creada.correo);
      showToast('Correo confirmado. Ya puedes iniciar sesión.');
      irLogin();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="wrap center-page">
      <div className="card card-narrow">
        <h1>Crear cuenta</h1>
        <p className="sub">Solo para estudiantes con correo institucional. La cuenta se activa al confirmar el correo.</p>
        {errorCount > 0 && (
          <div className="alert alert-error" role="alert">
            <b>Revisa {errorCount} campo{errorCount > 1 ? 's' : ''}.</b> Corrige lo marcado en rojo para continuar.
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <div className="row2">
            <FormField label="Nombres" placeholder="Ej. Rosa María" autoComplete="given-name" {...bind('nombres')} />
            <FormField label="Apellidos" placeholder="Ej. Quispe Ríos" autoComplete="family-name" {...bind('apellidos')} />
          </div>
          <FormField label="Correo institucional" type="email" placeholder="codigo@aloe.ulima.edu.pe" autoComplete="email" {...bind('correo')} />
          <div className="row2">
            <PasswordField label="Contraseña" hint="Mínimo 8 caracteres, una mayúscula y un número." autoComplete="new-password" {...bind('password')} />
            <PasswordField label="Confirmar contraseña" autoComplete="new-password" {...bind('confirm')} />
          </div>
          <div className="row2">
            <FormField label="Carrera" options={CARRERAS} placeholder="Selecciona una opción" {...bind('carrera')} />
            <FormField label="Ciclo" options={CICLOS} placeholder="Selecciona ciclo" {...bind('ciclo')} />
          </div>
          <div className="field">
            <label className="check-label">
              <input type="checkbox" name="terms" checked={values.terms} onChange={handleChange} />
              Acepto las normas de convivencia del tablón y el registro de mis acuerdos.
            </label>
            {errors.terms && <span className="error-msg">{errors.terms}</span>}
          </div>
          <div className="form-actions">
            <Link className="btn btn-ghost" to={RUTAS.login}>Cancelar</Link>
            <button type="submit" className="btn btn-primary">Crear cuenta</button>
          </div>
        </form>
      </div>
      {creada && <CuentaCreadaModal correo={creada.correo} onIrLogin={irLogin} onConfirmar={confirmar} />}
    </div>
  );
}
