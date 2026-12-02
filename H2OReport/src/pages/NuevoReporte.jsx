import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icono from '../components/Icono';
import { Campo, Cargando, ErrorCaja } from '../components/Piezas';
import { MapaPunto } from '../components/Mapa';
import SelectorArchivos from '../components/SelectorArchivos';
import { categoriasApi, reportesApi } from '../services/api';
import { ApiError, mensajeDeError } from '../services/errores';
import { useCargar } from '../utils/hooks';
import { erroresDe, tieneErrores, validarReporte } from '../utils/validacion';
import { LIMITES } from '../config';
import { bytes } from '../utils/formato';

const INICIAL = {
  descripcion: '', categoria_id: '', metodo_ubicacion: 'mapa',
  latitud: '', longitud: '', direccion: '', referencia_ubicacion: '',
};

const METODOS = [
  { id: 'gps', t: 'Mi ubicación', i: 'gps' },
  { id: 'mapa', t: 'Marcar en el mapa', i: 'mapa' },
  { id: 'direccion', t: 'Escribir dirección', i: 'direccion' },
];
const NOMBRE_METODO = { gps: 'Ubicación del dispositivo', mapa: 'Punto marcado en el mapa', direccion: 'Dirección escrita' };

export default function NuevoReporte() {
  const cat = useCargar(() => categoriasApi.listar(), []);
  const [v, setV] = useState(INICIAL);
  const [archivos, setArchivos] = useState([]);
  const [paso, setPaso] = useState('formulario'); // formulario | resumen | exito
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [resultado, setResultado] = useState(null);
  const [gpsEstado, setGpsEstado] = useState('');
  const cabecera = useRef(null);

  useEffect(() => { cabecera.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [paso]);

  const categorias = cat.datos?.datos || [];
  const catElegida = categorias.find((c) => String(c.id) === String(v.categoria_id));
  const set = (k, val) => { setV((a) => ({ ...a, [k]: val })); if (errores[k]) setErrores((e) => { const n = { ...e }; delete n[k]; return n; }); };
  const punto = v.latitud !== '' && v.longitud !== '' ? { lat: Number(v.latitud), lng: Number(v.longitud) } : null;

  function cambiarMetodo(m) {
    setV((a) => ({ ...a, metodo_ubicacion: m, latitud: m === a.metodo_ubicacion ? a.latitud : '', longitud: m === a.metodo_ubicacion ? a.longitud : '' }));
    setErrores((e) => { const n = { ...e }; delete n.latitud; delete n.longitud; delete n.direccion; delete n.metodo_ubicacion; return n; });
    setGpsEstado('');
  }

  function usarGps() {
    if (!navigator.geolocation) { setGpsEstado('Este dispositivo no permite obtener la ubicación. Marca el punto en el mapa o escribe la dirección.'); return; }
    setGpsEstado('Buscando tu ubicación…');
    navigator.geolocation.getCurrentPosition(
      (p) => { setV((a) => ({ ...a, latitud: +p.coords.latitude.toFixed(6), longitud: +p.coords.longitude.toFixed(6) })); setGpsEstado('Ubicación obtenida.'); setErrores((e) => { const n = { ...e }; delete n.latitud; return n; }); },
      () => setGpsEstado('No pudimos obtener tu ubicación. Permite el acceso en el navegador o usa otro método.'),
      { enableHighAccuracy: true, timeout: 12000 },
    );
  }

  function confirmar(e) {
    e.preventDefault();
    const err = validarReporte(v);
    setErrores(err);
    if (tieneErrores(err)) {
      setAviso('Revisa los campos marcados antes de continuar.');
      setTimeout(() => document.querySelector('.campo--error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
      return;
    }
    setAviso('');
    setPaso('resumen');
  }

  async function enviar() {
    setEnviando(true); setAviso(''); setProgreso(0);
    try {
      // Solo se mandan los campos permitidos. El servidor decide usuario, código, estado y fechas.
      const r = await reportesApi.crear(v, archivos, setProgreso);
      setResultado(r);
      setPaso('exito');
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        // Volvemos al formulario conservando todo lo escrito, con el error en su campo.
        setErrores(err.errores);
        setAviso(err.message);
        setPaso('formulario');
      } else {
        setAviso(mensajeDeError(err)); // 401, 403, 413, 429… el resumen se conserva para reintentar
      }
    } finally { setEnviando(false); }
  }

  function otro() {
    archivos.forEach((a) => URL.revokeObjectURL(a.url));
    setV(INICIAL); setArchivos([]); setErrores({}); setAviso(''); setResultado(null); setPaso('formulario');
  }

  const pasos = [['formulario', 'Cuéntanos'], ['resumen', 'Revisa'], ['exito', 'Listo']];
  const idx = pasos.findIndex(([k]) => k === paso);

  if (cat.cargando) return <div className="pagina pagina--angosta"><Cargando texto="Preparando el formulario…" /></div>;
  if (cat.error) return <div className="pagina pagina--angosta"><ErrorCaja mensaje={cat.error} onReintentar={cat.recargar} /></div>;

  return (
    <div className="pagina pagina--angosta" ref={cabecera}>
      <header className="encabezado-pagina">
        <div><h1>Nuevo reporte</h1><p>Cuanto más claro sea el aviso, más rápido se puede revisar.</p></div>
      </header>

      <ol className="etapas" aria-label="Progreso">
        {pasos.map(([k, t], i) => (
          <li key={k} className={i === idx ? 'etapas--actual' : i < idx ? 'etapas--hecha' : ''} aria-current={i === idx ? 'step' : undefined}>
            <span>{i < idx ? <Icono n="check" size={14} /> : i + 1}</span>{t}
          </li>
        ))}
      </ol>

      {aviso && paso !== 'exito' && <div className="aviso aviso--error" role="alert">{aviso}</div>}

      {paso === 'formulario' && (
        <form onSubmit={confirmar} noValidate className="formulario">
          <fieldset className="bloque">
            <legend>¿Qué está pasando?</legend>
            <Campo etiqueta="Categoría" errores={errores.categoria_id}>
              <div className="fichas" role="radiogroup" aria-label="Categoría">
                {categorias.map((c) => (
                  <label key={c.id} className={`ficha ${String(v.categoria_id) === String(c.id) ? 'ficha--on' : ''}`}>
                    <input type="radio" name="categoria" value={c.id} checked={String(v.categoria_id) === String(c.id)} onChange={() => set('categoria_id', c.id)} />
                    <b>{c.nombre}</b>
                    {c.descripcion && <small>{c.descripcion}</small>}
                  </label>
                ))}
              </div>
            </Campo>
            <Campo etiqueta="Descripción" htmlFor="descripcion" errores={errores.descripcion}>
              <textarea id="descripcion" rows={4} value={v.descripcion} maxLength={LIMITES.maxDescripcion + 200}
                placeholder="Ej.: Hay una fuga junto a la escuela, el agua llega hasta la esquina."
                onChange={(e) => set('descripcion', e.target.value)} />
              <span className={`contador ${v.descripcion.length > LIMITES.maxDescripcion ? 'contador--pasado' : ''}`}>
                {v.descripcion.length} / {LIMITES.maxDescripcion}
              </span>
            </Campo>
          </fieldset>

          <fieldset className="bloque">
            <legend>¿Dónde está?</legend>
            <div className="segmentos" role="tablist" aria-label="Cómo indicar la ubicación">
              {METODOS.map((m) => (
                <button type="button" role="tab" key={m.id} aria-selected={v.metodo_ubicacion === m.id}
                  className={v.metodo_ubicacion === m.id ? 'segmentos--on' : ''} onClick={() => cambiarMetodo(m.id)}>
                  <Icono n={m.i} size={18} />{m.t}
                </button>
              ))}
            </div>

            {v.metodo_ubicacion === 'gps' && (
              <div className="ubic">
                <button type="button" className="btn btn--primario" onClick={usarGps}><Icono n="gps" size={18} /> Usar mi ubicación actual</button>
                {gpsEstado && <p className="ubic__estado" role="status">{gpsEstado}</p>}
                {punto && <p className="coordenadas"><Icono n="pin" size={16} />{punto.lat}, {punto.lng}</p>}
                {punto && <MapaPunto valor={punto} soloLectura alto={220} />}
                {(errores.latitud || errores.longitud) && <Campo errores={[...(errores.latitud || []), ...(errores.longitud || [])]} />}
              </div>
            )}

            {v.metodo_ubicacion === 'mapa' && (
              <div className="ubic">
                <p className="campo__ayuda">Toca el mapa para colocar el pin. Puedes tocar otra vez para moverlo.</p>
                <MapaPunto valor={punto} onChange={(p) => { setV((a) => ({ ...a, latitud: p.lat, longitud: p.lng })); setErrores((e) => { const n = { ...e }; delete n.latitud; delete n.longitud; return n; }); }} />
                {punto && <p className="coordenadas"><Icono n="pin" size={16} />{punto.lat}, {punto.lng}</p>}
                {(errores.latitud || errores.longitud) && <Campo errores={[...(errores.latitud || []), ...(errores.longitud || [])]} />}
              </div>
            )}

            {v.metodo_ubicacion === 'direccion' && (
              <Campo etiqueta="Dirección" htmlFor="direccion" errores={errores.direccion}>
                <input id="direccion" value={v.direccion} onChange={(e) => set('direccion', e.target.value)} placeholder="Calle, barrio o urbanización" autoComplete="street-address" />
              </Campo>
            )}

            {v.metodo_ubicacion !== 'direccion' && (
              <Campo etiqueta="Dirección (opcional)" htmlFor="direccion2" errores={errores.direccion}>
                <input id="direccion2" value={v.direccion} onChange={(e) => set('direccion', e.target.value)} placeholder="Ayuda a ubicar el sitio" />
              </Campo>
            )}
            <Campo etiqueta="Referencia (opcional)" htmlFor="ref" errores={errores.referencia_ubicacion}>
              <input id="ref" value={v.referencia_ubicacion} onChange={(e) => set('referencia_ubicacion', e.target.value)} placeholder="Ej.: frente a la escuela" />
            </Campo>
            {errores.metodo_ubicacion && <Campo errores={errores.metodo_ubicacion} />}
          </fieldset>

          <fieldset className="bloque">
            <legend>Fotos o video <small>(opcional)</small></legend>
            <SelectorArchivos archivos={archivos} onChange={setArchivos} errores={erroresDe(errores, 'archivos')} />
            <p className="campo__ayuda"><Icono n="chispas" size={14} /> Las fotos se analizan con IA para sugerir categoría y prioridad. Los videos los revisa una persona.</p>
          </fieldset>

          <div className="barra-accion">
            <button className="btn btn--primario btn--grande">Confirmar reporte</button>
          </div>
        </form>
      )}

      {paso === 'resumen' && (
        <section className="resumen" aria-labelledby="t-resumen">
          <h2 id="t-resumen">Revisa la información antes de enviar tu reporte</h2>
          <dl className="resumen__lista">
            <div><dt>Categoría</dt><dd>{catElegida?.nombre}</dd></div>
            <div><dt>Descripción</dt><dd>{v.descripcion.trim()}</dd></div>
            <div><dt>Ubicación</dt>
              <dd>
                {NOMBRE_METODO[v.metodo_ubicacion]}
                {v.metodo_ubicacion !== 'direccion' && <span className="resumen__sub">{v.latitud}, {v.longitud}</span>}
                {v.direccion.trim() && <span className="resumen__sub">{v.direccion.trim()}</span>}
                {v.referencia_ubicacion.trim() && <span className="resumen__sub">Referencia: {v.referencia_ubicacion.trim()}</span>}
              </dd>
            </div>
            <div><dt>Archivos</dt>
              <dd>{archivos.length === 0 ? 'Sin archivos adjuntos' : `${archivos.length} ${archivos.length === 1 ? 'archivo' : 'archivos'}`}</dd>
            </div>
          </dl>
          {archivos.length > 0 && (
            <ul className="miniaturas miniaturas--fija">
              {archivos.map((a) => (
                <li key={a.id}>
                  {a.tipo === 'imagen' ? <img src={a.url} alt="" /> : <div className="miniaturas__video"><Icono n="video" size={26} /><span>{a.duracion != null ? `${a.duracion} s` : 'Video'}</span></div>}
                  <span className="miniaturas__peso">{bytes(a.file.size)}</span>
                </li>
              ))}
            </ul>
          )}

          {enviando && (
            <div className="progreso" role="progressbar" aria-valuenow={progreso} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${progreso}%` }} /><em>{archivos.length ? `Subiendo… ${progreso}%` : 'Enviando…'}</em>
            </div>
          )}

          <div className="barra-accion barra-accion--doble">
            <button className="btn btn--fantasma btn--grande" onClick={() => { setAviso(''); setPaso('formulario'); }} disabled={enviando}>
              <Icono n="editar" size={18} /> Editar información
            </button>
            <button className="btn btn--primario btn--grande" onClick={enviar} disabled={enviando}>
              {enviando ? 'Enviando…' : 'Enviar reporte'}
            </button>
          </div>
        </section>
      )}

      {paso === 'exito' && resultado && (
        <section className="exito" role="status">
          <span className="exito__sello"><Icono n="check" size={30} /></span>
          <h2>{resultado.mensaje}</h2>
          <p>Guarda este código para dar seguimiento a tu reporte.</p>
          <p className="exito__codigo">{resultado.reporte.codigo_publico}</p>
          <p className="exito__estado">Estado: <b>{resultado.reporte.estado.nombre}</b></p>
          <div className="barra-accion barra-accion--doble">
            <Link to={`/reportes/${resultado.reporte.id}`} className="btn btn--primario">Ver mi reporte</Link>
            <button className="btn btn--fantasma" onClick={otro}>Enviar otro reporte</button>
          </div>
        </section>
      )}
    </div>
  );
}
