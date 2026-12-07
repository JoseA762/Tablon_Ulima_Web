// Acuerdo de la URL (/acuerdos/:id…) con los datos que necesitan las vistas de HU-5.
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useAcuerdos, useAvisos, useCalificaciones, useUsuarios } from '../../../hooks/useData';
import { contraparteId, estadoPara, pendiente, rolEn } from '../../../services/acuerdosService';

export function useAcuerdo() {
  const { id } = useParams();
  const { user } = useAuth();
  const acuerdos = useAcuerdos();
  const avisos = useAvisos();
  const usuarios = useUsuarios();
  const calificaciones = useCalificaciones();

  return useMemo(() => {
    const acuerdo = acuerdos.find(a => a.id === id) || null;
    const rol = acuerdo ? rolEn(acuerdo, user.id) : null;
    if (!acuerdo || !rol) return { acuerdo: null };
    const otraId = contraparteId(acuerdo, user.id);
    return {
      acuerdo,
      rol,
      yo: user,
      otra: usuarios.find(u => u.id === otraId) || null,
      aviso: acuerdo.avisoId ? avisos.find(a => a.id === acuerdo.avisoId) || null : null,
      estado: estadoPara(acuerdo, user.id),
      pendiente48: pendiente(acuerdo),
      miCalificacion: calificaciones.find(c => c.acuerdoId === acuerdo.id && c.autorId === user.id) || null,
      nombreDe: uid => {
        const u = usuarios.find(x => x.id === uid);
        return u ? `${u.nombres} ${u.apellidos.split(' ')[0]}` : 'Usuario';
      }
    };
  }, [acuerdos, avisos, usuarios, calificaciones, id, user]);
}
