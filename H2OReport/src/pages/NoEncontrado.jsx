import { Link } from 'react-router-dom';
import { Vacio } from '../components/Piezas';

export default function NoEncontrado() {
  return (
    <div className="pagina">
      <Vacio
        titulo="Esta página no existe"
        texto="Revisa el enlace o vuelve al inicio."
        accion={<Link className="btn btn--primario" to="/">Ir al inicio</Link>}
      />
    </div>
  );
}
