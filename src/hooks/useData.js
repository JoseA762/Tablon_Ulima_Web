// Hooks de lectura de las colecciones del contrato. Las vistas se vuelven a renderizar
// cuando cambia el dato (en esta pestaña o en otra). Para escribir se usan los servicios.
import { useCallback, useEffect, useMemo } from 'react';
import { STORAGE_KEYS as K } from '../services/keys';
import { useStored } from '../services/storage';
import { cargarReputacion } from '../services/datos';

const LISTA = [];
const MAPA = {};

export const useUsuarios = () => useStored(K.usuarios, LISTA) || LISTA;
export const useAvisos = () => useStored(K.avisos, LISTA) || LISTA;
export const useAcuerdos = () => useStored(K.acuerdos, LISTA) || LISTA;
export const useCalificaciones = () => useStored(K.calificaciones, LISTA) || LISTA;

export const useOfertas = () => useStored(K.ofertas, LISTA) || LISTA;

export function useFavoritos(userId) {
  const mapa = useStored(K.favoritos, MAPA) || MAPA;
  return (userId && mapa[userId]) || LISTA;
}

export function useUsuario(id) {
  const usuarios = useUsuarios();
  return useMemo(() => usuarios.find(u => u.id === id) || null, [usuarios, id]);
}

export function useAviso(id) {
  const avisos = useAvisos();
  return useMemo(() => avisos.find(a => a.id === id) || null, [avisos, id]);
}

// Reputación: la calcula el API (GET /reputacion/:id); aquí solo se pide y se muestra.
export const REPUTACION_VACIA = { promedio: null, total: 0, distribucion: [0, 0, 0, 0, 0], cerrados: 0, entregasConfirmadas: null, confiable: false };

// Devuelve una función id → reputación para varios usuarios. Se vuelve a pedir al cambiar calificaciones o acuerdos.
export function useReputaciones(ids) {
  const mapa = useStored(K.reputaciones, MAPA) || MAPA;
  const calificaciones = useCalificaciones();
  const acuerdos = useAcuerdos();
  const clave = [...new Set((ids || []).filter(Boolean))].sort().join('|');
  useEffect(() => {
    if (!clave) return;
    Promise.all(clave.split('|').map(id => cargarReputacion(id))).catch(() => {});
  }, [clave, calificaciones, acuerdos]);
  return useCallback(id => mapa[id] || REPUTACION_VACIA, [mapa]);
}

export function useReputacion(userId) {
  const ids = useMemo(() => [userId], [userId]);
  return useReputaciones(ids)(userId);
}
