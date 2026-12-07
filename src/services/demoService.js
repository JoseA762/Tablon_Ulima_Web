// Reinicio de los datos de demostración: se lo pide al API (la semilla vive en el servidor, no en el cliente).
// Solo se ofrece en pantalla si VITE_PERMITIR_DEMO=true.
import http from '../api/http';
import { clearToken } from '../api/http';
import { cargarTodo } from './datos';

export async function restablecerDemo() {
  await http.post('/demo/restablecer');
  clearToken(); // las cuentas vuelven a su estado inicial
  await cargarTodo();
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('tablon:auth-changed'));
}
