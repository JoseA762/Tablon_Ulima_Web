// Caché de datos en memoria + almacenamiento del navegador (2.ª entrega).
// Las colecciones (avisos, ofertas, acuerdos…) llegan del API REST y viven solo en memoria:
// read/write/update/useStored trabajan sobre esta caché y las vistas se vuelven a renderizar al cambiar.
// localStorage/sessionStorage quedan solo para el token JWT de la sesión (readRaw/writeRaw/session).
import { useSyncExternalStore } from 'react';

const listeners = new Map();   // clave -> Set de callbacks
const memoria = new Map();     // clave -> valor (misma referencia mientras no cambie)

function getRaw(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function read(key, fallback = null) {
  return memoria.has(key) ? memoria.get(key) : fallback;
}

export function write(key, value) {
  memoria.set(key, value);
  emit(key);
  return value;
}

// Lee, transforma y guarda. fn recibe el valor actual y devuelve el nuevo (sin mutar el anterior).
export function update(key, fallback, fn) {
  return write(key, fn(read(key, fallback)));
}

export function remove(key) {
  memoria.delete(key);
  emit(key);
}

// Texto plano (sin JSON). Se usa para la sesión, que otros módulos leen como texto.
export function readRaw(key) {
  return getRaw(key);
}

export function writeRaw(key, text) {
  try {
    if (text === null || text === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, text);
  } catch { /* sin acceso */ }
}

// sessionStorage: datos que no deben sobrevivir al cierre del navegador.
export const session = {
  get(key, fallback = null) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* sin acceso */ }
  },
  remove(key) {
    try { sessionStorage.removeItem(key); } catch { /* sin acceso */ }
  }
};

function emit(key) {
  listeners.get(key)?.forEach(fn => fn());
}

export function subscribe(key, fn) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(fn);
  return () => listeners.get(key)?.delete(fn);
}

// Hook: devuelve el valor en caché y vuelve a renderizar cuando cambia.
export function useStored(key, fallback = null) {
  return useSyncExternalStore(
    cb => subscribe(key, cb),
    () => read(key, fallback)
  );
}
