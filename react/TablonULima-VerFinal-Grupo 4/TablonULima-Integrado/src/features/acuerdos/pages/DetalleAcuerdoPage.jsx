// 5.4 Detalle del acuerdo: código de entrega, datos del encuentro, partes, confirmación y trazabilidad.
// 5.5 Cancelación con motivo obligatorio y confirmación de entrega en diálogo.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../../context/ToastContext';
import { useDialog } from '../../../context/DialogContext';
import { cancelar, confirmarEntrega, enCurso } from '../../../services/acuerdosService';
import { RUTAS } from '../../../utils/constants';
import { diaFecha, fecha, fechaHora, nombreCompleto, soles } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import { Breadcrumb, StatusBadge } from '../../../components/shared';
import AcuerdoNoEncontrado from '../components/AcuerdoNoEncontrado';
import CancelarAcuerdoModal from '../components/CancelarAcuerdoModal';
import Historial from '../components/Historial';
import ParteCard from '../components/ParteCard';
import ValidarCodigo from '../components/ValidarCodigo';
import { useAcuerdo } from '../hooks/useAcuerdo';
import { ETIQUETAS, TITULOS, lineaEncuentro } from '../textos';
import '../acuerdos.css';

export default function DetalleAcuerdoPage() {
  const { acuerdo: a, rol, yo, otra, aviso, estado, pendiente48, miCalificacion, nombreDe } = useAcuerdo();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const [cancelando, setCancelando] = useState(false);
  if (!a) return <AcuerdoNoEncontrado />;

  const vendedor = rol === 'vendedor' ? yo : otra;
  const comprador = rol === 'comprador' ? yo : otra;
  const yaConfirme = Boolean(a.confirmaciones[rol]);
  const otraConfirmo = Boolean(a.confirmaciones[rol === 'vendedor' ? 'comprador' : 'vendedor']);
  const nombreOtra = otra?.nombres.split(' ')[0];
  const foto = aviso && portada(aviso);
  const etiqueta = ETIQUETAS[estado];
  const plazoCalificar = a.entregadoEn && Date.now() - new Date(a.entregadoEn).getTime() <= 7 * 864e5;

  const confirmar = async () => {
    const ok = await confirm({
      title: '¿Confirmas que la entrega se realizó?',
      message: `Acuerdo ${a.id} · ${a.encuentro.lugar} · ${fecha(a.encuentro.fecha)} · ${soles(a.monto)}. Al confirmar ambos, el aviso pasa a vendido.`,
      cancelLabel: 'Todavía no',
      confirmLabel: 'Sí, se entregó'
    });
    if (!ok) return;
    try {
      const r = confirmarEntrega(a.id, yo.id);
      if (r.estado === 'entregado') showToast('Entrega confirmada por ambos. El aviso pasó a vendido; ya puedes calificar a la contraparte.');
      else showToast(`Falta la confirmación de la otra parte. Te avisaremos cuando ${nombreOtra} confirme la entrega.`, 'info');
    } catch (err) { showToast(err.message, 'error'); }
  };

  const cancelarAcuerdo = (motivo, comentario) => {
    try {
      cancelar(a.id, yo.id, motivo, comentario);
      setCancelando(false);
      showToast(`Acuerdo cancelado. ${a.avisoId ? 'El aviso volvió al catálogo y s' : 'S'}e notificó a ${nombreCompleto(otra)}.`, 'info');
    } catch (err) { showToast(err.message, 'error'); }
  };

  return (
    <div className="wrap ac">
      <Breadcrumb items={[{ label: 'Mis acuerdos', to: RUTAS.acuerdos }, { label: a.id }]} />
      <div className="ac-titulo">
        <h1>Acuerdo {a.id}</h1>
        <StatusBadge tone={etiqueta.tone}>{TITULOS[estado]}</StatusBadge>
        <button type="button" className="btn-link ac-reportar" onClick={() => showToast('Los reportes pertenecen a la HU-7 (fuera del alcance de esta entrega).', 'info')}>
          Reportar a la contraparte
        </button>
      </div>

      {pendiente48 && <div className="notice notice-warn">Pasaron 48 horas sin acordar punto y horario: cualquiera de las partes puede cancelar sin penalidad.</div>}
      {a.estado === 'cancelado' && a.cancelacion && (
        <div className="notice notice-err">
          <b>Acuerdo cancelado</b> el {fechaHora(a.cancelacion.fecha)} por {a.cancelacion.autorId === yo.id ? 'ti' : nombreDe(a.cancelacion.autorId)}: {a.cancelacion.motivo}.
          {a.cancelacion.comentario && <> «{a.cancelacion.comentario}»</>}
          {a.cancelacion.sinPenalidad && ' Se canceló sin penalidad.'}
        </div>
      )}

      <div className="ac-detalle-grid">
        <div className="ac-col">
          <div className="panel ac-aviso">
            <div className="ac-foto ac-foto-lg">{foto ? <img src={foto} alt="" /> : <span aria-hidden="true">—</span>}</div>
            <div>
              <h2>{a.aviso.titulo}</h2>
              <p className="hint">{[a.aviso.categoria, a.aviso.curso, a.aviso.condicion].filter(Boolean).join(' · ')}</p>
              <p className="ac-monto"><b>{soles(a.monto)}</b> <span className="hint">acordado sobre {soles(a.aviso.precio)} pedidos</span></p>
              {aviso && aviso.estado !== 'borrador' && <Link className="btn-link" to={RUTAS.aviso(aviso.id)}>Ver el aviso</Link>}
            </div>
          </div>

          <div className="panel">
            <h2>Datos del encuentro</h2>
            {a.encuentro ? (
              <dl className="ac-encuentro">
                <div><dt>Punto de encuentro</dt><dd>{a.encuentro.lugar}</dd></div>
                <div><dt>Fecha</dt><dd>{diaFecha(a.encuentro.fecha)}</dd></div>
                <div><dt>Franja horaria</dt><dd>{a.encuentro.franja}</dd></div>
              </dl>
            ) : a.propuesta ? (
              <p>Propuesta pendiente: <b>{lineaEncuentro(a.propuesta)}</b> ({a.propuesta.autorId === yo.id ? 'enviada por ti' : `enviada por ${nombreOtra}`}).</p>
            ) : (
              <p className="muted">{a.estado === 'cancelado' ? 'No se llegó a acordar un encuentro.' : 'Todavía no hay punto de encuentro definido.'}</p>
            )}
            <div className="ac-partes">
              <ParteCard usuario={comprador} rol="comprador" esYo={rol === 'comprador'} confirmadoEn={a.confirmaciones.comprador} mostrarConfirmacion={['acordado', 'entregado'].includes(a.estado)} />
              <ParteCard usuario={vendedor} rol="vendedor" esYo={rol === 'vendedor'} confirmadoEn={a.confirmaciones.vendedor} mostrarConfirmacion={['acordado', 'entregado'].includes(a.estado)} />
            </div>
            <p className="hint">Los teléfonos solo se muestran a las dos partes de este acuerdo.</p>
          </div>

          <div className="panel">
            <Historial eventos={a.historial} nombreDe={nombreDe} yoId={yo.id} />
          </div>
        </div>

        <aside className="ac-col">
          {a.codigoEntrega && a.estado !== 'cancelado' && (
            <div className="panel ac-codigo">
              <span className="eyebrow-label">Código de entrega</span>
              <b className="ac-codigo-valor">{a.codigoEntrega}</b>
              <p className="hint">Compártelo solo al momento del encuentro. Sirve para verificar que ambos están en el trato correcto.</p>
              {a.estado === 'acordado' && <ValidarCodigo acuerdoId={a.id} />}
            </div>
          )}

          {enCurso(a) && (
            <div className="panel ac-acciones">
              {a.estado === 'acordado' && (
                <>
                  <span className="eyebrow-label">Confirmación de entrega</span>
                  {otraConfirmo && <p className="ac-ok">✓ {nombreOtra} confirmó el {fechaHora(a.confirmaciones[rol === 'vendedor' ? 'comprador' : 'vendedor'])}</p>}
                  {yaConfirme
                    ? <p className="hint">Ya confirmaste. Falta la confirmación de {nombreOtra}.</p>
                    : <button type="button" className="btn btn-primary btn-block" onClick={confirmar}>Confirmar entrega</button>}
                  <p className="hint">Al confirmar ambos, el aviso pasa a vendido y se abre la calificación.</p>
                </>
              )}
              {a.estado === 'por_coordinar' && <Link className="btn btn-primary btn-block" to={RUTAS.coordinar(a.id)}>Proponer punto y horario</Link>}
              {a.estado === 'propuesta' && (
                <Link className="btn btn-primary btn-block" to={RUTAS.coordinar(a.id)}>{estado === 'recibida' ? 'Responder la propuesta' : 'Ver la propuesta'}</Link>
              )}
              {a.estado === 'acordado' && !yaConfirme && !otraConfirmo && (
                <Link className="btn btn-secondary btn-block" to={RUTAS.coordinar(a.id)}>Modificar punto y horario</Link>
              )}
              <button type="button" className="btn btn-danger-outline btn-block" onClick={() => setCancelando(true)}>Cancelar el acuerdo</button>
            </div>
          )}

          {a.estado === 'entregado' && (
            <div className="panel ac-acciones">
              <span className="eyebrow-label">Calificación</span>
              {miCalificacion
                ? <><p>Ya calificaste a {nombreOtra}.</p><Link className="btn btn-secondary btn-block" to={RUTAS.calificaciones}>Ver mis calificaciones</Link></>
                : plazoCalificar
                  ? <><p>El acuerdo se cerró el {fecha(a.entregadoEn)}. Cuéntanos cómo te fue con {nombreOtra}.</p><Link className="btn btn-primary btn-block" to={RUTAS.calificar(a.id)}>Calificar a {nombreOtra}</Link></>
                  : <p className="hint">El plazo para calificar este acuerdo venció.</p>}
            </div>
          )}
        </aside>
      </div>

      {cancelando && (
        <CancelarAcuerdoModal acuerdo={a} sinPenalidad={pendiente48} onVolver={() => setCancelando(false)} onConfirmar={cancelarAcuerdo} />
      )}
    </div>
  );
}
