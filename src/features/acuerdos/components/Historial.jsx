// Trazabilidad del acuerdo: cada movimiento con fecha, hora y autor.
import { fechaHora } from '../../../utils/format';

export default function Historial({ eventos, nombreDe, yoId, titulo = 'Trazabilidad' }) {
  return (
    <div className="ac-historial">
      <h2>{titulo}</h2>
      <ol>
        {eventos.map((e, i) => (
          <li key={i} className={`ac-evento ac-evento-${e.tipo}`}>
            <b>{e.texto}</b>
            <span className="hint">{fechaHora(e.fecha)}{e.autorId ? ` · ${e.autorId === yoId ? 'tú' : nombreDe(e.autorId)}` : ''}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
