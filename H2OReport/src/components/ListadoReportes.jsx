import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icono from './Icono';
import { Cargando, ErrorCaja, EstadoBadge, Paginacion, PrioridadBadge, Vacio } from './Piezas';
import { catalogosApi, categoriasApi, reportesApi } from '../services/api';
import { useCargar } from '../utils/hooks';
import { fecha, finDelDiaISO, hace, inicioDelDiaISO } from '../utils/formato';

// modo "ciudadano": tarjetas con solo mis reportes. modo "interno": tabla de la cola global.
// El backend pagina y filtra; aquí solo se piden y se dibujan resultados.
export default function ListadoReportes({ modo, vacio }) {
  const interno = modo === 'interno';
  const [filtros, setFiltros] = useState({ categoria_id: '', estado_id: '', area_id: '', desde: '', hasta: '' });
  const [pagina, setPagina] = useState(1);

  const cats = useCargar(() => categoriasApi.listar(), []);
  const cat = useCargar(() => (interno ? catalogosApi.obtener() : Promise.resolve({ areas: [], estados: [] })), [interno]);

  const lista = useCargar(
    () => reportesApi.listar({
      pagina, por_pagina: interno ? 12 : 8,
      categoria_id: filtros.categoria_id, estado_id: filtros.estado_id, area_id: filtros.area_id,
      desde: inicioDelDiaISO(filtros.desde), hasta: finDelDiaISO(filtros.hasta),
    }),
    [pagina, filtros.categoria_id, filtros.estado_id, filtros.area_id, filtros.desde, filtros.hasta, interno],
  );

  const cambiar = (k) => (e) => { setPagina(1); setFiltros((f) => ({ ...f, [k]: e.target.value })); };
  const hayFiltros = Object.values(filtros).some(Boolean);
  const categorias = cats.datos?.datos || [];
  const areas = cat.datos?.areas || [];
  const estados = cat.datos?.estados || [];

  return (
    <div>
      <div className="filtros" role="search">
        <label>Categoría
          <select value={filtros.categoria_id} onChange={cambiar('categoria_id')}>
            <option value="">Todas</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </label>
        {interno && estados.length > 0 && (
          <label>Estado
            <select value={filtros.estado_id} onChange={cambiar('estado_id')}>
              <option value="">Todos</option>
              {estados.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
        )}
        {interno && areas.length > 0 && (
          <label>Área
            <select value={filtros.area_id} onChange={cambiar('area_id')}>
              <option value="">Todas</option>
              {areas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
        )}
        <label>Desde<input type="date" value={filtros.desde} max={filtros.hasta || undefined} onChange={cambiar('desde')} /></label>
        <label>Hasta<input type="date" value={filtros.hasta} min={filtros.desde || undefined} onChange={cambiar('hasta')} /></label>
        {hayFiltros && (
          <button className="btn btn--texto btn--sm" onClick={() => { setPagina(1); setFiltros({ categoria_id: '', estado_id: '', area_id: '', desde: '', hasta: '' }); }}>
            Quitar filtros
          </button>
        )}
      </div>

      {lista.cargando && !lista.datos && <Cargando texto="Cargando reportes…" />}
      {lista.error && <ErrorCaja mensaje={lista.error} onReintentar={lista.recargar} />}

      {lista.datos && lista.datos.datos.length === 0 && (
        hayFiltros
          ? <Vacio titulo="Ningún reporte coincide" texto="Prueba con otras fechas o quita algún filtro." />
          : vacio
      )}

      {lista.datos && lista.datos.datos.length > 0 && (
        <div className={lista.cargando ? 'cargando-suave' : ''}>
          {interno ? (
            <div className="tabla-envoltura">
              <table className="tabla">
                <thead>
                  <tr><th>Código</th><th>Categoría</th><th>IA sugiere</th><th>Prioridad IA</th><th>Área</th><th>Estado</th><th>Recibido</th></tr>
                </thead>
                <tbody>
                  {lista.datos.datos.map((r) => {
                    const ia = r.analisis_ia;
                    const dif = ia?.categoria_sugerida && ia.categoria_sugerida.id !== r.categoria.id;
                    return (
                      <tr key={r.id}>
                        <td><Link to={`/reportes/${r.id}`} className="codigo">{r.codigo_publico}</Link></td>
                        <td>{r.categoria.nombre}</td>
                        <td>
                          {ia?.estado_analisis === 'completado' ? (
                            <span className={dif ? 'difiere' : ''}>{ia.categoria_sugerida?.nombre}{dif && <abbr title="La IA sugiere una categoría distinta a la elegida"> ≠</abbr>}</span>
                          ) : <span className="texto-suave">{ia?.estado_analisis === 'fallido' ? 'Análisis fallido' : 'Analizando…'}</span>}
                        </td>
                        <td>{ia?.estado_analisis === 'completado' ? <PrioridadBadge prioridad={ia.prioridad_sugerida} /> : '—'}</td>
                        <td>{r.area?.nombre || '—'}</td>
                        <td><EstadoBadge estado={r.estado} /></td>
                        <td title={fecha(r.creado_en)}>{hace(r.creado_en)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <ul className="tarjetas-reporte">
              {lista.datos.datos.map((r) => (
                <li key={r.id}>
                  <Link to={`/reportes/${r.id}`} className="tarjeta-reporte">
                    <div className="tarjeta-reporte__foto">
                      {r.archivos.find((a) => a.tipo_archivo === 'imagen' && a.url)
                        ? <img src={r.archivos.find((a) => a.tipo_archivo === 'imagen' && a.url).url} alt="" loading="lazy" />
                        : <Icono n={r.archivos.length ? 'camara' : 'gota'} size={28} />}
                    </div>
                    <div className="tarjeta-reporte__cuerpo">
                      <div className="tarjeta-reporte__arriba"><span className="codigo">{r.codigo_publico}</span><EstadoBadge estado={r.estado} /></div>
                      <h3>{r.categoria.nombre}</h3>
                      <p>{r.descripcion}</p>
                      <small>{hace(r.creado_en)}{r.archivos.length > 0 && ` · ${r.archivos.length} ${r.archivos.length === 1 ? 'archivo' : 'archivos'}`}</small>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Paginacion paginacion={lista.datos.paginacion} onCambiar={(p) => { setPagina(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </div>
      )}
    </div>
  );
}
