// Comentario de una calificación recibida (perfil público y «Recibidas»).
import { fecha, nombreCompleto } from '../../../utils/format';
import { Stars, UserAvatar } from '../../../components/shared';

export default function ComentarioRecibido({ calificacion: c, autor, mostrarRol = true }) {
  const rolAutor = c.rolDestinatario === 'vendedor' ? 'comprador' : 'vendedor';
  return (
    <article className="rep-comentario">
      <UserAvatar user={autor} size="md" />
      <div className="rep-comentario-cuerpo">
        <div className="rep-comentario-head">
          <div>
            <b>{autor ? nombreCompleto(autor) : 'Usuario del tablón'}</b>
            <p className="hint">{[autor?.carrera, mostrarRol && rolAutor, `acuerdo ${c.acuerdoId}`].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="rep-comentario-meta"><Stars value={c.puntaje} /><span className="hint">{fecha(c.creadaEn)}</span></div>
        </div>
        <p>{c.comentario || <span className="muted">Sin comentario.</span>}</p>
        {c.destacados?.length > 0 && (
          <div className="rep-destacados">{c.destacados.map(d => <span key={d} className="badge badge-neutral">{d}</span>)}</div>
        )}
      </div>
    </article>
  );
}
