// 1.5 Mi cuenta · Punto de encuentro preferido (se propone por defecto al coordinar entregas, HU-5).
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { PUNTOS_ENCUENTRO } from '../../../utils/constants';

export default function MeetingPointCard() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const elegir = async punto => {
    if (punto === user.puntoEncuentroPreferido) return;
    try {
      await updateProfile({ puntoEncuentroPreferido: punto });
      showToast(`Punto de encuentro preferido: ${punto}.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="card">
      <h2>Punto de encuentro preferido</h2>
      <p className="hint">Se propondrá por defecto al coordinar tus entregas.</p>
      <div className="chips" role="radiogroup" aria-label="Punto de encuentro preferido">
        {PUNTOS_ENCUENTRO.map(p => (
          <button key={p} type="button" role="radio" aria-checked={user.puntoEncuentroPreferido === p}
            className={`chip${user.puntoEncuentroPreferido === p ? ' active' : ''}`} onClick={() => elegir(p)}>
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
