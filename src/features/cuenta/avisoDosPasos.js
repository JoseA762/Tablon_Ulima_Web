// HU-1 · Marca del aviso «Autenticación en dos pasos» que aparece después de iniciar sesión.
// Vive en la caché en memoria (el aviso reacciona al instante) y en sessionStorage (sigue visible si se recarga la página).
import { session, useStored, write } from '../../services/storage';

const CLAVE = 'tablon_aviso_2fa';

write(CLAVE, session.get(CLAVE, null)); // al abrir la app se recupera la marca de esta pestaña

// Se llama al completar el inicio de sesión de una cuenta sin verificación en dos pasos.
export function pedirAvisoDosPasos(userId) {
  session.set(CLAVE, userId);
  write(CLAVE, userId);
}

export function descartarAvisoDosPasos() {
  session.remove(CLAVE);
  write(CLAVE, null);
}

// Id de la cuenta que debe ver el aviso, o null.
export const useAvisoDosPasos = () => useStored(CLAVE, null);
