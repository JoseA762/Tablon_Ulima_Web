import { Link } from 'react-router-dom';
import { RUTAS } from '../../../utils/constants';
import { EmptyState } from '../../../components/shared';

export default function AcuerdoNoEncontrado() {
  return (
    <div className="wrap">
      <EmptyState icon="fa-regular fa-handshake" title="No encontramos este acuerdo" text="El enlace es incorrecto o no participas en él.">
        <Link className="btn btn-primary" to={RUTAS.acuerdos}>Ver mis acuerdos</Link>
      </EmptyState>
    </div>
  );
}
