import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Campo } from '../components/Piezas';
import { useAuth } from '../context/AuthContext';
import { ApiError, mensajeDeError } from '../services/errores';

export default function Registro() {
  const { entrar } = useAuth();
  const nav = useNavigate();
  const [v, setV] = useState({ nombre: '', correo: '', clave: '', clave_confirmation: '' });
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [cargando, setCargando] = useState(false);
  const cambiar = (k) => (e) => setV({ ...v, [k]: e.target.value });

  async function enviar(e) {
    e.preventDefault();
    setCargando(true); setErrores({}); setAviso('');
    try {
      // El rol NO se envía: el registro público siempre crea una cuenta ciudadana.
      await entrar(v, 'registro');
      nav('/reportes/nuevo', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) { setErrores(err.errores); setAviso(err.message); }
      else setAviso(mensajeDeError(err));
    } finally { setCargando(false); }
  }

  return (
    <div className="auth">
      <section className="auth__lado" aria-hidden="true">

        <img
          src="/images/h2oreport-crear.png"
          alt=""
          className="auth__imagen"
        />

        <div className="auth__lado-interior">
          <h2>Una cuenta, todos tus reportes.</h2>
          <p>Revisa el estado de cada aviso que envíes. Solo tú ves los tuyos.</p>
        </div>

      </section>
      <section className="auth__form">
        <form onSubmit={enviar} noValidate>
          <h1>Crea tu cuenta</h1>
          {aviso && <div className="aviso aviso--error" role="alert">{aviso}</div>}
          <Campo etiqueta="Nombre" htmlFor="nombre" errores={errores.nombre}>
            <input id="nombre" autoComplete="name" value={v.nombre} onChange={cambiar('nombre')} />
          </Campo>
          <Campo etiqueta="Correo" htmlFor="correo" errores={errores.correo}>
            <input id="correo" type="email" autoComplete="email" value={v.correo} onChange={cambiar('correo')} />
          </Campo>
          <Campo etiqueta="Contraseña" htmlFor="clave" ayuda="Mínimo 15 caracteres." errores={errores.clave}>
            <input id="clave" type="password" autoComplete="new-password" value={v.clave} onChange={cambiar('clave')} />
          </Campo>
          <Campo etiqueta="Repite la contraseña" htmlFor="clave2" errores={errores.clave_confirmation}>
            <input id="clave2" type="password" autoComplete="new-password" value={v.clave_confirmation} onChange={cambiar('clave_confirmation')} />
          </Campo>
          <button className="btn btn--primario btn--bloque" disabled={cargando}>{cargando ? 'Creando cuenta…' : 'Crear cuenta'}</button>
          <p className="auth__alterno">¿Ya tienes cuenta? <Link to="/ingresar">Ingresa</Link></p>
        </form>
      </section>
    </div>
  );
}
