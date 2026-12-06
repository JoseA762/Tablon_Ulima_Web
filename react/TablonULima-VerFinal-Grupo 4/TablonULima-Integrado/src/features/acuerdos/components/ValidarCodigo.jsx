// Validación del código de entrega en el encuentro: compara lo que dicta la otra parte con el código del acuerdo.
import { useState } from 'react';
import { validarCodigo } from '../../../services/acuerdosService';

export default function ValidarCodigo({ acuerdoId }) {
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState(null); // null | true | false

  const validar = e => {
    e.preventDefault();
    if (!codigo.trim()) return;
    setResultado(validarCodigo(acuerdoId, codigo));
  };

  return (
    <form className="ac-validar" onSubmit={validar} noValidate>
      <label htmlFor="ac-codigo" className="eyebrow-label">Validar el código que te dicten</label>
      <div className="ac-validar-fila">
        <input id="ac-codigo" placeholder="Ej. 4L9-KT2" maxLength={9} value={codigo} autoComplete="off"
          onChange={e => { setCodigo(e.target.value.toUpperCase()); setResultado(null); }} />
        <button type="submit" className="btn btn-secondary btn-sm" disabled={!codigo.trim()}>Validar código</button>
      </div>
      {resultado === true && <span className="ac-validar-ok" role="status">✓ El código coincide: es el mismo trato.</span>}
      {resultado === false && <span className="error-msg" role="alert">El código no coincide. No entregues ni pagues hasta verificarlo.</span>}
    </form>
  );
}
