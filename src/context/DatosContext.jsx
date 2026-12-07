// Carga inicial de los datos desde el API (useEffect + async/await) y actualización periódica.
// Mientras llega la primera respuesta se muestra un estado de carga; si el API no responde, un error con «Reintentar».
import { useCallback, useEffect, useState } from 'react';
import { cargarTodo } from '../services/datos';

const REFRESCO_MS = 30 * 1000; // ofertas, acuerdos y avisos de otros usuarios aparecen sin recargar la página

export function DatosProvider({ children }) {
  const [estado, setEstado] = useState('cargando'); // 'cargando' | 'listo' | 'error'
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setEstado(e => (e === 'listo' ? e : 'cargando'));
    try {
      await cargarTodo();
      setEstado('listo');
      setError('');
    } catch (err) {
      setError(err.message);
      setEstado(e => (e === 'listo' ? e : 'error'));
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  // Actualización en segundo plano mientras la pestaña está visible.
  useEffect(() => {
    if (estado !== 'listo') return undefined;
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') cargarTodo().catch(() => {});
    }, REFRESCO_MS);
    return () => clearInterval(t);
  }, [estado]);

  if (estado === 'cargando') {
    return (
      <div className="wrap empty" role="status" aria-live="polite">
        <h1>Cargando Tablón ULima…</h1>
        <p className="muted">Conectando con el servidor.</p>
      </div>
    );
  }

  if (estado === 'error') {
    return (
      <div className="wrap empty" role="alert">
        <h1>No pudimos conectar con el servidor</h1>
        <p className="muted">{error}</p>
        <button type="button" className="btn btn-primary" onClick={cargar}>Reintentar</button>
      </div>
    );
  }

  return children;
}
