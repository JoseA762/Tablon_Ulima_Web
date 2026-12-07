// HU-4 · Ofertas — rutas del módulo (se registran solas en App.jsx).
import { RUTAS } from '../../utils/constants';
import OfertasPage from './pages/OfertasPage';
import HiloPage from './pages/HiloPage';
import EnviarOfertaModal from './components/EnviarOfertaModal';

const USUARIO = ['USUARIO'];

export default [
  { path: RUTAS.ofertas, element: <OfertasPage />, roles: USUARIO },   // 4.1 · 4.2 · 4.3
  { path: '/ofertas/:id', element: <HiloPage />, roles: USUARIO }       // 4.4
];

// 4.5: el botón «Ofertar» del detalle del aviso (HU-3) abre este modal por el slot del contrato.
export const slots = { 'oferta.enviar': EnviarOfertaModal };
