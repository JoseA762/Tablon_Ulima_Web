// 4.4 Hilo de negociación: historial de montos y mensajes, resumen y acciones según el rol.
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useAvisos, useOfertas, useReputaciones, useUsuarios } from '../../../hooks/useData';
import { minimoDe } from '../../../services/avisosService';
import { esActiva } from '../../../services/ofertasService';
import { RUTAS } from '../../../utils/constants';
import { fecha, fechaHora, nombreCompleto, puntaje, soles } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import { Breadcrumb, EmptyState, StatusBadge, UserAvatar } from '../../../components/shared';
import ContraofertaModal from '../components/ContraofertaModal';
import { useAccionesOferta } from '../hooks/useAccionesOferta';
import { estadoHilo, vendedorRespondio } from '../textos';
import '../ofertas.css';

const ETIQUETA = { oferta: 'Oferta enviada', contraoferta: 'Contraoferta', aceptada: 'Aceptada', rechazada: 'Rechazada', retirada: 'Retirada', vencida: 'Vencida' };

export default function HiloPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const ofertas = useOfertas();
  const avisos = useAvisos();
  const usuarios = useUsuarios();
  const acciones = useAccionesOferta();
  const [contraofertando, setContraofertando] = useState(false);
  const o = ofertas.find(x => x.id === id);
  const rep = useReputaciones(o ? [o.compradorId, o.vendedorId] : []);

  if (!o || (o.compradorId !== user.id && o.vendedorId !== user.id)) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-regular fa-comments" title="No encontramos esta negociación" text="El enlace es incorrecto o no participas en ella.">
          <Link className="btn btn-primary" to={RUTAS.ofertas}>Ir a mis ofertas</Link>
        </EmptyState>
      </div>
    );
  }

  const soyVendedor = o.vendedorId === user.id;
  const aviso = avisos.find(a => a.id === o.avisoId);
  const datosAviso = aviso || o.aviso || {};
  const minimo = aviso ? minimoDe(aviso) : o.aviso?.minimo;
  const otraId = soyVendedor ? o.compradorId : o.vendedorId;
  const otra = usuarios.find(u => u.id === otraId);
  const repOtra = rep(otraId);
  const nombreOtra = otra?.nombres.split(' ')[0] || 'la otra parte';
  const activa = esActiva(o);
  const foto = aviso && portada(aviso);
  const ultimaComprador = [...o.historial].reverse().find(h => h.autorId === o.compradorId && h.monto)?.monto;
  const vigenteVendedor = o.montoVendedor;
  const miTurno = activa && o.turno === (soyVendedor ? 'vendedor' : 'comprador');
  const avisoDisponible = aviso?.estado === 'publicado';

  const autor = h => {
    if (h.autorId === null) return null;
    if (h.autorId === user.id) return { yo: true, nombre: `Tú (${soyVendedor ? 'vendedor' : 'comprador'})`, user };
    return { yo: false, nombre: nombreCompleto(usuarios.find(u => u.id === h.autorId)).split(' ').slice(0, 2).join(' '), user: usuarios.find(u => u.id === h.autorId) };
  };

  const detalleMonto = (h, i) => {
    if (h.tipo === 'oferta') return `sobre ${soles(datosAviso.precio)} pedidos`;
    if (h.tipo === 'contraoferta') {
      const previo = [...o.historial.slice(0, i)].reverse().find(x => x.monto && x.autorId !== h.autorId);
      return h.autorId === o.compradorId ? 'propuesta del comprador' : previo ? `frente a ${soles(previo.monto)} del comprador` : '';
    }
    if (h.tipo === 'aceptada') return 'monto acordado';
    return '';
  };

  return (
    <div className="wrap of">
      <Breadcrumb items={[
        { label: soyVendedor ? 'Ofertas recibidas' : 'Ofertas enviadas', to: soyVendedor ? RUTAS.ofertasRecibidas : RUTAS.ofertasEnviadas },
        { label: datosAviso.titulo || 'Aviso', to: aviso ? RUTAS.aviso(aviso.id) : undefined },
        { label: nombreCompleto(otra) }
      ]} />
      <div className="of-hilo-head">
        <div>
          <h1>Negociación con {nombreCompleto(otra)}</h1>
          <p className="sub">Iniciada el {fecha(o.creadaEn)} · {o.historial.length} movimiento{o.historial.length === 1 ? '' : 's'}</p>
        </div>
        <StatusBadge tipo="oferta" estado={o.estado}>{estadoHilo(o, soyVendedor)}</StatusBadge>
      </div>

      <div className="of-hilo-grid">
        <section className="panel">
          <ol className="of-timeline">
            {o.historial.map((h, i) => {
              const a = autor(h);
              if (!a) return <li key={i} className="of-evento-sistema">{fechaHora(h.fecha)} · {h.mensaje}</li>;
              return (
                <li key={i} className={`of-mensaje${a.yo ? ' is-mio' : ''}`}>
                  <UserAvatar user={a.user} size="sm" />
                  <div className="of-burbuja">
                    <div className="of-burbuja-head"><b>{a.nombre}</b><span>{ETIQUETA[h.tipo]}</span><span className="hint">{fechaHora(h.fecha)}</span></div>
                    {h.monto && <p className="of-burbuja-monto"><b>{soles(h.monto)}</b> <span className="hint">{detalleMonto(h, i)}</span></p>}
                    {h.mensaje && <p className="of-burbuja-texto">«{h.mensaje}»</p>}
                  </div>
                </li>
              );
            })}
          </ol>

          {activa && (
            <div className="of-estado-actual">
              <span className="eyebrow-label">Estado actual</span>
              <p>
                {o.turno === 'comprador' && o.montoVendedor
                  ? <><b>{soles(o.montoVendedor)}</b> {soyVendedor ? `esperando respuesta de ${nombreOtra}` : 'propuesta del vendedor: te toca responder'}</>
                  : <><b>{soles(o.montoComprador)}</b> {soyVendedor ? 'te toca responder' : `esperando respuesta de ${nombreOtra}`}</>}
              </p>
              <p className="hint">{o.estado === 'contraofertada' ? 'La contraoferta' : 'La oferta'} vence el {fecha(o.venceEn)} si nadie responde.</p>
            </div>
          )}

          <div className="of-acciones-hilo">
            {activa && avisoDisponible && (
              <>
                <p className="hint">
                  {miTurno ? 'Te toca responder.' : `Acciones disponibles como ${soyVendedor ? 'vendedor' : 'comprador'} mientras la propuesta esté vigente.`}
                </p>
                <div className="of-fila-acciones">
                  {soyVendedor && <button type="button" className="btn btn-primary" onClick={() => acciones.aceptar(o)}>Aceptar {soles(o.montoComprador)}</button>}
                  {!soyVendedor && o.montoVendedor && <button type="button" className="btn btn-primary" onClick={() => acciones.aceptar(o)}>Aceptar {soles(o.montoVendedor)}</button>}
                  {(soyVendedor || o.montoVendedor) && (
                    <button type="button" className="btn btn-secondary" onClick={() => setContraofertando(true)}>
                      {soyVendedor ? (o.montoVendedor ? 'Nueva contraoferta' : 'Contraofertar') : 'Proponer otro monto'}
                    </button>
                  )}
                  {!soyVendedor && !vendedorRespondio(o) && <button type="button" className="btn btn-secondary" onClick={() => acciones.retirar(o)}>Retirar oferta</button>}
                  {(soyVendedor || o.montoVendedor) && <button type="button" className="btn btn-danger-outline" onClick={() => acciones.rechazar(o)}>Rechazar</button>}
                </div>
              </>
            )}
            {activa && !avisoDisponible && <div className="notice notice-warn">El aviso ya no está disponible para negociar.</div>}
            {o.estado === 'aceptada' && o.acuerdoId && <Link className="btn btn-primary" to={RUTAS.acuerdo(o.acuerdoId)}>Ir al acuerdo {o.acuerdoId}</Link>}
            {!activa && o.estado !== 'aceptada' && !soyVendedor && avisoDisponible && (
              <Link className="btn btn-secondary" to={RUTAS.aviso(o.avisoId)}>Volver al aviso para enviar otra oferta</Link>
            )}
          </div>
        </section>

        <aside className="of-hilo-side">
          <div className="panel of-side-card">
            <span className="eyebrow-label">Aviso en negociación</span>
            <div className="of-side-aviso">
              <div className="of-grupo-foto">{foto ? <img src={foto} alt="" /> : <span aria-hidden="true">—</span>}</div>
              <div>
                <b>{datosAviso.titulo}</b>
                <p className="hint">{soles(datosAviso.precio)}{minimo ? ` · mínimo aceptado ${soles(minimo)}` : ''}</p>
                {aviso ? <StatusBadge tipo="aviso" estado={aviso.estado} /> : <span className="badge badge-neutral">Eliminado</span>}
              </div>
            </div>
          </div>
          <div className="panel of-side-card">
            <span className="eyebrow-label">Contraparte</span>
            <div className="of-side-persona">
              <UserAvatar user={otra} size="md" />
              <div>
                <b>{nombreCompleto(otra)}</b>
                <p className="hint">{otra?.carrera} · {otra?.ciclo?.toLowerCase()} ciclo · {puntaje(repOtra.promedio)} ★ · {repOtra.cerrados} acuerdos</p>
              </div>
            </div>
            <Link className="btn-link" to={RUTAS.perfil(otraId)}>Ver perfil público</Link>
          </div>
          <div className="panel of-side-card">
            <span className="eyebrow-label">Resumen de montos</span>
            <dl className="of-modal-filas">
              <div><dt>Precio pedido</dt><dd>{soles(datosAviso.precio)}</dd></div>
              <div><dt>Primera oferta</dt><dd>{soles(o.historial[0].monto)}</dd></div>
              <div><dt>Última del comprador</dt><dd>{soles(ultimaComprador)}</dd></div>
              {vigenteVendedor && <div><dt>{soyVendedor ? 'Tu contraoferta vigente' : 'Contraoferta del vendedor'}</dt><dd>{soles(vigenteVendedor)}</dd></div>}
              {o.montoFinal && <div className="is-final"><dt>Monto acordado</dt><dd>{soles(o.montoFinal)}</dd></div>}
            </dl>
          </div>
        </aside>
      </div>

      {contraofertando && aviso && (
        <ContraofertaModal oferta={o} aviso={aviso} rep={repOtra} onClose={() => setContraofertando(false)} />
      )}
    </div>
  );
}
