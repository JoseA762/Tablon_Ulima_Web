import './index.css'; // primero la base: los estilos de cada módulo la pueden refinar
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { DialogProvider } from './context/DialogContext';
import { AuthProvider } from './context/AuthContext';
import { DatosProvider } from './context/DatosContext';
import App from './App';

// 2.ª entrega: los datos llegan del API REST (DatosProvider los carga antes de mostrar las vistas).

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ToastProvider>
      <DialogProvider>
        <DatosProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </DatosProvider>
      </DialogProvider>
    </ToastProvider>
  </BrowserRouter>
);
