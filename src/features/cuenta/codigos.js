// Utilidades de códigos de verificación (TOTP de 6 dígitos y códigos de respaldo XXXX-XXXX).
export function limpiarCodigo(valor, respaldo = false) {
  if (!respaldo) return valor.replace(/\D/g, '').slice(0, 6);
  const limpio = valor.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return limpio.length > 4 ? `${limpio.slice(0, 4)}-${limpio.slice(4)}` : limpio;
}

export function validarCodigo(valor, respaldo = false) {
  if (!valor.trim()) return 'Ingresa el código.';
  if (respaldo) return /^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(valor) ? '' : 'El código de respaldo tiene el formato XXXX-XXXX.';
  return /^\d{6}$/.test(valor) ? '' : 'El código tiene 6 dígitos.';
}
