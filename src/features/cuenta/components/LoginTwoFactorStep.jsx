// Segundo paso del inicio de sesión (misma pantalla): código de la app o código de respaldo.
import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { FormField } from '../../../components/shared';
import { limpiarCodigo, validarCodigo } from '../codigos';

export default function LoginTwoFactorStep({ desafio, recordar, onVolver, onVencido }) {
  const { verifyTwoFactor } = useAuth();
  const { showToast } = useToast();
  const [respaldo, setRespaldo] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [verificando, setVerificando] = useState(false);

  const cambiarModo = () => { setRespaldo(r => !r); setCodigo(''); setError(''); };

  const handleSubmit = async e => {
    e.preventDefault();
    const msg = validarCodigo(codigo, respaldo);
    if (msg) return setError(msg);
    setError('');
    setVerificando(true);
    const r = await verifyTwoFactor(desafio, codigo, { recordar });
    setVerificando(false);
    if (r.ok) return showToast('Sesión iniciada.');
    if (r.reason === 'vencido') return onVencido(r.message);
    if (r.reason === 'codigo' && r.restantes > 0) {
      setError(`${r.message} Te quedan ${r.restantes} intento${r.restantes === 1 ? '' : 's'} antes del bloqueo temporal.`);
    } else {
      setError(r.message);
    }
    setCodigo('');
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1>Verificación en dos pasos</h1>
      <p className="sub">
        {respaldo
          ? 'Ingresa uno de tus códigos de respaldo. Cada código sirve una sola vez.'
          : 'Ingresa el código de 6 dígitos que muestra tu aplicación de autenticación.'}
      </p>
      <fieldset className="cuenta-fieldset" disabled={verificando}>
        <FormField
          key={respaldo ? 'respaldo' : 'totp'}
          label={respaldo ? 'Código de respaldo' : 'Código de verificación'}
          name="codigo2fa"
          type="text"
          inputMode={respaldo ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          autoFocus
          maxLength={respaldo ? 9 : 6}
          placeholder={respaldo ? 'XXXX-XXXX' : '000000'}
          value={codigo}
          onChange={e => { setCodigo(limpiarCodigo(e.target.value, respaldo)); if (error) setError(''); }}
          error={error}
        />
        <div className="cuenta-2fa-links">
          <button type="button" className="btn-link" onClick={cambiarModo}>
            {respaldo ? 'Usar el código de la aplicación' : 'Usar un código de respaldo'}
          </button>
        </div>
      </fieldset>
      <div className="cuenta-2fa-actions">
        <button type="button" className="btn btn-secondary" onClick={onVolver} disabled={verificando}>Volver</button>
        <button type="submit" className="btn btn-primary" disabled={verificando}>
          {verificando ? <><span className="cuenta-spinner" aria-hidden="true" /> Verificando…</> : 'Verificar'}
        </button>
      </div>
    </form>
  );
}
