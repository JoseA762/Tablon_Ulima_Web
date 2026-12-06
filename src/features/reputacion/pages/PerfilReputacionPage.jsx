// 6.2 Perfil público con reputación: resumen, distribución y comentarios recibidos con filtro por puntaje.
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useCalificaciones, useReputacion, useUsuarios } from '../../../hooks/useData';
import { RUTAS } from '../../../utils/constants';
import { mesAnio, nombreCompleto } from '../../../utils/format';
import { EmptyState, UserAvatar } from '../../../components/shared';
import ResumenReputacion from '../components/ResumenReputacion';
import ComentarioRecibido from '../components/ComentarioRecibido';
import '../reputacion.css';

const POR_PAGINA = 5;
const FILTROS = [
  ['todos', 'Todos', () => true],
  ['5', '5★', c => c.puntaje === 5],
  ['4', '4★', c => c.puntaje === 4],
  ['3', '3 ★ o menos', c => c.puntaje <= 3]
];

export default function PerfilReputacionPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const usuarios = useUsuarios();
  const calificaciones = useCalificaciones();
  const rep = useReputacion(id);
  const [filtro, setFiltro] = useState('todos');
  const [cantidad, setCantidad] = useState(POR_PAGINA);
  const perfil = usuarios.find(u => u.id === id && u.rol === 'USUARIO');

  const recibidas = useMemo(
    () => calificaciones.filter(c => c.destinatarioId === id).sort((a, b) => b.creadaEn.localeCompare(a.creadaEn)),
    [calificaciones, id]
  );

  if (!perfil || perfil.bloqueado) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-regular fa-user" title="No encontramos este perfil" text="El usuario no existe o su cuenta no está disponible.">
          <Link className="btn btn-primary" to={RUTAS.catalogo}>Explorar catálogo</Link>
        </EmptyState>
      </div>
    );
  }

  // Los conteos usan todas las calificaciones (incluidas las anteriores a este registro, que no tienen comentario).
  const conteo = { todos: rep.total, 5: rep.distribucion[4], 4: rep.distribucion[3], 3: rep.distribucion[0] + rep.distribucion[1] + rep.distribucion[2] };
  const fn = FILTROS.find(f => f[0] === filtro)[2];
  const filtradas = recibidas.filter(fn);
  const visibles = filtradas.slice(0, cantidad);
  const sinComentario = conteo[filtro] - filtradas.length;
  const esYo = user?.id === perfil.id;

  return (
    <div className="wrap rep">
      <div className="panel rep-perfil-head">
        <UserAvatar user={perfil} size="xl" />
        <div className="rep-perfil-datos">
          <div className="rep-perfil-nombre">
            <h1>{nombreCompleto(perfil)}</h1>
            {rep.confiable && <span className="badge badge-ok">Vendedor confiable</span>}
          </div>
          <p className="muted">{perfil.carrera} · {perfil.ciclo?.toLowerCase()} ciclo · en el tablón desde {mesAnio(perfil.creadoEn)}</p>
          <Link className="btn-link" to={RUTAS.vendedor(perfil.id)}>Ver sus avisos publicados</Link>
        </div>
        {!esYo && user && (
          <button type="button" className="btn-link rep-reportar" onClick={() => showToast('Los reportes pertenecen a la HU-7 (fuera del alcance de esta entrega).', 'info')}>
            Reportar usuario
          </button>
        )}
      </div>

      <div className="rep-perfil-grid">
        <ResumenReputacion rep={rep} />
        <section className="panel rep-comentarios">
          <div className="rep-comentarios-head">
            <h2>Comentarios recibidos</h2>
            <div className="seg-tabs" role="tablist" aria-label="Filtrar por puntaje">
              <span className="hint">Filtrar por puntaje</span>
              {FILTROS.map(([k, label]) => (
                <button key={k} type="button" role="tab" aria-selected={filtro === k} className={`chip${filtro === k ? ' active' : ''}`}
                  onClick={() => { setFiltro(k); setCantidad(POR_PAGINA); }}>
                  {label} · {conteo[k]}
                </button>
              ))}
            </div>
          </div>
          {visibles.length === 0 ? (
            <p className="muted">{conteo[filtro] ? 'Estas calificaciones son anteriores al registro y no tienen comentario.' : 'Todavía no hay calificaciones con este puntaje.'}</p>
          ) : (
            <div className="rep-lista">
              {visibles.map(c => <ComentarioRecibido key={c.id} calificacion={c} autor={usuarios.find(u => u.id === c.autorId)} />)}
            </div>
          )}
          {filtradas.length > cantidad && (
            <button type="button" className="btn btn-secondary" onClick={() => setCantidad(n => n + POR_PAGINA)}>
              Ver {Math.min(POR_PAGINA, filtradas.length - cantidad)} calificaciones más
            </button>
          )}
          {filtradas.length <= cantidad && sinComentario > 0 && visibles.length > 0 && (
            <p className="hint">{sinComentario} calificacion{sinComentario === 1 ? '' : 'es'} anterior{sinComentario === 1 ? '' : 'es'} al registro no tiene{sinComentario === 1 ? '' : 'n'} comentario.</p>
          )}
        </section>
      </div>
    </div>
  );
}
