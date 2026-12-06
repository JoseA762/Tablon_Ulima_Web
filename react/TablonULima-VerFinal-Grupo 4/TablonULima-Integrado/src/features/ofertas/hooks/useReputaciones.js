// Reputación de varios usuarios a la vez (listas de ofertas). Se recalcula solo si cambian los datos.
import { useCallback, useMemo } from 'react';
import { useAcuerdos, useCalificaciones, useUsuarios } from '../../../hooks/useData';
import { reputacion } from '../../../services/calificacionesService';

export function useReputaciones() {
  const calificaciones = useCalificaciones();
  const acuerdos = useAcuerdos();
  const usuarios = useUsuarios();
  const cache = useMemo(() => new Map(), [calificaciones, acuerdos, usuarios]); // eslint-disable-line react-hooks/exhaustive-deps
  return useCallback(id => {
    if (!cache.has(id)) cache.set(id, reputacion(id, calificaciones, acuerdos));
    return cache.get(id);
  }, [cache, calificaciones, acuerdos]);
}
