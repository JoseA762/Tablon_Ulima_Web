// 6.3 Mis calificaciones: emitidas (con pendientes, edición y eliminación en plazo) y recibidas (solo lectura).
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useDialog } from '../../../context/DialogContext';
import { useAcuerdos, useCalificaciones, useReputacion, useUsuarios } from '../../../hooks/useData';
import { contraparteId } from '../../../services/acuerdosService';
import { editable, eliminar } from '../../../services/calificacionesService';
import { REPUTACION, RUTAS } from '../../../utils/constants';
import { fecha, nombreCompleto, sumarDias } from '../../../utils/format';
import { EmptyState, Stars } from '../../../components/shared';
import ComentarioRecibido from '../components/ComentarioRecibido';
import ResumenReputacion from '../components/ResumenReputacion';
import '../reputacion.css';

export default function MisCalificacionesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const [params, setParams] = useSearchParams();
  const acuerdos = useAcuerdos();
  const calificaciones = useCalificaciones();
  const usuarios = useUsuarios();
  const rep = useReputacion(user.id);
  const tab = params.get('tab') || 'emitidas';

  const emitidas = useMemo(
    () => calificaciones.filter(c => c.autorId === user.id).sort((a, b) => b.creadaEn.localeCompare(a.creadaEn)),
    [calificaciones, user.id]
  );
  const recibidas = useMemo(
    () => calificaciones.filter(c => c.destinatarioId === user.id).sort((a, b) => b.creadaEn.localeCompare(a.creadaEn)),
    [calificaciones, user.id]
  );
  const pendientes = useMemo(() => acuerdos.filter(a =>
    (a.vendedorId === user.id || a.compradorId === user.id) && a.estado === 'entregado' &&
    !calificaciones.some(c => c.acuerdoId === a.id && c.autorId === user.id) &&
    sumarDias(a.entregadoEn, REPUTACION.diasEdicion) >= new Date()
  ), [acuerdos, calificaciones, user.id]);

  const acuerdoDe = id => acuerdos.find(a => a.id === id);
  const usuario = id => usuarios.find(u => u.id === id);

  const borrar = async c => {
    const ok = await confirm({
      title: 'Eliminar calificación',
      message: `Se quitará tu calificación de ${nombreCompleto(usuario(c.destinatarioId))}. Podrás volver a calificar mientras el plazo siga abierto.`,
      confirmLabel: 'Eliminar',
      tone: 'danger'
    });
    if (!ok) return;
    try {
      await eliminar(c.id, user.id);
      showToast('Calificación eliminada.', 'info');
    } catch (err) { showToast(err.message, 'error'); }
  };

  return (
    <div className="wrap rep">
      <div className="page-header">
        <h1>Mis calificaciones</h1>
        <div className="seg-tabs" role="tablist" aria-label="Calificaciones">
          {[['emitidas', `Emitidas · ${emitidas.length}`], ['recibidas', `Recibidas · ${rep.total}`]].map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={`chip${tab === k ? ' active' : ''}`}
              onClick={() => setParams(k === 'emitidas' ? {} : { tab: k }, { replace: true })}>{label}</button>
          ))}
        </div>
      </div>

      {tab === 'emitidas' && (
        emitidas.length === 0 && pendientes.length === 0 ? (
          <EmptyState icon="fa-regular fa-star" title="Todavía no has calificado a nadie"
            text="Cuando confirmes una entrega podrás calificar a la otra parte.">
            <Link className="btn btn-primary" to={RUTAS.acuerdos}>Ver mis acuerdos</Link>
          </EmptyState>
        ) : (
          <ul className="rep-emitidas">
            {pendientes.map(a => (
              <li key={a.id} className="panel rep-emitida is-pendiente">
                <div>
                  <b>{a.aviso.titulo}</b>
                  <p className="hint">{a.id} · a {nombreCompleto(usuario(contraparteId(a, user.id)))} · entregado el {fecha(a.entregadoEn)}</p>
                  <p className="hint">Puedes calificar hasta el {fecha(sumarDias(a.entregadoEn, REPUTACION.diasEdicion))}.</p>
                </div>
                <span className="badge badge-warn">Pendiente de calificar</span>
                <Link className="btn btn-primary btn-sm" to={RUTAS.calificar(a.id)}>Calificar</Link>
              </li>
            ))}
            {emitidas.map(c => {
              const a = acuerdoDe(c.acuerdoId);
              const abierta = editable(c);
              return (
                <li key={c.id} className="panel rep-emitida">
                  <div>
                    <b>{a?.aviso.titulo || 'Acuerdo'}</b>
                    <p className="hint">{c.acuerdoId} · a {nombreCompleto(usuario(c.destinatarioId))} · {fecha(c.creadaEn)}{c.editadaEn ? ' · editada' : ''}</p>
                    {c.comentario && <p className="rep-texto">{c.comentario}</p>}
                    <p className="hint">{abierta ? `Editable hasta el ${fecha(c.editableHasta)}` : 'Plazo de edición vencido'}</p>
                  </div>
                  <Stars value={c.puntaje} />
                  {abierta ? (
                    <div className="rep-acciones">
                      <Link className="btn btn-secondary btn-sm" to={RUTAS.calificar(c.acuerdoId)}>Editar</Link>
                      <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => borrar(c)}>Eliminar</button>
                    </div>
                  ) : <span />}
                </li>
              );
            })}
          </ul>
        )
      )}

      {tab === 'recibidas' && (
        rep.total === 0 ? (
          <EmptyState icon="fa-regular fa-star" title="Todavía no recibes calificaciones"
            text="Cuando cierres un acuerdo, la otra parte podrá calificarte y aparecerá aquí.">
            <Link className="btn btn-primary" to={RUTAS.acuerdos}>Ver mis acuerdos</Link>
          </EmptyState>
        ) : (
          <div className="rep-recibidas-grid">
            <div>
              <ResumenReputacion rep={rep} compacto />
              {rep.confiable && <span className="badge badge-ok rep-confiable">Vendedor confiable</span>}
              <Link className="btn-link rep-ver-perfil" to={RUTAS.perfil(user.id)}>Ver mi perfil público →</Link>
            </div>
            <section className="panel">
              <div className="rep-lista">
                {recibidas.map(c => <ComentarioRecibido key={c.id} calificacion={c} autor={usuario(c.autorId)} />)}
                {recibidas.length === 0 && <p className="muted">Tus calificaciones anteriores al registro no tienen comentario.</p>}
              </div>
              <p className="hint rep-nota">Las calificaciones recibidas no se pueden editar ni eliminar.</p>
            </section>
          </div>
        )
      )}
    </div>
  );
}
