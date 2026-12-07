// El COMPRADOR cierra el acuerdo ingresando el código de entrega que le muestra el vendedor en el encuentro.
// Es la única confirmación del acuerdo: el servidor compara el código y, si coincide, cierra y marca el aviso como vendido.
import { useState } from 'react';
import { confirmarEntrega } from '../../../services/acuerdosService';

export default function CerrarConCodigo({ acuerdoId, compradorId, onCerrado, onError }) {
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cerrar = async e => {
    e.preventDefault();
    if (!codigo.trim()) { setError('Ingresa el código que te muestre el vendedor.'); return; }
    setEnviando(true);
    try {
      const acuerdo = await confirmarEntrega(acuerdoId, compradorId, codigo);
      onCerrado?.(acuerdo);
    } catch (err) {
      if (err.errores?.codigo) setError(err.errores.codigo); // error junto al campo
      else onError?.(err);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className="ac-validar" onSubmit={cerrar} noValidate>
      <label htmlFor="ac-codigo" className="eyebrow-label">Código de entrega</label>
      <div className="ac-validar-fila">
        <input id="ac-codigo" placeholder="Ej. 4L9-KT2" maxLength={9} value={codigo} autoComplete="off"
          aria-invalid={Boolean(error)} aria-describedby={error ? 'ac-codigo-error' : undefined}
          onChange={e => { setCodigo(e.target.value.toUpperCase()); setError(''); }} />
        <button type="submit" className="btn btn-primary btn-sm" disabled={!codigo.trim() || enviando}>
          {enviando ? 'Validando…' : 'Cerrar acuerdo'}
        </button>
      </div>
      {error && <span id="ac-codigo-error" className="error-msg" role="alert">{error}</span>}
    </form>
  );
}
