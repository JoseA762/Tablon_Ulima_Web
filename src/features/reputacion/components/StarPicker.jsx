// Selector de estrellas accesible (radiogroup): clic, flechas del teclado y texto «5 de 5 — Excelente».
import { useState } from 'react';
import { TEXTOS_PUNTAJE } from '../../../utils/constants';

export default function StarPicker({ value, onChange, error }) {
  const [hover, setHover] = useState(0);
  const mostrado = hover || value;

  const teclado = e => {
    if (['ArrowRight', 'ArrowUp'].includes(e.key)) { e.preventDefault(); onChange(Math.min(5, (value || 0) + 1)); }
    if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { e.preventDefault(); onChange(Math.max(1, (value || 2) - 1)); }
  };

  return (
    <div className="rep-picker">
      <div className={`rep-picker-estrellas${error ? ' is-invalid' : ''}`} role="radiogroup" aria-label="Tu puntaje" onKeyDown={teclado} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} de 5 — ${TEXTOS_PUNTAJE[n - 1]}`}
            tabIndex={value ? (value === n ? 0 : -1) : (n === 1 ? 0 : -1)}
            className={`rep-estrella${n <= mostrado ? ' on' : ''}`} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)}>★</button>
        ))}
      </div>
      <span className={mostrado ? 'rep-picker-texto' : 'hint'}>
        {mostrado ? `${mostrado} de 5 — ${TEXTOS_PUNTAJE[mostrado - 1]}` : 'Sin puntaje (obligatorio)'}
      </span>
      {error && <span className="error-msg">{error}</span>}
    </div>
  );
}
