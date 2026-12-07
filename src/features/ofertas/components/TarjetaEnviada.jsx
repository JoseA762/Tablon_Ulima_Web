// 4.2 Oferta enviada (vista del comprador).
import { Link } from 'react-router-dom';
import { RUTAS } from '../../../utils/constants';
import { nombreCompleto, puntaje, soles } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import { StatusBadge } from '../../../components/shared';
import { esActiva } from '../../../services/ofertasService';
import { cuandoEnviada, vendedorRespondio } from '../textos';

export default function TarjetaEnviada({ oferta: o, aviso, vendedor, rep, acciones, onProponer }) {
  const titulo = aviso?.titulo || o.aviso?.titulo || 'Aviso eliminado';
  const precio = aviso?.precio ?? o.aviso?.precio;
  const foto = aviso && portada(aviso);
  const contra = o.estado === 'contraofertada' && o.turno === 'comprador';
  const puedeRetirar = esActiva(o) && !vendedorRespondio(o);

  return (
    <article className={`panel of-enviada${esActiva(o) ? '' : ' is-cerrada'}`}>
      <div className="of-grupo-foto">{foto ? <img src={foto} alt="" /> : <span aria-hidden="true">—</span>}</div>
      <div className="of-enviada-datos">
        {aviso ? <Link to={RUTAS.aviso(aviso.id)}><h2>{titulo}</h2></Link> : <h2>{titulo}</h2>}
        <p className="hint">
          Vendedor: {nombreCompleto(vendedor)}{rep.promedio !== null ? ` · ${puntaje(rep.promedio)} ★` : ''} · {cuandoEnviada(o)}
        </p>
      </div>
      <div className="of-fila-monto">
        <b>{soles(o.montoComprador)}</b>
        <span className="hint">{contra ? `contraoferta ${soles(o.montoVendedor)}` : `precio pedido ${soles(precio)}`}</span>
      </div>
      <StatusBadge tipo="oferta" estado={o.estado} />
      <div className="of-fila-acciones">
        {contra && <Link className="btn btn-primary btn-sm" to={RUTAS.hilo(o.id)}>Responder</Link>}
        {contra && <button type="button" className="btn btn-secondary btn-sm" onClick={() => onProponer(o)}>Proponer otro monto</button>}
        {o.estado === 'aceptada' && o.acuerdoId && <Link className="btn btn-primary btn-sm" to={RUTAS.acuerdo(o.acuerdoId)}>Ir al acuerdo</Link>}
        {!contra && o.estado !== 'aceptada' && <Link className="btn btn-secondary btn-sm" to={RUTAS.hilo(o.id)}>Ver hilo</Link>}
        {puedeRetirar && <button type="button" className="btn btn-secondary btn-sm" onClick={() => acciones.retirar(o)}>Retirar</button>}
      </div>
    </article>
  );
}
