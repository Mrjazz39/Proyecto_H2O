import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icono from '../components/Icono';
import { MapaPunto } from '../components/Mapa';
import { Cargando, ErrorCaja, EstadoBadge, PrioridadBadge } from '../components/Piezas';
import { esInterno, useAuth } from '../context/AuthContext';
import { reportesApi } from '../services/api';
import { useCargar } from '../utils/hooks';
import { bytes, fechaHora, porcentaje } from '../utils/formato';
import { PERMITIR_EDITAR_REPORTE } from '../config';

const METODO = { gps: 'Ubicación del dispositivo', mapa: 'Punto marcado en el mapa', direccion: 'Dirección escrita' };

function TarjetaIA({ ia, categoriaElegida }) {
  if (!ia) return null;
  const dif = ia.categoria_sugerida && ia.categoria_sugerida.id !== categoriaElegida.id;
  return (
    <section className="tarjeta tarjeta--ia" aria-labelledby="t-ia">
      <h2 id="t-ia"><Icono n="chispas" size={18} /> Sugerencia de la IA</h2>
      {ia.estado_analisis === 'pendiente' && <p className="texto-suave">Analizando las fotos… vuelve a abrir este reporte en unos segundos.</p>}
      {ia.estado_analisis === 'fallido' && <p className="texto-suave">No se pudo analizar este reporte. Revísalo manualmente.</p>}
      {ia.estado_analisis === 'completado' && (
        <>
          <div className="ia-comparar">
            <div><small>Eligió la persona</small><b>{categoriaElegida.nombre}</b></div>
            <div className={dif ? 'ia-comparar--dif' : ''}><small>Sugiere la IA</small><b>{ia.categoria_sugerida?.nombre}</b></div>
          </div>
          {dif && <p className="aviso aviso--info">La IA sugiere otra categoría. La elegida por la persona se conserva; tú decides.</p>}
          <div className="ia-fila"><span>Prioridad sugerida</span><PrioridadBadge prioridad={ia.prioridad_sugerida} /></div>
          <div className="ia-fila">
            <span>Confianza</span>
            <span className="confianza"><span style={{ width: porcentaje(ia.confianza) }} /></span>
            <b>{porcentaje(ia.confianza)}</b>
          </div>
          <small className="texto-suave">Modelo {ia.version_modelo} · {fechaHora(ia.analizado_en)}</small>
        </>
      )}
    </section>
  );
}

export default function DetalleReporte() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const { datos: r, cargando, error, recargar } = useCargar(() => reportesApi.ver(id), [id]);
  const [grande, setGrande] = useState(null);
  const interno = esInterno(usuario);

  useEffect(() => () => {
    (r?.archivos || []).forEach((archivo) => {
      if (archivo.url?.startsWith('blob:')) URL.revokeObjectURL(archivo.url);
    });
  }, [r]);

  if (cargando) return <div className="pagina"><Cargando texto="Abriendo el reporte…" /></div>;
  if (error) return <div className="pagina"><ErrorCaja mensaje={error} onReintentar={recargar} /></div>;

  const punto = r.latitud != null && r.longitud != null ? { lat: r.latitud, lng: r.longitud } : null;
  const atras = interno ? '/panel/cola' : '/mis-reportes';

  return (
    <div className="pagina">
      <Link to={atras} className="enlace-atras">← Volver a {interno ? 'la cola' : 'mis reportes'}</Link>
      <header className="detalle__cabeza">
        <div>
          <span className="codigo codigo--grande">{r.codigo_publico}</span>
          <h1>{r.categoria.nombre}</h1>
          <p className="texto-suave">Enviado el {fechaHora(r.creado_en)}</p>
        </div>
        <div className="detalle__estado">
          <EstadoBadge estado={r.estado} />
          {PERMITIR_EDITAR_REPORTE && !interno && <button className="btn btn--fantasma btn--sm"><Icono n="editar" size={16} /> Editar</button>}
        </div>
      </header>

      <div className="detalle">
        <div className="detalle__principal">
          <section className="tarjeta">
            <h2>Descripción</h2>
            <p className="descripcion">{r.descripcion}</p>
          </section>

          <section className="tarjeta">
            <h2>Ubicación</h2>
            <p className="meta"><Icono n="pin" size={16} /> {METODO[r.metodo_ubicacion]}{r.area && <> · <b>{r.area.nombre}</b></>}</p>
            {r.direccion && <p>{r.direccion}</p>}
            {r.referencia_ubicacion && <p className="texto-suave">Referencia: {r.referencia_ubicacion}</p>}
            {punto && <MapaPunto valor={punto} soloLectura alto={260} />}
            {punto && <p className="coordenadas"><Icono n="candado" size={14} /> Coordenadas privadas: {punto.lat}, {punto.lng}</p>}
          </section>

          <section className="tarjeta">
            <h2>Archivos {r.archivos.length > 0 && <small>({r.archivos.length})</small>}</h2>
            {r.archivos.length === 0 ? (
              <p className="texto-suave">Este reporte no tiene archivos.</p>
            ) : (
              <ul className="galeria">
                {r.archivos.map((a) => (
                  <li key={a.id}>
                    {a.tipo_archivo === 'imagen' && a.url ? (
                      <button onClick={() => setGrande(a)} aria-label="Ampliar foto"><img src={a.url} alt="Foto del reporte" loading="lazy" /></button>
                    ) : a.tipo_archivo === 'video' && a.url ? (
                      <video src={a.url} controls preload="metadata" />
                    ) : (
                      <div className="galeria__nada"><Icono n={a.tipo_archivo === 'video' ? 'video' : 'camara'} size={26} /><span>{a.tipo_archivo === 'video' ? 'Video' : 'Foto'} no disponible en esta vista</span></div>
                    )}
                    <small>{a.tipo_archivo === 'video' && a.duracion_segundos ? `${a.duracion_segundos} s · ` : ''}{bytes(a.tamano_bytes)}</small>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="detalle__lateral">
          {interno ? <TarjetaIA ia={r.analisis_ia} categoriaElegida={r.categoria} /> : (
            <section className="tarjeta">
              <h2>¿Qué sigue?</h2>
              <p>Tu reporte quedó en estado <b>{r.estado.nombre}</b>. El personal autorizado lo revisará.</p>
              <p className="texto-suave">Guarda tu código <b>{r.codigo_publico}</b> para consultarlo cuando quieras.</p>
            </section>
          )}
          <section className="tarjeta tarjeta--suave">
            <h2>Detalles</h2>
            <dl className="datos">
              <div><dt>Recibido</dt><dd>{fechaHora(r.creado_en)}</dd></div>
              <div><dt>Actualizado</dt><dd>{fechaHora(r.actualizado_en)}</dd></div>
            </dl>
          </section>
        </aside>
      </div>

      {grande && (
        <div className="visor" role="dialog" aria-modal="true" aria-label="Foto ampliada" onClick={() => setGrande(null)}>
          <button className="visor__cerrar" aria-label="Cerrar"><Icono n="x" size={22} /></button>
          <img src={grande.url} alt="Foto del reporte ampliada" />
        </div>
      )}
    </div>
  );
}
