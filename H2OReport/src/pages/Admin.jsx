import { Link } from 'react-router-dom';
import { Cargando, EncabezadoPagina, ErrorCaja } from '../components/Piezas';
import { categoriasApi } from '../services/api';
import { useCargar } from '../utils/hooks';
import Icono from '../components/Icono';

export default function Admin() {
  const { datos, cargando, error, recargar } = useCargar(() => categoriasApi.listar(), []);

  return (
    <div className="pagina">
      <EncabezadoPagina titulo="Administración" texto="Acceso global y configuración inicial." />
      <div className="rejilla-2">
        <section className="tarjeta">
          <h2>Categorías activas</h2>
          {cargando && <Cargando />}
          {error && <ErrorCaja mensaje={error} onReintentar={recargar} />}
          {datos && (
            <ul className="lista-simple">
              {datos.datos.map((c) => (
                <li key={c.id}><b>{c.nombre}</b>{c.descripcion && <small>{c.descripcion}</small>}</li>
              ))}
            </ul>
          )}
        </section>
        <section className="tarjeta">
          <h2>Accesos</h2>
          <ul className="lista-simple">
            <li><Link to="/panel">Resumen del panel</Link><small>Métricas internas</small></li>
            <li><Link to="/panel/cola">Cola de reportes</Link><small>Todos los reportes, con sugerencia de IA</small></li>
            <li><Link to="/portal">Portal público</Link><small>Lo que ve la ciudadanía</small></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
