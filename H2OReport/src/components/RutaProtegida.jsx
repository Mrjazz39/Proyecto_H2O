import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Vacio } from './Piezas';
import { Link } from 'react-router-dom';

// Orientar al usuario según su rol. La seguridad real la aplica Laravel en cada endpoint.
export default function RutaProtegida({ permitido, children }) {
  const { usuario } = useAuth();
  const loc = useLocation();
  if (!usuario) return <Navigate to="/ingresar" state={{ desde: loc.pathname }} replace />;
  if (permitido && !permitido(usuario)) {
    return (
      <div className="pagina">
        <Vacio
          titulo="Esta sección no es para tu cuenta"
          texto="Tu rol no tiene acceso a esta pantalla."
          accion={<Link className="btn btn--primario" to="/">Volver al inicio</Link>}
        />
      </div>
    );
  }
  return children;
}
