import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Icono from './Icono';
import { esAdmin, esCiudadano, esInterno, useAuth } from '../context/AuthContext';
import { APP_NOMBRE, USAR_MOCK } from '../config';
import { nombreRol } from '../utils/formato';


export function Marca({ claro }) {
  return (
    <Link to="/" className={`marca ${claro ? 'marca--clara' : ''}`} aria-label={`${APP_NOMBRE}, inicio`}>
      {/*<span className="marca__gota"><Icono n="gota" size={20} /></span>*/}
      <img src="/H2OReport.png" alt="" className="marca__img" />
      <span className="marca__texto">{APP_NOMBRE}</span>
    </Link>
  );
}

export default function Layout() {
  const { usuario, salir } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  useEffect(() => { setAbierto(false); window.scrollTo(0, 0); }, [loc.pathname]);

  const enlaces = [];
  if (esCiudadano(usuario)) {
    enlaces.push(['/reportes/nuevo', 'Nuevo reporte'], ['/mis-reportes', 'Mis reportes']);
  }
  if (esInterno(usuario)) {
    enlaces.push(['/panel', 'Resumen'], ['/panel/cola', 'Cola de reportes']);
  }
  if (esAdmin(usuario)) enlaces.push(['/admin', 'Administración']);
  enlaces.push(['/portal', 'Portal público']);

  return (
    <>
      <a href="#contenido" className="saltar">Saltar al contenido</a>
      <header className="barra">
        <div className="barra__interior">
          <Marca />
          <button className="barra__menu" onClick={() => setAbierto((a) => !a)} aria-expanded={abierto} aria-label="Abrir menú">
            <Icono n={abierto ? 'x' : 'menu'} />
          </button>
          <nav className={`barra__nav ${abierto ? 'barra__nav--abierta' : ''}`} aria-label="Principal">
            {enlaces.map(([a, t]) => (
              <NavLink key={a} to={a} end={a === '/panel'} className={({ isActive }) => (isActive ? 'activo' : '')}>{t}</NavLink>
            ))}
            <span className="barra__sep" />
            {usuario ? (
              <div className="barra__usuario">
                <span className="avatar" aria-hidden="true">{usuario.nombre.trim()[0]?.toUpperCase()}</span>
                <span className="barra__quien"><b>{usuario.nombre}</b><small>{nombreRol(usuario.roles)}</small></span>
                <button className="btn btn--fantasma btn--sm" onClick={async () => { await salir(); nav('/'); }}>
                  <Icono n="salir" size={16} /> Salir
                </button>
              </div>
            ) : (
              <div className="barra__acciones">
                <Link to="/ingresar" className="btn btn--fantasma btn--sm">Ingresar</Link>
                <Link to="/registro" className="btn btn--senal btn--sm">Crear cuenta</Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main id="contenido"><Outlet /></main>

      {/*<footer className="pie">
        <div className="pie__interior">
          <Marca claro />
          <p>Reporta problemas de agua en tu zona. La inteligencia artificial sugiere, las personas deciden.</p>
          <p className="pie__legal">El portal público solo muestra totales por zona amplia. Nunca datos personales, fotos ni ubicaciones exactas.</p>
        </div>
      </footer>*/}


      <footer className="footer">
        <div className="footer-in">

          {/* Columna 1: Marca */}
          <div>
            <Marca claro />

            <p className="footer-texto">
              Plataforma web inteligente para reportar problemas de agua
              en tu comunidad.
            </p>
          </div>

          {/* Columna 2: Navegación */}
          <div className="footer-col">
            <b>Navegar</b>

            <Link to="/">Inicio</Link>
            <Link to="/portal">Portal público</Link>
            <Link to="/reportes/nuevo">Reportar un problema</Link>
          </div>

          {/* Columna 3: Privacidad */}
          <div className="footer-col">
            <b>Privacidad</b>

            <p className="footer-priv">

              <span>
                El portal público solo muestra datos agregados. Nunca datos
                personales, archivos ni ubicaciones exactas.
              </span>
            </p>
          </div>

        </div>

        <div className="footer-base">
          Proyecto académico · Datos de demostración
        </div>
      </footer>

    </>
  );
}
