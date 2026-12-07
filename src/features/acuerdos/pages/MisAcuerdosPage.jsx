// 5.3 Mis acuerdos: en curso y cerrados, con la acción que toca en cada uno.
import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useAcuerdos, useAvisos, useCalificaciones, useReputaciones, useUsuarios } from '../../../hooks/useData';
import { contraparteId, enCurso, estadoPara, pendiente, rolEn } from '../../../services/acuerdosService';
import { RUTAS } from '../../../utils/constants';
import { nombreCompleto, puntaje, soles } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import { EmptyState, StatusBadge } from '../../../components/shared';
import { ETIQUETAS, relacion, resumen } from '../textos';
import '../acuerdos.css';

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export default function MisAcuerdosPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const acuerdos = useAcuerdos();
  const avisos = useAvisos();
  const usuarios = useUsuarios();
  const calificaciones = useCalificaciones();
  const rep = useReputaciones(acuerdos.map(a => contraparteId(a, user.id)));
  const filtro = params.get('filtro') || 'todos';

  const mios = useMemo(
    () => acuerdos.filter(a => rolEn(a, user.id)).sort((a, b) => b.creadoEn.localeCompare(a.creadoEn)),
    [acuerdos, user.id]
  );
  const yaCalifique = a => calificaciones.some(c => c.acuerdoId === a.id && c.autorId === user.id);
  const plazoAbierto = a => a.entregadoEn && Date.now() - new Date(a.entregadoEn).getTime() <= 7 * 864e5;
  const porCalificar = a => a.estado === 'entregado' && !yaCalifique(a) && plazoAbierto(a);

  const curso = mios.filter(enCurso);
  const cerrados = mios.filter(a => !enCurso(a));
  const pendientesCalificar = mios.filter(porCalificar).length;

  // Acción principal de cada fila según el estado que ve el usuario.
  const accion = a => {
    const estado = estadoPara(a, user.id);
    const rol = rolEn(a, user.id);
    if (estado === 'por_coordinar') return { label: 'Coordinar', to: RUTAS.coordinar(a.id), primaria: true };
    if (estado === 'recibida') return { label: 'Responder', to: RUTAS.coordinar(a.id), primaria: true };
    if (estado === 'esperando') return { label: 'Ver propuesta', to: RUTAS.coordinar(a.id) };
    if (estado === 'acordado') return rol === 'comprador'
      ? { label: 'Ingresar código', to: RUTAS.acuerdo(a.id), primaria: true }
      : { label: 'Ver código', to: RUTAS.acuerdo(a.id) };
    if (porCalificar(a)) return { label: 'Calificar', to: RUTAS.calificar(a.id), primaria: true };
    return { label: 'Ver detalle', to: RUTAS.acuerdo(a.id) };
  };

  const fila = a => {
    const rol = rolEn(a, user.id);
    const otra = usuarios.find(u => u.id === contraparteId(a, user.id));
    const aviso = a.avisoId && avisos.find(x => x.id === a.avisoId);
    const foto = aviso && portada(aviso);
    const etiqueta = ETIQUETAS[estadoPara(a, user.id)];
    const ac = accion(a);
    const repOtra = enCurso(a) && otra ? rep(otra.id) : null;
    return (
      <li key={a.id} className={`panel ac-fila${enCurso(a) ? '' : ' is-cerrado'}`}>
        <button type="button" className="ac-fila-click" onClick={() => navigate(RUTAS.acuerdo(a.id))} aria-label={`Ver acuerdo ${a.id}`} />
        <div className="ac-foto">{foto ? <img src={foto} alt="" /> : <span aria-hidden="true">—</span>}</div>
        <div className="ac-fila-datos">
          <b>{a.aviso.titulo}</b>
          <p className="hint">{a.id} · {relacion(a, rol)} {nombreCompleto(otra)}{repOtra ? ` · ${puntaje(repOtra.promedio)} ★` : ''}</p>
          <p className="ac-fila-resumen">{resumen(a)}</p>
          {pendiente(a) && <span className="badge badge-warn">Pasaron 48 h sin coordinar: se puede cancelar sin penalidad</span>}
        </div>
        <b className="ac-fila-monto">{soles(a.monto)}</b>
        <StatusBadge tone={etiqueta.tone}>{etiqueta.label}</StatusBadge>
        <Link className={`btn btn-sm ${ac.primaria ? 'btn-primary' : 'btn-secondary'} ac-fila-accion`} to={ac.to}>{ac.label}</Link>
      </li>
    );
  };

  const mostrarCurso = filtro !== 'cerrados';
  const mostrarCerrados = filtro !== 'curso';

  return (
    <div className="wrap ac">
      <div className="page-header">
        <div>
          <h1>Mis acuerdos</h1>
          <p className="sub">
            {plural(mios.length, 'acuerdo', 'acuerdos')} · {curso.length} en curso
            {pendientesCalificar > 0 && ` · ${pendientesCalificar} pendiente${pendientesCalificar === 1 ? '' : 's'} de calificar`}
          </p>
        </div>
        <div className="seg-tabs" role="tablist" aria-label="Filtrar acuerdos">
          {[['todos', `Todos · ${mios.length}`], ['curso', `En curso · ${curso.length}`], ['cerrados', `Cerrados · ${cerrados.length}`]].map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={filtro === k} className={`chip${filtro === k ? ' active' : ''}`}
              onClick={() => setParams(k === 'todos' ? {} : { filtro: k }, { replace: true })}>{label}</button>
          ))}
        </div>
      </div>

      {mios.length === 0 ? (
        <EmptyState icon="fa-regular fa-handshake" title="Todavía no tienes acuerdos"
          text="Un acuerdo se genera cuando el vendedor acepta una oferta (o el comprador acepta una contraoferta).">
          <Link className="btn btn-primary" to={RUTAS.ofertas}>Ver mis ofertas</Link>
        </EmptyState>
      ) : (
        <>
          {mostrarCurso && (
            <section className="ac-seccion">
              <p className="eyebrow">En curso</p>
              {curso.length ? <ul className="ac-lista">{curso.map(fila)}</ul> : <p className="muted">No tienes acuerdos en curso.</p>}
            </section>
          )}
          {mostrarCerrados && (
            <section className="ac-seccion">
              <p className="eyebrow">Cerrados</p>
              {cerrados.length ? <ul className="ac-lista">{cerrados.map(fila)}</ul> : <p className="muted">Aún no cierras ningún acuerdo.</p>}
            </section>
          )}
        </>
      )}
    </div>
  );
}
