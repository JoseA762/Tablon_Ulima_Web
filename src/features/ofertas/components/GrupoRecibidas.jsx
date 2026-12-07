// 4.1 Ofertas recibidas agrupadas por aviso, con la mejor oferta activa destacada.
import { Link } from 'react-router-dom';
import { RUTAS } from '../../../utils/constants';
import { nombreCompleto, puntaje, soles } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import { StatusBadge, UserAvatar } from '../../../components/shared';
import { minimoDe } from '../../../services/avisosService';
import { esActiva } from '../../../services/ofertasService';
import { detalleRecibida } from '../textos';

export default function GrupoRecibidas({ aviso, snapshot, ofertas, usuarios, rep, acuerdoId, acciones, onContraofertar }) {
  const datos = aviso || snapshot;
  const minimo = aviso ? minimoDe(aviso) : snapshot?.minimo;
  const activas = ofertas.filter(esActiva);
  const mejor = activas.reduce((m, o) => (!m || o.montoComprador > m.montoComprador ? o : m), null);
  const foto = aviso && portada(aviso);
  const total = ofertas.length;

  return (
    <section className="panel of-grupo">
      <header className="of-grupo-head">
        <div className="of-grupo-foto">{foto ? <img src={foto} alt="" /> : <span aria-hidden="true">—</span>}</div>
        <div className="of-grupo-titulo">
          {aviso ? <Link to={RUTAS.aviso(aviso.id)}><h2>{datos.titulo}</h2></Link> : <h2>{datos?.titulo || 'Aviso eliminado'}</h2>}
          <p className="hint">
            Precio pedido {soles(datos?.precio)}{minimo ? ` · mínimo aceptado ${soles(minimo)}` : ''} · {total} oferta{total === 1 ? '' : 's'}
          </p>
        </div>
        {acuerdoId ? (
          <Link className="badge badge-ok" to={RUTAS.acuerdo(acuerdoId)}>Acuerdo {acuerdoId} generado</Link>
        ) : mejor && (
          <div className="of-mejor"><span className="eyebrow-label">Mejor oferta</span><b>{soles(mejor.montoComprador)}</b></div>
        )}
      </header>
      <ul className="of-filas">
        {ofertas.map(o => {
          const comprador = usuarios.find(u => u.id === o.compradorId);
          const r = rep(o.compradorId);
          const turnoMio = esActiva(o) && o.turno === 'vendedor';
          return (
            <li key={o.id} className={`of-fila${o === mejor ? ' is-mejor' : ''}${esActiva(o) ? '' : ' is-cerrada'}`}>
              <UserAvatar user={comprador} size="md" />
              <div className="of-fila-datos">
                <b>{nombreCompleto(comprador)}</b>
                <span className="hint"> · {comprador?.carrera} · {puntaje(r.promedio)} ★</span>
                <p className="of-fila-detalle">{detalleRecibida(o, minimo)}</p>
              </div>
              <div className="of-fila-monto">
                <b>{soles(o.montoComprador)}</b>
                {o === mejor && <span className="of-mejor-tag">Mejor oferta</span>}
              </div>
              <StatusBadge tipo="oferta" estado={o.estado} />
              <div className="of-fila-acciones">
                {turnoMio && <button type="button" className="btn btn-primary btn-sm" onClick={() => acciones.aceptar(o)}>Aceptar</button>}
                {turnoMio && <button type="button" className="btn btn-secondary btn-sm" onClick={() => onContraofertar(o)}>Contraofertar</button>}
                {o.estado === 'aceptada' && o.acuerdoId && <Link className="btn btn-primary btn-sm" to={RUTAS.acuerdo(o.acuerdoId)}>Ir al acuerdo</Link>}
                {!turnoMio && o.estado !== 'aceptada' && <Link className="btn btn-secondary btn-sm" to={RUTAS.hilo(o.id)}>Ver hilo</Link>}
                {turnoMio && <Link className="btn-link" to={RUTAS.hilo(o.id)}>Ver hilo</Link>}
                {esActiva(o) && <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => acciones.rechazar(o)}>Rechazar</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
