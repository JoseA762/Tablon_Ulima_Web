// 1.1 Landing pública: buscador, cifras del tablón, categorías, avisos recientes y «Cómo funciona».
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAvisos, useCalificaciones, useUsuarios } from '../../../hooks/useData';
import { CATEGORIAS, RUTAS } from '../../../utils/constants';
import { solesCorto } from '../../../utils/format';
import { AvisoCard } from '../../../components/shared';
import { useFavoritosUsuario } from '../../catalogo/hooks/useFavoritosUsuario';
import '../cuenta.css';

const ICONOS = {
  'Libros de texto': 'fa-book', Calculadoras: 'fa-calculator', 'Instrumentos de dibujo': 'fa-ruler-combined',
  'Apuntes y guías': 'fa-file-lines', 'Laptops y accesorios': 'fa-laptop', 'Uniformes y mandiles': 'fa-shirt',
  'Material de laboratorio': 'fa-flask'
};

const PASOS = [
  ['Publica tu aviso', 'Sube fotografías, indica el estado del producto y tu precio pedido.'],
  ['Recibe y negocia ofertas', 'Acepta, rechaza o contraoferta desde el hilo de negociación.'],
  ['Coordinen la entrega', 'Elijan punto y horario en el campus y confirmen la entrega.']
];

function mediana(nums) {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const avisos = useAvisos();
  const calificaciones = useCalificaciones();
  const usuarios = useUsuarios();
  const fav = useFavoritosUsuario();
  const [q, setQ] = useState('');

  const publicados = useMemo(() => avisos.filter(a => a.estado === 'publicado'), [avisos]);
  const recientes = useMemo(
    () => [...publicados].sort((a, b) => (b.publicadoEn || '').localeCompare(a.publicadoEn || '')).slice(0, 4),
    [publicados]
  );
  const reputacionMedia = useMemo(() => {
    let suma = 0; let total = 0;
    usuarios.forEach(u => { suma += u.reputacionPrevia?.suma || 0; total += u.reputacionPrevia?.total || 0; });
    calificaciones.forEach(c => { suma += c.puntaje; total += 1; });
    return total ? (suma / total).toFixed(1) : '—';
  }, [usuarios, calificaciones]);

  const buscar = e => {
    e.preventDefault();
    navigate(q.trim() ? `${RUTAS.catalogo}?q=${encodeURIComponent(q.trim())}` : RUTAS.catalogo);
  };

  return (
    <section>
      <div className="hero">
        <div className="wrap">
          <h1>Lo que a un compañero le sobra, a ti te sirve este ciclo</h1>
          <p className="sub">Libros, calculadoras e instrumentos de segunda mano publicados por estudiantes de la Universidad de Lima. Oferta, acuerda y recoge dentro del campus.</p>
          <form className="hero-search" role="search" onSubmit={buscar}>
            <input type="search" aria-label="¿Qué estás buscando?" placeholder="¿Qué estás buscando? Ej. Stewart Cálculo" value={q} onChange={e => setQ(e.target.value)} />
            <button className="btn btn-primary">Buscar</button>
          </form>
          <div className="stats">
            <div><b>{publicados.length.toLocaleString('en-US')}</b><span>avisos activos</span></div>
            <div><b>{solesCorto(mediana(publicados.map(a => a.precio)))}</b><span>precio mediano</span></div>
            <div><b>{reputacionMedia}</b><span>reputación media</span></div>
          </div>
        </div>
      </div>
      <div className="wrap">
        <p className="eyebrow cuenta-mt-lg">Categorías destacadas</p>
        <div className="cats">
          {CATEGORIAS.map(c => (
            <Link key={c} className="cat" to={`${RUTAS.catalogo}?categoria=${encodeURIComponent(c)}`}>
              <i className={`fa-solid ${ICONOS[c]}`} aria-hidden="true" />{c}
            </Link>
          ))}
        </div>
        <div className="section-head"><h2>Avisos recientes</h2><Link to={RUTAS.catalogo}>Ver todo el catálogo →</Link></div>
        <div className="cards-grid cuenta-recientes">
          {recientes.map(a => (
            <AvisoCard key={a.id} aviso={a} onOpen={x => navigate(RUTAS.aviso(x.id))}
              favorito={fav.esFavorito(a.id)}
              onToggleFav={fav.puedeGuardar ? fav.toggle : undefined} />
          ))}
        </div>
        <h2 id="como-funciona" className="cuenta-como">Cómo funciona</h2>
        <div className="steps3">
          {PASOS.map(([titulo, texto], i) => (
            <div key={titulo} className="step3"><i>{i + 1}</i><div><b>{titulo}</b><span>{texto}</span></div></div>
          ))}
        </div>
      </div>
    </section>
  );
}
