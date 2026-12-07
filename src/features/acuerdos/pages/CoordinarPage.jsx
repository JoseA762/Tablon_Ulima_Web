// 5.2 Coordinar punto y horario: aceptar la propuesta recibida o proponer una alternativa.
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useToast } from '../../../context/ToastContext';
import { useReputacion } from '../../../hooks/useData';
import { aceptarPropuesta, enCurso, proponer, validarPropuesta } from '../../../services/acuerdosService';
import { FRANJAS, PUNTOS_ENCUENTRO, RUTAS } from '../../../utils/constants';
import { diaFecha, isoDia, nombreCompleto, puntaje, soles, sumarDias } from '../../../utils/format';
import { Breadcrumb, StatusBadge, UserAvatar } from '../../../components/shared';
import AcuerdoNoEncontrado from '../components/AcuerdoNoEncontrado';
import Historial from '../components/Historial';
import { useAcuerdo } from '../hooks/useAcuerdo';
import { ETIQUETAS, TITULOS } from '../textos';
import '../acuerdos.css';

export default function CoordinarPage() {
  const datos = useAcuerdo();
  const { acuerdo: a, rol, yo, otra, estado, pendiente48, nombreDe } = datos;
  const { showToast } = useToast();
  const navigate = useNavigate();
  const rep = useReputacion(otra?.id);
  const [form, setForm] = useState(() => ({
    lugar: yo?.puntoEncuentroPreferido && PUNTOS_ENCUENTRO.includes(yo.puntoEncuentroPreferido) ? yo.puntoEncuentroPreferido : PUNTOS_ENCUENTRO[0],
    fecha: isoDia(sumarDias(new Date(), 1)),
    franja: FRANJAS[1],
    mensaje: ''
  }));
  const [errores, setErrores] = useState({});

  if (!a) return <AcuerdoNoEncontrado />;
  if (!enCurso(a)) return <Navigate to={RUTAS.acuerdo(a.id)} replace />;

  const recibida = estado === 'recibida';
  const p = a.propuesta;
  const nombreOtra = otra?.nombres.split(' ')[0];
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrores(e => ({ ...e, [k]: undefined })); };

  const aceptar = async () => {
    try {
      await aceptarPropuesta(a.id, yo.id);
      showToast('Punto y horario acordados. El vendedor ya tiene el código de entrega.');
      navigate(RUTAS.acuerdo(a.id));
    } catch (err) { showToast(err.message, 'error'); }
  };

  const enviar = async e => {
    e.preventDefault();
    const errs = validarPropuesta(form);
    if (Object.keys(errs).length) { setErrores(errs); return; }
    try {
      await proponer(a.id, yo.id, form);
      showToast(`Propuesta enviada. Te avisaremos cuando ${nombreOtra} responda.`);
      setForm(f => ({ ...f, mensaje: '' }));
    } catch (err) {
      if (err.errores) setErrores(err.errores);
      showToast(err.message, 'error');
    }
  };

  const etiqueta = ETIQUETAS[estado];

  return (
    <div className="wrap ac">
      <Breadcrumb items={[{ label: 'Mis acuerdos', to: RUTAS.acuerdos }, { label: a.id, to: RUTAS.acuerdo(a.id) }, { label: 'Coordinar la entrega' }]} />
      <div className="ac-titulo">
        <h1>Coordinar la entrega</h1>
        <StatusBadge tone={etiqueta.tone}>{TITULOS[estado]}</StatusBadge>
      </div>

      <div className="ac-coordinar-grid">
        <div className="ac-col">
          {p && (
            <div className={`panel ac-propuesta${recibida ? ' is-recibida' : ''}`}>
              <span className="eyebrow-label">{recibida ? 'Propuesta de la contraparte' : 'Tu propuesta'}</span>
              <h2>{p.lugar}</h2>
              <p className="ac-propuesta-cuando">{diaFecha(p.fecha)} · {p.franja}</p>
              {p.mensaje && <p className="ac-cita">«{p.mensaje}»</p>}
              {recibida ? (
                <>
                  <div className="ac-parte-datos">
                    <UserAvatar user={otra} size="sm" />
                    <span>{nombreCompleto(otra)} · <span className="hint">{rol === 'vendedor' ? 'Comprador' : 'Vendedor'} · {otra?.carrera} · {puntaje(rep.promedio)} ★</span></span>
                  </div>
                  <button type="button" className="btn btn-primary btn-block" onClick={aceptar}>Aceptar esta propuesta</button>
                  <p className="hint">Al aceptar se genera el código de entrega, que verá solo el vendedor.</p>
                </>
              ) : (
                <p className="hint">Esperando la respuesta de {nombreOtra}. Puedes enviar otra propuesta si cambias de idea.</p>
              )}
            </div>
          )}
          {!p && (
            <div className="panel ac-propuesta">
              <span className="eyebrow-label">{a.estado === 'acordado' ? 'Encuentro acordado' : 'Sin propuesta todavía'}</span>
              <p>{a.estado === 'acordado'
                ? 'Si envías una nueva propuesta, el encuentro acordado y el código de entrega quedan sin efecto hasta que la otra parte la acepte.'
                : `Propón un punto y un horario. ${nombreOtra} podrá aceptarlo o proponer otra alternativa.`}</p>
            </div>
          )}
        </div>

        <form className="panel ac-col" onSubmit={enviar} noValidate>
          <h2>{p ? 'Proponer una alternativa' : 'Proponer punto y horario'}</h2>
          <fieldset className="ac-grupo">
            <legend className="eyebrow-label">Punto de encuentro</legend>
            <div className="ac-opciones">
              {PUNTOS_ENCUENTRO.map(l => (
                <label key={l} className={`ac-opcion${form.lugar === l ? ' activa' : ''}`}>
                  <input type="radio" name="lugar" value={l} checked={form.lugar === l} onChange={() => set('lugar', l)} />{l}
                </label>
              ))}
            </div>
            {errores.lugar && <span className="error-msg">{errores.lugar}</span>}
          </fieldset>
          <div className="field">
            <label htmlFor="ac-fecha">Fecha</label>
            <input id="ac-fecha" type="date" min={isoDia()} value={form.fecha} onChange={e => set('fecha', e.target.value)} className={errores.fecha ? 'is-invalid' : ''} />
            {errores.fecha && <span className="error-msg">{errores.fecha}</span>}
          </div>
          <fieldset className="ac-grupo">
            <legend className="eyebrow-label">Franja horaria</legend>
            <div className="chips">
              {FRANJAS.map(f => (
                <button key={f} type="button" className={`chip${form.franja === f ? ' active' : ''}`} aria-pressed={form.franja === f} onClick={() => set('franja', f)}>{f}</button>
              ))}
            </div>
            {errores.franja && <span className="error-msg">{errores.franja}</span>}
          </fieldset>
          <div className="field">
            <label htmlFor="ac-mensaje">Mensaje (opcional)</label>
            <textarea id="ac-mensaje" rows={3} maxLength={200} placeholder="Ej. ¿Podría ser temprano en la Biblioteca?" value={form.mensaje} onChange={e => set('mensaje', e.target.value)} />
          </div>
          <button type="submit" className="btn btn-secondary btn-block">{p ? 'Enviar alternativa' : 'Enviar propuesta'}</button>
        </form>

        <aside className="ac-col">
          <div className="panel ac-resumen">
            <span className="eyebrow-label">Acuerdo {a.id}</span>
            <b>{a.aviso.titulo}</b>
            <p><b className="ac-monto-grande">{soles(a.monto)}</b> <span className="hint">monto acordado</span></p>
            <Link className="btn-link" to={RUTAS.acuerdo(a.id)}>Ver el detalle</Link>
          </div>
          <div className="panel">
            <Historial titulo="Historial de la coordinación" eventos={a.historial} nombreDe={nombreDe} yoId={yo.id} />
          </div>
          <div className={`notice ${pendiente48 ? 'notice-warn' : 'notice-neutral'}`}>
            {pendiente48
              ? 'Pasaron 48 horas sin acordar: el acuerdo está pendiente y cualquiera de las partes puede cancelarlo sin penalidad.'
              : 'Si nadie responde en 48 horas, el acuerdo se marca como pendiente y cualquiera de las partes puede cancelarlo sin penalidad.'}
          </div>
        </aside>
      </div>
    </div>
  );
}
