// 4.1 Ofertas recibidas · 4.2 Ofertas enviadas · 4.3 estado vacío.
// Pestaña, filtro de estado, aviso y orden viven en la URL: /ofertas?tab=recibidas&estado=enviada&aviso=AV-001&orden=monto
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useAcuerdos, useAvisos, useOfertas, useReputaciones, useUsuarios } from '../../../hooks/useData';
import { esActiva } from '../../../services/ofertasService';
import { ESTADOS_OFERTA, RUTAS } from '../../../utils/constants';
import { EmptyState } from '../../../components/shared';
import GrupoRecibidas from '../components/GrupoRecibidas';
import TarjetaEnviada from '../components/TarjetaEnviada';
import ContraofertaModal from '../components/ContraofertaModal';
import { useAccionesOferta } from '../hooks/useAccionesOferta';
import '../ofertas.css';

const FILTROS = ['enviada', 'contraofertada', 'aceptada', 'rechazada', 'vencida'];
const PLURAL = { enviada: 'Enviadas', contraofertada: 'Contraofertadas', aceptada: 'Aceptadas', rechazada: 'Rechazadas', vencida: 'Vencidas' };
const ORDENES = { monto: 'Mayor monto primero', recientes: 'Más recientes primero' };

const ordenarOfertas = (lista, orden) => [...lista].sort((a, b) => (orden === 'monto'
  ? (esActiva(b) - esActiva(a)) || b.montoComprador - a.montoComprador
  : b.actualizadaEn.localeCompare(a.actualizadaEn)));

