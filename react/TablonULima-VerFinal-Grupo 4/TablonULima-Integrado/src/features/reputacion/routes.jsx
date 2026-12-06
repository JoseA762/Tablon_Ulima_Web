// HU-6 · Reputación — rutas del módulo (se registran solas en App.jsx).
import { RUTAS } from '../../utils/constants';
import MisCalificacionesPage from './pages/MisCalificacionesPage';
import CalificarPage from './pages/CalificarPage';
import PerfilReputacionPage from './pages/PerfilReputacionPage';

const USUARIO = ['USUARIO'];

export default [
  { path: RUTAS.calificaciones, element: <MisCalificacionesPage />, roles: USUARIO },                    // 6.3
  { path: '/calificaciones/calificar/:acuerdoId', element: <CalificarPage />, roles: USUARIO },          // 6.1
  { path: '/perfil/:id', element: <PerfilReputacionPage /> }                                              // 6.2 (público)
];
