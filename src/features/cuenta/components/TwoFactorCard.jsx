// 1.5 Mi cuenta · Verificación en dos pasos (TOTP / Google Authenticator)
// Estados: inactiva → configurando (QR + código) → códigos de respaldo (única vez) → activada → desactivar (modal).
import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { FormField, Modal, PasswordField } from '../../../components/shared';
import { activarDosPasos, configurarDosPasos, desactivarDosPasos } from '../../../services/dosPasosService';
import { limpiarCodigo, validarCodigo } from '../codigos';

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

function descargarTxt(codigos) {
  const texto = ['Tablón ULima · Códigos de respaldo (verificación en dos pasos)', 'Cada código sirve una sola vez.', '', ...codigos, ''].join('\n');
  const url = URL.createObjectURL(new Blob([texto], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tablon-ulima-codigos-respaldo.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function TwoFactorCard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [config, setConfig] = useState(null);      // { secreto, otpauthUrl, qr } mientras se configura
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [respaldo, setRespaldo] = useState(null);  // códigos de respaldo recién generados
  const [desactivando, setDesactivando] = useState(false);
  const [pass, setPass] = useState('');
  const [codigoOff, setCodigoOff] = useState('');
  const [errOff, setErrOff] = useState({});

  const copiarTexto = async (texto, mensaje) => {
    showToast(await copiar(texto) ? mensaje : 'No se pudo copiar. Selecciónalo y cópialo manualmente.', 'info');
  };

  const iniciar = async () => {
    setCargando(true);
    try {
      setConfig(await configurarDosPasos());
      setCodigo('');
      setError('');
    } catch (err) {
      showToast(err.message, 'error');
    }
    setCargando(false);
  };

  const cancelar = () => { setConfig(null); setCodigo(''); setError(''); };

  const activar = async e => {
    e.preventDefault();
    const msg = validarCodigo(codigo);
    if (msg) return setError(msg);
    setCargando(true);
    try {
      const data = await activarDosPasos(codigo);
      setRespaldo(data.codigosRespaldo);
      setConfig(null);
      setCodigo('');
      showToast('Verificación en dos pasos activada.');
    } catch (err) {
      if (err.errores?.codigo) setError(err.errores.codigo);
      else showToast(err.message, 'error');
    }
    setCargando(false);
  };

  const cerrarDesactivar = () => { setDesactivando(false); setPass(''); setCodigoOff(''); setErrOff({}); };

  const desactivar = async e => {
    e.preventDefault();
    const errores = {};
    if (!pass) errores.password = 'Ingresa tu contraseña.';
    const msg = validarCodigo(codigoOff, /-/.test(codigoOff));
    if (msg) errores.codigo = msg;
    setErrOff(errores);
    if (Object.keys(errores).length) return;
    setCargando(true);
    try {
      await desactivarDosPasos(pass, codigoOff);
      cerrarDesactivar();
      showToast('Verificación en dos pasos desactivada.');
    } catch (err) {
      if (err.errores?.password || err.errores?.codigo) setErrOff(err.errores);
      else showToast(err.message, 'error');
    }
    setCargando(false);
  };

  // (c) Códigos de respaldo: se muestran una sola vez
  if (respaldo) {
    return (
      <section id="dos-pasos" className="card cuenta-2fa" aria-labelledby="dp-titulo">
        <h2 id="dp-titulo">Guarda tus códigos de respaldo</h2>
        <div className="notice notice-warn" role="alert">
          <span>Se muestran <b>una sola vez</b>. Cada código sirve una vez si pierdes acceso a tu aplicación de autenticación.</span>
        </div>
        <ul className="cuenta-2fa-codigos" aria-label="Códigos de respaldo">
          {respaldo.map(c => <li key={c}><code>{c}</code></li>)}
        </ul>
        <div className="cuenta-2fa-actions">
          <button type="button" className="btn btn-secondary" onClick={() => copiarTexto(respaldo.join('\n'), 'Códigos copiados.')}>Copiar</button>
          <button type="button" className="btn btn-secondary" onClick={() => { descargarTxt(respaldo); showToast('Archivo descargado.', 'info'); }}>Descargar .txt</button>
          <button type="button" className="btn btn-primary" onClick={() => setRespaldo(null)}>Ya los guardé</button>
        </div>
      </section>
    );
  }

  // (b) Configurando
  if (config) {
    return (
      <form id="dos-pasos" className="card cuenta-2fa" onSubmit={activar} noValidate aria-labelledby="dp-titulo">
        <h2 id="dp-titulo">Configurar verificación en dos pasos</h2>
        <p className="hint">1. Escanea el código QR con Google Authenticator (u otra app TOTP).</p>
        <div className="cuenta-2fa-config">
          <img className="cuenta-2fa-qr" src={config.qr} alt="Código QR para vincular tu aplicación de autenticación" width="180" height="180" />
          <div className="cuenta-2fa-manual">
            <p className="hint">¿No puedes escanearlo? Ingresa esta clave manualmente:</p>
            <code className="cuenta-2fa-secreto">{config.secreto}</code>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => copiarTexto(config.secreto, 'Clave copiada.')}>Copiar clave</button>
          </div>
        </div>
        <p className="hint">2. Escribe el código de 6 dígitos que genera la aplicación.</p>
        <fieldset className="cuenta-fieldset" disabled={cargando}>
          <FormField label="Código de verificación" name="codigo2fa-activar" type="text" inputMode="numeric"
            autoComplete="one-time-code" maxLength={6} placeholder="000000" value={codigo}
            onChange={e => { setCodigo(limpiarCodigo(e.target.value)); if (error) setError(''); }} error={error} />
        </fieldset>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={cancelar} disabled={cargando}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={cargando}>
            {cargando ? <><span className="cuenta-spinner" aria-hidden="true" /> Activando…</> : 'Activar'}
          </button>
        </div>
      </form>
    );
  }

  // (a) y (d)
  return (
    <section id="dos-pasos" className="card cuenta-2fa" aria-labelledby="dp-titulo">
      <div className="cuenta-2fa-head">
        <h2 id="dp-titulo">Verificación en dos pasos</h2>
        {user.dosPasos && <span className="badge badge-ok">Activada</span>}
      </div>
      {user.dosPasos ? (
        <>
          <p className="hint">Al iniciar sesión se te pedirá, además de tu contraseña, un código de tu aplicación de autenticación.</p>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setDesactivando(true)}>Desactivar</button>
          </div>
        </>
      ) : (
        <>
          <p className="hint">Protege tu cuenta con un código temporal de Google Authenticator (o similar) además de tu contraseña.</p>
          <div className="form-actions">
            <button type="button" className="btn btn-primary" onClick={iniciar} disabled={cargando}>
              {cargando ? <><span className="cuenta-spinner" aria-hidden="true" /> Preparando…</> : 'Activar verificación en dos pasos'}
            </button>
          </div>
        </>
      )}
      <Modal open={desactivando} title="Desactivar verificación en dos pasos" tone="danger" onClose={cerrarDesactivar}
        subtitle="Confirma con tu contraseña y un código actual (de la aplicación o de respaldo)."
        footer={(
          <>
            <button type="button" className="btn btn-secondary" onClick={cerrarDesactivar} disabled={cargando}>Cancelar</button>
            <button type="submit" form="dp-desactivar" className="btn btn-primary" disabled={cargando}>Desactivar</button>
          </>
        )}>
        <form id="dp-desactivar" onSubmit={desactivar} noValidate>
          <PasswordField label="Contraseña" name="dp-password" autoComplete="current-password" value={pass}
            onChange={e => setPass(e.target.value)} error={errOff.password} />
          <FormField label="Código actual" name="dp-codigo" type="text" autoComplete="one-time-code" maxLength={9}
            placeholder="000000 o XXXX-XXXX" value={codigoOff}
            onChange={e => setCodigoOff(limpiarCodigo(e.target.value, /[A-Za-z-]/.test(e.target.value)))} error={errOff.codigo} />
        </form>
      </Modal>
    </section>
  );
}
