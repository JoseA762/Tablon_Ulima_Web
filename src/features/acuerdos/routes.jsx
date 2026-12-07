// HU-5 · Acuerdos de entrega — rutas del módulo (se registran solas en App.jsx).
// Todas protegidas con RequireRole (solo USUARIO).
import { RUTAS } from '../../utils/constants';
import MisAcuerdosPage from './pages/MisAcuerdosPage';
import DetalleAcuerdoPage from './pages/DetalleAcuerdoPage';
import CoordinarPage from './pages/CoordinarPage';
import AcuerdoGeneradoPage from './pages/AcuerdoGeneradoPage';

const USUARIO = ['USUARIO'];

export default [
  { path: RUTAS.acuerdos, element: <MisAcuerdosPage />, roles: USUARIO },                     // 5.3
  { path: RUTAS.acuerdo(':id'), element: <DetalleAcuerdoPage />, roles: USUARIO },                 // 5.4 · 5.5
  { path: RUTAS.coordinar(':id'), element: <CoordinarPage />, roles: USUARIO },            // 5.2
  { path: RUTAS.acuerdoGenerado(':id'), element: <AcuerdoGeneradoPage />, roles: USUARIO }        // 5.1
];
