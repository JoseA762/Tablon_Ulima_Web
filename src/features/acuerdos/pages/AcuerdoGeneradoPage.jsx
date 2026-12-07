// 5.1 Acuerdo generado: confirmación del trato y siguiente paso (coordinar en 48 horas).
import { Link } from 'react-router-dom';
import { useOfertas, useReputacion } from '../../../hooks/useData';
import { RUTAS } from '../../../utils/constants';
import { fecha, nombreCompleto, puntaje, soles } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import AcuerdoNoEncontrado from '../components/AcuerdoNoEncontrado';
import { useAcuerdo } from '../hooks/useAcuerdo';
import '../acuerdos.css';

const RECHAZO_AUTOMATICO = 'El vendedor aceptó otra oferta para este aviso.';

export default function AcuerdoGeneradoPage() {
  const { acuerdo: a, rol, otra, aviso } = useAcuerdo();
  const ofertas = useOfertas();
  const rep = useReputacion(otra?.id);
  if (!a) return <AcuerdoNoEncontrado />;

  const soyVendedor = rol === 'vendedor';
  const rechazadas = ofertas.filter(o => o.avisoId === a.avisoId && o.id !== a.ofertaId &&
    o.historial.some(h => h.autorId === null && h.mensaje === RECHAZO_AUTOMATICO && h.fecha >= a.creadoEn)).length;
  const foto = aviso && portada(aviso);
  const sinCoordinar = a.estado === 'por_coordinar';

  return (
    <div className="wrap ac ac-generado">
      <div className="ac-generado-head">
        <div className="ac-check" aria-hidden="true">✓</div>
        <h1>¡Trato cerrado!</h1>
        <p className="sub">
          {soyVendedor
            ? `Aceptaste la oferta de ${nombreCompleto(otra)}.`
            : `Se cerró el trato con ${nombreCompleto(otra)}.`} Ahora propongan un punto y un horario de encuentro dentro del campus.
        </p>
      </div>

      <div className="panel ac-generado-card">
        <div className="ac-generado-aviso">
          <div className="ac-foto ac-foto-lg">{foto ? <img src={foto} alt="" /> : <span aria-hidden="true">—</span>}</div>
          <div>
            <h2>{a.aviso.titulo}</h2>
            <p className="hint">{[a.aviso.categoria, a.aviso.curso, a.aviso.condicion].filter(Boolean).join(' · ')}</p>
            <p className="ac-monto"><b>{soles(a.monto)}</b> <span className="hint">monto acordado (precio pedido {soles(a.aviso.precio)})</span></p>
          </div>
        </div>
        <div className="ac-generado-cols">
          <div>
            <span className="eyebrow-label">{soyVendedor ? 'Comprador' : 'Vendedor'}</span>
            <b>{nombreCompleto(otra)}</b>
            <span className="hint">{otra?.carrera} · {puntaje(rep.promedio)} ★</span>
            {otra?.telefono && <span className="hint">{otra.telefono}</span>}
          </div>
          <div>
            <span className="eyebrow-label">Código del acuerdo</span>
            <b>{a.id}</b>
            <span className="hint">Generado el {fecha(a.creadoEn)}</span>
          </div>
          <div>
            <span className="eyebrow-label">Siguiente paso</span>
            <b>{sinCoordinar ? 'Coordinar el encuentro' : 'Revisar la coordinación'}</b>
            <span className="hint">Tienen 48 horas para acordarlo (hasta el {fecha(a.coordinarAntesDe)})</span>
          </div>
        </div>
        <div className="notice notice-info">
          {rechazadas > 0 && `${rechazadas === 1 ? 'La otra oferta de este aviso se rechazó' : `Las otras ${rechazadas} ofertas de este aviso se rechazaron`} automáticamente y `}
          {rechazadas > 0 ? 'el' : 'El'} aviso quedó reservado hasta la entrega.
        </div>
        <div className="ac-botones">
          <Link className="btn btn-primary" to={RUTAS.coordinar(a.id)}>{sinCoordinar ? 'Proponer punto y horario' : 'Ver la coordinación'}</Link>
          <Link className="btn btn-secondary" to={RUTAS.acuerdos}>Ver mis acuerdos</Link>
        </div>
      </div>
    </div>
  );
}
