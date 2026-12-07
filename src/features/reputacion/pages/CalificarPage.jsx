// 6.1 Calificar a la contraparte (y editar la calificación dentro de los 7 días posteriores a la entrega).
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useAcuerdos, useAvisos, useCalificaciones, useUsuarios } from '../../../hooks/useData';
import { contraparteId, rolEn } from '../../../services/acuerdosService';
import { calificar, editable, editar, validarCalificacion } from '../../../services/calificacionesService';
import { DESTACADOS, REPUTACION, RUTAS } from '../../../utils/constants';
import { fecha, nombreCompleto, soles, sumarDias } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import { Breadcrumb, EmptyState } from '../../../components/shared';
import StarPicker from '../components/StarPicker';
import '../reputacion.css';

export default function CalificarPage() {
  const { acuerdoId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const acuerdos = useAcuerdos();
  const calificaciones = useCalificaciones();
  const usuarios = useUsuarios();
  const avisos = useAvisos();
  const a = acuerdos.find(x => x.id === acuerdoId);
  const existente = calificaciones.find(c => c.acuerdoId === acuerdoId && c.autorId === user.id);
  const [puntaje, setPuntaje] = useState(existente?.puntaje || 0);
  const [destacados, setDestacados] = useState(existente?.destacados || []);
  const [comentario, setComentario] = useState(existente?.comentario || '');
  const [intento, setIntento] = useState(false);

  const rol = a && rolEn(a, user.id);
  if (!a || !rol || a.estado !== 'entregado') {
    return (
      <div className="wrap">
        <EmptyState icon="fa-regular fa-star" title="Todavía no puedes calificar este acuerdo"
          text={!a || !rol ? 'El acuerdo no existe o no participas en él.' : 'Podrás calificar cuando el comprador cierre el acuerdo con el código de entrega.'}>
          <Link className="btn btn-primary" to={a && rol ? RUTAS.acuerdo(a.id) : RUTAS.acuerdos}>{a && rol ? 'Ver el acuerdo' : 'Ver mis acuerdos'}</Link>
        </EmptyState>
      </div>
    );
  }

  const otra = usuarios.find(u => u.id === contraparteId(a, user.id));
  const nombreOtra = otra?.nombres.split(' ')[0];
  const limite = existente ? existente.editableHasta : sumarDias(a.entregadoEn, REPUTACION.diasEdicion).toISOString();
  const vencido = existente ? !editable(existente) : new Date(limite) < new Date();
  const aviso = a.avisoId && avisos.find(x => x.id === a.avisoId);
  const foto = aviso && portada(aviso);
  const errores = validarCalificacion({ puntaje, comentario, destacados });
  const visibles = intento ? errores : { comentario: errores.comentario };

  const alternar = d => setDestacados(l => (l.includes(d) ? l.filter(x => x !== d) : [...l, d]));

  const publicar = async e => {
    e.preventDefault();
    setIntento(true);
    if (Object.keys(errores).length) return;
    try {
      if (existente) {
        await editar(existente.id, user.id, { puntaje, destacados, comentario });
        showToast('Calificación actualizada.');
      } else {
        await calificar(a.id, user.id, { puntaje, destacados, comentario });
        showToast(`Éxito. Tu calificación se publicó en el perfil de ${nombreCompleto(otra)}.`);
      }
      navigate(RUTAS.calificaciones);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (vencido) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-regular fa-clock" title="Plazo vencido"
          text={existente ? 'Ya no puedes editar esta calificación: queda fija 7 días después de la entrega.' : 'El plazo para calificar este acuerdo venció.'}>
          <Link className="btn btn-primary" to={RUTAS.calificaciones}>Ver mis calificaciones</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="wrap rep rep-calificar">
      <Breadcrumb items={[{ label: 'Mis acuerdos', to: RUTAS.acuerdos }, { label: a.id, to: RUTAS.acuerdo(a.id) }, { label: existente ? 'Editar calificación' : 'Calificar' }]} />
      <h1>¿Cómo te fue con {nombreOtra}?</h1>
      <p className="sub">Tu calificación es pública y ayuda a que el tablón siga siendo confiable.</p>

      <form className="panel rep-form" onSubmit={publicar} noValidate>
        <div className="rep-acuerdo">
          <div className="rep-foto">{foto ? <img src={foto} alt="" /> : <span aria-hidden="true">—</span>}</div>
          <div>
            <b>{a.aviso.titulo}</b>
            <p className="hint">Acuerdo {a.id} · entregado el {fecha(a.entregadoEn)}{a.encuentro ? ` · ${a.encuentro.lugar}` : ''}</p>
            <p><b>{soles(a.monto)}</b> <span className="hint">· parte {rol === 'vendedor' ? 'compradora' : 'vendedora'}: {nombreCompleto(otra)}</span></p>
          </div>
        </div>

        <div className="field">
          <span className="eyebrow-label">Tu puntaje</span>
          <StarPicker value={puntaje} onChange={setPuntaje} error={visibles.puntaje} />
        </div>

        <fieldset className="rep-grupo">
          <legend className="eyebrow-label">¿Qué destacarías? (opcional)</legend>
          <div className="chips">
            {DESTACADOS.map(d => (
              <button key={d} type="button" aria-pressed={destacados.includes(d)} className={`chip${destacados.includes(d) ? ' active' : ''}`} onClick={() => alternar(d)}>{d}</button>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="rep-comentario">Comentario</label>
          <textarea id="rep-comentario" rows={4} maxLength={REPUTACION.comentarioMax} className={visibles.comentario ? 'is-invalid' : ''}
            placeholder="Cuenta cómo fue el encuentro y si el producto era como se describía…" value={comentario} onChange={e => setComentario(e.target.value)} />
          <span className="hint">{comentario.length}/{REPUTACION.comentarioMax} caracteres. Evita datos personales.</span>
          {visibles.comentario && <span className="error-msg">{visibles.comentario}</span>}
        </div>

        <div className="notice notice-neutral">
          Puedes editar tu calificación hasta el {fecha(limite)} (7 días después de la entrega). Luego queda fija.
        </div>
        <div className="form-actions">
          <Link className="btn btn-ghost" to={RUTAS.calificaciones}>{existente ? 'Cancelar' : 'Calificar después'}</Link>
          <button type="submit" className="btn btn-primary">{existente ? 'Guardar cambios' : 'Publicar calificación'}</button>
        </div>
      </form>
    </div>
  );
}
