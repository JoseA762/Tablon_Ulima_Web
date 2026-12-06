// HU-5 · Acuerdos de entrega — rutas del módulo (se registran solas en App.jsx).
// Todas protegidas con RequireRole (observación G2: proteger /acuerdos).
import { RUTAS } from '../../utils/constants';
import MisAcuerdosPage from './pages/MisAcuerdosPage';
import DetalleAcuerdoPage from './pages/DetalleAcuerdoPage';
import CoordinarPage from './pages/CoordinarPage';
import AcuerdoGeneradoPage from './pages/AcuerdoGeneradoPage';

const USUARIO = ['USUARIO'];

export default [
  { path: RUTAS.acuerdos, element: <MisAcuerdosPage />, roles: USUARIO },                     // 5.3
  { path: '/acuerdos/:id', element: <DetalleAcuerdoPage />, roles: USUARIO },                 // 5.4 · 5.5
  { path: '/acuerdos/:id/coordinar', element: <CoordinarPage />, roles: USUARIO },            // 5.2
  { path: '/acuerdos/:id/generado', element: <AcuerdoGeneradoPage />, roles: USUARIO }        // 5.1
];
