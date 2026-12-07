// Contenedor de la aplicación (contrato). No contiene rutas de ninguna historia: cada una declara las suyas
// en src/features/<modulo>/routes.jsx (ver src/routes/registry.jsx y CONTRATO.md).
import { useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import { guard } from './routes/ProtectedRoute';
import { FeatureGlobals, featureRoutes } from './routes/registry';
import { EVENTO_SESION_EXPIRADA } from './api/http';
import { clearSession } from './services/userService';
import { useToast } from './context/ToastContext';
import { RUTAS } from './utils/constants';

function PaginaNoEncontrada() {
  return (
    <div className="wrap empty">
      <div className="err-code">404</div>
      <h1>Página no encontrada</h1>
    </div>
  );
}

const tieneComodin = featureRoutes.some(r => r.path === '*');

// El API respondió 401 (token vencido o cuenta bloqueada): se cierra la sesión y se va al inicio de sesión.
function useSesionExpirada() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { showToast } = useToast();
  useEffect(() => {
    const alExpirar = () => {
      clearSession();
      showToast('Tu sesión expiró. Vuelve a iniciar sesión.', 'warn');
      navigate(RUTAS.login, { replace: true, state: { from: pathname + search } });
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, [navigate, pathname, search, showToast]);
}

export default function App() {
  const { pathname, hash } = useLocation();
  useSesionExpirada();

  // Al cambiar de página se vuelve arriba (o al ancla #seccion si existe).
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        <Routes>
          {featureRoutes.map(r => <Route key={`${r.modulo}:${r.path}`} path={r.path} element={guard(r)} />)}
          {!tieneComodin && <Route path="*" element={<PaginaNoEncontrada />} />}
        </Routes>
      </main>
      <Footer />
      <FeatureGlobals />
    </div>
  );
}
