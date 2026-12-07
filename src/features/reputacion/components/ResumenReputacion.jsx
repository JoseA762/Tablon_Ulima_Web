// Resumen de reputación: promedio, distribución por estrellas, acuerdos cerrados y entregas confirmadas.
import { puntaje } from '../../../utils/format';
import { Stars } from '../../../components/shared';
import { REPUTACION } from '../../../utils/constants';

export default function ResumenReputacion({ rep, compacto = false }) {
  return (
    <div className="panel rep-resumen">
      <div className="rep-promedio">
        <b>{puntaje(rep.promedio)}</b>
        <div>
          <Stars value={rep.promedio} />
          <span className="hint">{rep.total} calificacion{rep.total === 1 ? '' : 'es'} recibida{rep.total === 1 ? '' : 's'}</span>
        </div>
      </div>
      {!compacto && (
        <>
          <ul className="rep-barras">
            {[5, 4, 3, 2, 1].map(n => (
              <li key={n}>
                <span>{n}★</span>
                <progress value={rep.distribucion[n - 1]} max={Math.max(1, rep.total)} aria-label={`${rep.distribucion[n - 1]} calificaciones de ${n} estrellas`} />
                <span>{rep.distribucion[n - 1]}</span>
              </li>
            ))}
          </ul>
          <div className="rep-metricas">
            <div><b>{rep.cerrados}</b><span>acuerdos cerrados</span></div>
            <div><b>{rep.entregasConfirmadas === null ? '—' : `${rep.entregasConfirmadas} %`}</b><span>entregas confirmadas</span></div>
          </div>
          <div className={`notice ${rep.confiable ? 'notice-ok' : 'notice-neutral'}`}>
            <b>Vendedor confiable:</b> más de {REPUTACION.confiableMinCerrados} acuerdos cerrados con un promedio mayor o igual a {REPUTACION.confiableMinPromedio}.
          </div>
          <p className="hint">La reputación se calcula solo con acuerdos entregados y confirmados por ambas partes.</p>
        </>
      )}
    </div>
  );
}
