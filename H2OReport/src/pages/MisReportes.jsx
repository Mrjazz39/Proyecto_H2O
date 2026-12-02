import { Link } from 'react-router-dom';
import ListadoReportes from '../components/ListadoReportes';
import { EncabezadoPagina, Vacio } from '../components/Piezas';

export default function MisReportes() {
  return (
    <div className="pagina">
      <EncabezadoPagina
        titulo="Mis reportes"
        texto="Aquí ves solo los avisos que enviaste tú."
        acciones={<Link to="/reportes/nuevo" className="btn btn--primario">Nuevo reporte</Link>}
      />
      <ListadoReportes
        modo="ciudadano"
        vacio={
          <Vacio
            titulo="Aún no has enviado reportes"
            texto="Si ves una fuga, una tubería dañada o una inundación, cuéntanos."
            accion={<Link to="/reportes/nuevo" className="btn btn--primario">Crear mi primer reporte</Link>}
          />
        }
      />
    </div>
  );
}
