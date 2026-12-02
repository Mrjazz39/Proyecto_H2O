import Icono from './Icono';

// ---------- campo de formulario con errores por campo ----------
export function Campo({ etiqueta, ayuda, errores = [], htmlFor, children }) {
  return (
    <div className={`campo ${errores.length ? 'campo--error' : ''}`}>
      {etiqueta && <label htmlFor={htmlFor}>{etiqueta}</label>}
      {children}
      {ayuda && !errores.length && <p className="campo__ayuda">{ayuda}</p>}
      {errores.map((m, i) => (
        <p key={i} className="campo__error" role="alert">{m}</p>
      ))}
    </div>
  );
}

// ---------- estados de pantalla ----------
export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="estado-caja" role="status">
      <span className="gotita" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

export function ErrorCaja({ mensaje, onReintentar }) {
  return (
    <div className="estado-caja estado-caja--error" role="alert">
      <Icono n="alerta" size={28} />
      <p>{mensaje}</p>
      {onReintentar && <button className="btn btn--fantasma" onClick={onReintentar}>Reintentar</button>}
    </div>
  );
}

export function Vacio({ titulo, texto, accion }) {
  return (
    <div className="estado-caja">
      <Icono n="gota" size={30} />
      <h3>{titulo}</h3>
      {texto && <p>{texto}</p>}
      {accion}
    </div>
  );
}

// ---------- insignias ----------
export function EstadoBadge({ estado }) {
  return <span className="badge badge--estado"><i />{estado?.nombre || '—'}</span>;
}

export function PrioridadBadge({ prioridad }) {
  if (!prioridad) return <span className="badge badge--neutro">Sin prioridad</span>;
  const k = { Baja: 'baja', Media: 'media', Alta: 'alta', Urgente: 'urgente' }[prioridad.nombre] || 'media';
  return <span className={`badge badge--prio badge--${k}`}>{prioridad.nombre}</span>;
}

// ---------- paginación ----------
export function Paginacion({ paginacion, onCambiar }) {
  if (!paginacion || paginacion.ultima_pagina <= 1) {
    return paginacion ? <p className="paginacion__resumen">{paginacion.total} {paginacion.total === 1 ? 'resultado' : 'resultados'}</p> : null;
  }
  const { pagina_actual: p, ultima_pagina: u, total, por_pagina } = paginacion;
  const desde = (p - 1) * por_pagina + 1;
  const hasta = Math.min(p * por_pagina, total);
  return (
    <nav className="paginacion" aria-label="Paginación">
      <p className="paginacion__resumen">Mostrando {desde}–{hasta} de {total}</p>
      <div>
        <button className="btn btn--fantasma btn--sm" disabled={p <= 1} onClick={() => onCambiar(p - 1)}>Anterior</button>
        <span className="paginacion__pagina">Página {p} de {u}</span>
        <button className="btn btn--fantasma btn--sm" disabled={p >= u} onClick={() => onCambiar(p + 1)}>Siguiente</button>
      </div>
    </nav>
  );
}

// ---------- encabezado de página ----------
export function EncabezadoPagina({ titulo, texto, acciones }) {
  return (
    <header className="encabezado-pagina">
      <div>
        <h1>{titulo}</h1>
        {texto && <p>{texto}</p>}
      </div>
      {acciones && <div className="encabezado-pagina__acciones">{acciones}</div>}
    </header>
  );
}

// ---------- tarjeta de cifra ----------
export function Cifra({ valor, etiqueta, nota, tono }) {
  return (
    <div className={`cifra ${tono ? `cifra--${tono}` : ''}`}>
      <strong>{valor}</strong>
      <span>{etiqueta}</span>
      {nota && <small>{nota}</small>}
    </div>
  );
}
