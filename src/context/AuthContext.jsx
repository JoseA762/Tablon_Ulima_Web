// Sesión compartida por toda la app (contrato). Mantiene la API original:
// { user, isAuthenticated, login, logout, register, updateProfile, changePassword, resetPassword }.
// 2.ª entrega: las acciones llaman al API (JWT) y devuelven promesas; el usuario en sesión viene de /api/usuarios/me.
import { createContext, useContext } from 'react';
import {
  cambiarPassword, clearSession, createUser, iniciarSesion, recuperarPassword, updateUser, verificarDosPasos
} from '../services/userService';
import { STORAGE_KEYS as K } from '../services/keys';
import { useStored } from '../services/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const yo = useStored(K.yo, null);
  const user = yo && !yo.bloqueado ? yo : null;

  // opciones.recordar: true = la sesión sobrevive al cierre del navegador.
  // Devuelve { ok, user } o { ok: false, reason: 'credenciales' | 'bloqueo' | 'bloqueado' | 'red', message, restantes? }.
  const login = async (email, password, opciones = {}) => {
    try {
      const u = await iniciarSesion(email, password, opciones.recordar !== false);
      if (u.requiere2fa) return { ok: true, requiere2fa: true, desafio: u.desafio }; // sin token todavía
      return { ok: true, user: u };
    } catch (err) {
      return {
        ok: false,
        reason: err.reason || (err.status ? 'credenciales' : 'red'),
        message: err.message,
        restantes: err.restantes,
        minutos: err.minutos
      };
    }
  };

  // Segundo paso del inicio de sesión. Devuelve { ok, user } o { ok: false, reason: 'codigo' | 'bloqueo' | 'vencido' | 'red', message, restantes?, minutos? }.
  const verifyTwoFactor = async (desafio, codigo, opciones = {}) => {
    try {
      const u = await verificarDosPasos(desafio, codigo, opciones.recordar !== false);
      return { ok: true, user: u };
    } catch (err) {
      const reason = !err.status ? 'red' : err.status === 423 ? 'bloqueo' : err.restantes !== undefined ? 'codigo' : 'vencido';
      return { ok: false, reason, message: err.message, restantes: err.restantes, minutos: err.minutos };
    }
  };

  const logout = () => clearSession();

  const register = data => createUser(data);

  // patch: campos a modificar del usuario en sesión (datos personales, foto, verificación…)
  const updateProfile = patch => updateUser(patch);

  const changePassword = async (current, nueva) => {
    try {
      await cambiarPassword(current, nueva);
      return { ok: true };
    } catch (err) {
      const field = err.errores?.current ? 'current' : 'nueva';
      return { ok: false, field, message: err.errores?.[field] || err.message };
    }
  };

  // Recuperación: mensaje neutro, no revela si la cuenta existe.
  const resetPassword = (email, nueva) => recuperarPassword(email, nueva);

  const value = { user, isAuthenticated: !!user, login, verifyTwoFactor, logout, register, updateProfile, changePassword, resetPassword };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
