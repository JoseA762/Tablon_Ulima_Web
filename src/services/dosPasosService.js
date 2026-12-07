// Verificación en dos pasos (TOTP) de la cuenta en sesión. Todo el acceso HTTP vive aquí.
import http from '../api/http';
import { refrescar } from './datos';

// → { secreto, otpauthUrl, qr } (qr = data URL PNG). 409 si ya está activa.
export const configurarDosPasos = () => http.post('/usuarios/me/2fa/configuracion');

// → { codigosRespaldo: [...] } (se muestran una sola vez). Actualiza «dosPasos» del usuario en sesión.
export async function activarDosPasos(codigo) {
  const data = await http.post('/usuarios/me/2fa/activacion', { codigo });
  await refrescar('yo');
  return data;
}

export async function desactivarDosPasos(password, codigo) {
  await http.delete('/usuarios/me/2fa', { password, codigo });
  await refrescar('yo');
}
