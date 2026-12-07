// HU-1 · Cuenta y acceso — rutas del módulo (se registran solas en App.jsx).
import { RUTAS } from '../../utils/constants';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RecoverPasswordPage from './pages/RecoverPasswordPage';
import AccountPage from './pages/AccountPage';
import ForbiddenPage from './pages/ForbiddenPage';
import NotFoundPage from './pages/NotFoundPage';
import AdminHomePage from './pages/AdminHomePage';
import AvisoDosPasos from './components/AvisoDosPasos';

export default [
  { path: RUTAS.inicio, element: <LandingPage /> },                                   // 1.1
  { path: RUTAS.login, element: <LoginPage />, guestOnly: true },                    // 1.2 · 1.8
  { path: RUTAS.registro, element: <RegisterPage />, guestOnly: true },              // 1.3 · 1.8
  { path: RUTAS.recuperar, element: <RecoverPasswordPage />, guestOnly: true },      // 1.4 · 1.8
  { path: RUTAS.miCuenta, element: <AccountPage />, roles: ['USUARIO', 'ADMINISTRADOR'] }, // 1.5
  { path: RUTAS.accesoDenegado, element: <ForbiddenPage /> },                       // 1.6
  { path: RUTAS.admin, element: <AdminHomePage />, roles: ['ADMINISTRADOR'] },        // vista principal del administrador (HU-7)
  { path: '*', element: <NotFoundPage /> }                                           // 1.7
];

// Aviso flotante «Autenticación en dos pasos» tras iniciar sesión (se monta una vez en toda la app).
export const Global = AvisoDosPasos;