export default function OfertasPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const ofertas = useOfertas();
  const avisos = useAvisos();
  const usuarios = useUsuarios();
  const acuerdos = useAcuerdos();
  const idsReputacion = useMemo(() => ofertas.flatMap(o => [o.compradorId, o.vendedorId]), [ofertas]);
  const rep = useReputaciones(idsReputacion);
  const acciones = useAccionesOferta();
  const [contraofertando, setContraofertando] = useState(null);

  const recibidas = useMemo(() => ofertas.filter(o => o.vendedorId === user.id && o.estado !== 'retirada'), [ofertas, user.id]);
  const enviadas = useMemo(() => ofertas.filter(o => o.compradorId === user.id && o.estado !== 'retirada'), [ofertas, user.id]);

  const tab = params.get('tab') || (recibidas.length || !enviadas.length ? 'recibidas' : 'enviadas');
  const estado = params.get('estado') || 'todas';
  const avisoFiltro = params.get('aviso');
  const orden = params.get('orden') || 'monto';
  const base = tab === 'recibidas' ? recibidas : enviadas;

  const set = cambios => {
    const next = new URLSearchParams(params);
    Object.entries(cambios).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const porAviso = avisoFiltro ? base.filter(o => o.avisoId === avisoFiltro) : base;
  const conteo = useMemo(() => {
    const c = { todas: porAviso.length };
    porAviso.forEach(o => { c[o.estado] = (c[o.estado] || 0) + 1; });
    return c;
  }, [porAviso]);
  const visibles = estado === 'todas' ? porAviso : porAviso.filter(o => o.estado === estado);

  // Recibidas: un grupo por aviso; primero los que tienen ofertas por responder.
  const grupos = useMemo(() => {
    if (tab !== 'recibidas') return [];
    const mapa = new Map();
    visibles.forEach(o => {
      if (!mapa.has(o.avisoId)) mapa.set(o.avisoId, []);
      mapa.get(o.avisoId).push(o);
    });
    return [...mapa.entries()].map(([avisoId, lista]) => ({
      avisoId,
      aviso: avisos.find(a => a.id === avisoId) || null,
      snapshot: lista[0].aviso,
      ofertas: ordenarOfertas(lista, orden),
      acuerdoId: acuerdos.find(a => a.avisoId === avisoId && ['por_coordinar', 'propuesta', 'acordado'].includes(a.estado))?.id,
      pendientes: lista.filter(o => esActiva(o) && o.turno === 'vendedor').length,
      ultima: lista.reduce((m, o) => (o.actualizadaEn > m ? o.actualizadaEn : m), '')
    })).sort((a, b) => (b.pendientes > 0) - (a.pendientes > 0) || b.ultima.localeCompare(a.ultima));
  }, [tab, visibles, avisos, acuerdos, orden]);

  const enviadasOrdenadas = useMemo(
    () => [...visibles].sort((a, b) => esActiva(b) - esActiva(a) || b.actualizadaEn.localeCompare(a.actualizadaEn)),
    [visibles]
  );

  const avisoDe = id => avisos.find(a => a.id === id);
  const avisoFiltrado = avisoFiltro && (avisoDe(avisoFiltro) || base.find(o => o.avisoId === avisoFiltro)?.aviso);
  const contraAviso = contraofertando && (avisoDe(contraofertando.avisoId));

  return (
    <div className="wrap of">
      <div className="page-header">
        <h1>Ofertas</h1>
        <div className="seg-tabs of-tabs" role="tablist" aria-label="Bandejas de ofertas">
          {[['recibidas', recibidas.length], ['enviadas', enviadas.length]].map(([k, n]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} className={`chip${tab === k ? ' active' : ''}`}
              onClick={() => set({ tab: k, estado: '', aviso: '' })}>
              {k === 'recibidas' ? 'Recibidas' : 'Enviadas'} · {n}
            </button>
          ))}
        </div>
      </div>

      <div className="of-barra">
        <div className="seg-tabs" role="tablist" aria-label="Filtrar por estado">
          <button type="button" className={`chip${estado === 'todas' ? ' active' : ''}`} onClick={() => set({ estado: '' })}>Todas · {conteo.todas}</button>
          {FILTROS.filter(k => k !== 'vencida' || conteo.vencida).map(k => (
            <button key={k} type="button" className={`chip${estado === k ? ' active' : ''}`} onClick={() => set({ estado: k })}>
              {PLURAL[k]} · {conteo[k] || 0}
            </button>
          ))}
        </div>
        {tab === 'recibidas' && base.length > 0 && (
          <label className="of-orden">
            Ordenar ofertas
            <select value={orden} onChange={e => set({ orden: e.target.value === 'monto' ? '' : e.target.value })}>
              {Object.entries(ORDENES).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        )}
      </div>
      {tab === 'recibidas' && base.length > 0 && <p className="hint of-nota">Agrupadas por aviso · mejor oferta destacada</p>}

      {avisoFiltrado && (
        <div className="of-filtro-aviso">
          <span className="of-chip">Aviso: {avisoFiltrado.titulo}
            <button type="button" aria-label="Quitar filtro de aviso" onClick={() => set({ aviso: '' })}>✕</button>
          </span>
        </div>
      )}

      {base.length === 0 && (tab === 'enviadas' ? (
        <EmptyState icon="fa-regular fa-paper-plane" title="No has enviado ofertas"
          text="Cuando encuentres algo que te sirva, envía tu monto y el vendedor podrá aceptarlo, rechazarlo o proponerte otro precio.">
          <Link className="btn btn-primary" to={RUTAS.catalogo}>Explorar catálogo</Link>
        </EmptyState>
      ) : (
        <EmptyState icon="fa-regular fa-envelope-open" title="Todavía no recibes ofertas"
          text="Cuando alguien oferte por uno de tus avisos, aparecerá aquí agrupado por aviso.">
          <Link className="btn btn-primary" to={RUTAS.misPublicaciones}>Ver mis publicaciones</Link>
        </EmptyState>
      ))}

      {base.length > 0 && visibles.length === 0 && (
        <EmptyState compact icon="fa-solid fa-filter" title={`No hay ofertas ${ESTADOS_OFERTA[estado]?.label.toLowerCase() || ''}s`}
          text="Prueba con otro estado.">
          <button type="button" className="btn btn-secondary" onClick={() => set({ estado: '', aviso: '' })}>Ver todas</button>
        </EmptyState>
      )}

      {tab === 'recibidas' && (
        <div className="of-lista">
          {grupos.map(g => (
            <GrupoRecibidas key={g.avisoId} aviso={g.aviso} snapshot={g.snapshot} ofertas={g.ofertas} usuarios={usuarios} rep={rep}
              acuerdoId={g.acuerdoId} acciones={acciones} onContraofertar={setContraofertando} />
          ))}
        </div>
      )}

      {tab === 'enviadas' && visibles.length > 0 && (
        <>
          <div className="of-lista">
            {enviadasOrdenadas.map(o => (
              <TarjetaEnviada key={o.id} oferta={o} aviso={avisoDe(o.avisoId)} vendedor={usuarios.find(u => u.id === o.vendedorId)}
                rep={rep(o.vendedorId)} acciones={acciones} onProponer={setContraofertando} />
            ))}
          </div>
          <div className="notice notice-neutral of-reglas">
            <b>Reglas de la negociación.</b> Una sola oferta activa por aviso. Solo puedes retirar tu oferta mientras el vendedor no haya respondido.
            Toda oferta sin respuesta vence a los 7 días.
          </div>
        </>
      )}

      {contraofertando && contraAviso && (
        <ContraofertaModal oferta={contraofertando} aviso={contraAviso}
          rep={rep(contraofertando.vendedorId === user.id ? contraofertando.compradorId : contraofertando.vendedorId)}
          onClose={() => setContraofertando(null)} />
      )}
    </div>
  );
}
