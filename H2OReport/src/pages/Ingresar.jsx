import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Campo } from '../components/Piezas';
import { esInterno, useAuth } from '../context/AuthContext';
import { ApiError, mensajeDeError } from '../services/errores';
import { USAR_MOCK } from '../config';

const DEMO = [
  ['Ciudadanía', 'ciudadano@demo.com'],
  ['Personal', 'personal@demo.com'],
  ['Administración', 'admin@demo.com'],
];

export default function Ingresar() {
  const { entrar } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [v, setV] = useState({ correo: '', clave: '' });
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [cargando, setCargando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setCargando(true); setErrores({}); setAviso('');
    try {
      const u = await entrar(v);
      nav(loc.state?.desde || (esInterno(u) ? '/panel' : '/mis-reportes'), { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) { setErrores(err.errores); setAviso(err.message); }
      else setAviso(mensajeDeError(err));
    } finally { setCargando(false); }
  }

  return (
    <div className="auth">
      <section className="auth__lado" aria-hidden="true">
          <img
            src="/images/h2oreport-login.png"
            alt=""
            className="auth__imagen_ingreso"
          />

          <div className="auth__lado-interior">
            <h2>El agua que se pierde, se nota.</h2>
            <p>Tu reporte llega al equipo que puede revisarlo.</p>
          </div>

      </section>
      <section className="auth__form">
        <form onSubmit={enviar} noValidate>
          <h1>Ingresa a tu cuenta</h1>
          {aviso && <div className="aviso aviso--error" role="alert">{aviso}</div>}
          <Campo etiqueta="Correo" htmlFor="correo" errores={errores.correo}>
            <input id="correo" type="email" autoComplete="email" value={v.correo} onChange={(e) => setV({ ...v, correo: e.target.value })} />
          </Campo>
          <Campo etiqueta="Contraseña" htmlFor="clave" errores={errores.clave}>
            <input id="clave" type="password" autoComplete="current-password" value={v.clave} onChange={(e) => setV({ ...v, clave: e.target.value })} />
          </Campo>
          <button className="btn btn--primario btn--bloque" disabled={cargando}>{cargando ? 'Ingresando…' : 'Ingresar'}</button>
          <p className="auth__alterno">¿No tienes cuenta? <Link to="/registro">Crea una</Link></p>

          {USAR_MOCK && (
            <div className="demo-cuentas">
              <p>Cuentas de demostración (contraseña <code>demo1234</code>)</p>
              <div>
                {DEMO.map(([t, c]) => (
                  <button type="button" key={c} className="btn btn--fantasma btn--sm" onClick={() => setV({ correo: c, clave: 'demo1234' })}>{t}</button>
                ))}
              </div>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
