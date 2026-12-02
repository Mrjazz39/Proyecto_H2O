// Backend FALSO que vive en el navegador. Imita el contrato de la guía (nombres, formas,
// códigos HTTP, paginación y reglas de acceso por rol) para poder construir la interfaz
// sin Laravel. Datos 100 % ficticios. Se desactiva con VITE_USAR_MOCK=false.

import { ApiError } from '../services/errores';
import { getUsuario } from '../services/sesion';
import { validarReporte, tieneErrores } from '../utils/validacion';
import { LIMITES, UMBRAL_PUBLICO } from '../config';

const espera = (ms = 300) => new Promise((r) => setTimeout(r, ms + Math.random() * 250));

// ---------- catálogos ----------
const CATEGORIAS = [
  { id: 1, nombre: 'Fuga de agua', descripcion: 'Agua que se escapa de una tubería o conexión.' },
  { id: 2, nombre: 'Tubería dañada', descripcion: 'Tubo roto, aplastado o expuesto.' },
  { id: 3, nombre: 'Baja presión', descripcion: 'El agua llega con muy poca fuerza.' },
  { id: 4, nombre: 'Inundación', descripcion: 'Acumulación de agua en calle o terreno.' },
  { id: 5, nombre: 'Otro', descripcion: null },
];
const ESTADOS = [{ id: 1, nombre: 'Reportado' }];
const PRIORIDADES = [
  { id: 1, nombre: 'Baja' }, { id: 2, nombre: 'Media' }, { id: 3, nombre: 'Alta' }, { id: 4, nombre: 'Urgente' },
];
// Centros aproximados de zonas amplias (nunca puntos exactos de reportes).
const AREAS = [
  { id: 1, nombre: 'Zona Norte', centro: { latitud: 9.06, longitud: -79.5 } },
  { id: 2, nombre: 'Zona Centro', centro: { latitud: 8.98, longitud: -79.52 } },
  { id: 3, nombre: 'Zona Sur', centro: { latitud: 8.92, longitud: -79.53 } },
  { id: 4, nombre: 'Zona Este', centro: { latitud: 9.0, longitud: -79.43 } },
  { id: 5, nombre: 'Zona Oeste', centro: { latitud: 8.96, longitud: -79.62 } },
];

// ---------- usuarios ----------
const K_USU = 'aquareporta_mock_usuarios';
const K_REP = 'aquareporta_mock_reportes';
const leerLS = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

const USUARIOS_BASE = [
  { id: 1, nombre: 'Admin Demo', correo: 'admin@demo.com', clave: 'demo1234', roles: ['admin'] },
  { id: 2, nombre: 'Personal Demo', correo: 'personal@demo.com', clave: 'demo1234', roles: ['personal'] },
  { id: 3, nombre: 'Ciudadana Demo', correo: 'ciudadano@demo.com', clave: 'demo1234', roles: ['ciudadano'] },
];
const todosUsuarios = () => [...USUARIOS_BASE, ...leerLS(K_USU)];
const sinClave = ({ clave, ...u }) => u;

// ---------- datos de ejemplo ----------
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fotoSvg(sem, etiqueta) {
  const h = 190 + ((sem * 37) % 40);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 420'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='hsl(${h},55%,28%)'/><stop offset='1' stop-color='hsl(${h + 20},70%,52%)'/></linearGradient></defs><rect width='640' height='420' fill='url(#g)'/><g fill='none' stroke='rgba(255,255,255,.22)' stroke-width='2'><path d='M0 300c80-40 160 40 240 0s160-40 240 0 120 30 160 0'/><path d='M0 340c80-40 160 40 240 0s160-40 240 0 120 30 160 0'/><path d='M0 380c80-40 160 40 240 0s160-40 240 0 120 30 160 0'/></g><path d='M320 110s48 52 48 92a48 48 0 0 1-96 0c0-40 48-92 48-92z' fill='rgba(255,255,255,.85)'/><text x='320' y='295' font-family='sans-serif' font-size='22' fill='rgba(255,255,255,.8)' text-anchor='middle'>${etiqueta}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const TEXTOS = {
  1: ['Hay una fuga constante junto a la acera, el agua corre hasta la esquina.', 'Sale agua del medidor desde ayer y el charco crece.', 'Fuga en la conexión de la esquina, se escucha el chorro.'],
  2: ['Se ve el tubo roto en la zanja, quedó expuesto tras la obra.', 'Un camión aplastó la tubería y quedó torcida.', 'Tubería oxidada con goteo visible detrás de la tienda.'],
  3: ['Desde hace tres días el agua sale muy débil en toda la cuadra.', 'No sube el agua al segundo piso, solo gotea.', 'La presión baja cada tarde en el edificio.'],
  4: ['La calle se inunda y no se puede pasar a pie.', 'Agua acumulada frente a la escuela, huele mal.', 'El drenaje no da abasto, entra agua al portón.'],
  5: ['El agua sale con color marrón por la mañana.', 'Hay una tapa de registro abierta y con agua.', 'Sonido fuerte en la tubería al abrir la llave.'],
};
const DIRECCIONES = ['Calle principal', 'Avenida del Parque', 'Calle 5 con Av. Central', 'Barrio Las Flores', 'Urbanización El Roble', 'Calle del Mercado'];
const REFERENCIAS = ['Frente a la escuela', 'Junto a la parada de bus', 'Esquina de la farmacia', 'Detrás de la iglesia', null, null];

function generarIA(rep, rnd) {
  const mismo = rnd() > 0.28;
  const sug = mismo ? rep.categoria : CATEGORIAS[Math.floor(rnd() * CATEGORIAS.length)];
  const prio = PRIORIDADES[Math.floor(rnd() * PRIORIDADES.length)];
  return {
    categoria_sugerida: { id: sug.id, nombre: sug.nombre },
    prioridad_sugerida: { id: prio.id, nombre: prio.nombre },
    confianza: Math.round((0.55 + rnd() * 0.42) * 100) / 100,
    version_modelo: 'agua-clasificador-0.3',
  };
}

function semilla() {
  const rnd = mulberry32(2026);
  const ahora = Date.now();
  const lista = [];
  const duenos = [3, 3, 3, 3, 3, 3, 10, 11, 12, 13, 14, 15, 16, 17];
  for (let i = 1; i <= 42; i++) {
    const cat = CATEGORIAS[Math.floor(rnd() * CATEGORIAS.length)];
    const area = AREAS[Math.floor(rnd() * AREAS.length)];
    const metodo = ['gps', 'mapa', 'direccion'][Math.floor(rnd() * 3)];
    const dias = Math.floor(Math.pow(rnd(), 1.4) * 150);
    const creado = new Date(ahora - dias * 86400000 - Math.floor(rnd() * 80000000));
    const tx = TEXTOS[cat.id];
    const nFotos = Math.floor(rnd() * 3) + (rnd() > 0.2 ? 1 : 0);
    const archivos = [];
    for (let f = 0; f < nFotos; f++) {
      archivos.push({
        id: i * 10 + f, tipo_archivo: 'imagen', tipo_mime: 'image/jpeg',
        tamano_bytes: 400000 + Math.floor(rnd() * 900000), duracion_segundos: null,
        url: fotoSvg(i + f, cat.nombre),
      });
    }
    if (rnd() > 0.85) {
      archivos.push({ id: i * 10 + 9, tipo_archivo: 'video', tipo_mime: 'video/mp4', tamano_bytes: 8400000, duracion_segundos: 24, url: null });
    }
    const rep = {
      id: i,
      codigo_publico: `AGUA-${creado.getFullYear()}-${String(i).padStart(4, '0')}`,
      ciudadano_id: duenos[Math.floor(rnd() * duenos.length)],
      descripcion: tx[Math.floor(rnd() * tx.length)],
      categoria: { id: cat.id, nombre: cat.nombre },
      metodo_ubicacion: metodo,
      latitud: metodo === 'direccion' ? null : +(area.centro.latitud + (rnd() - 0.5) * 0.05).toFixed(6),
      longitud: metodo === 'direccion' ? null : +(area.centro.longitud + (rnd() - 0.5) * 0.05).toFixed(6),
      direccion: metodo === 'direccion' || rnd() > 0.6 ? DIRECCIONES[Math.floor(rnd() * DIRECCIONES.length)] : null,
      referencia_ubicacion: REFERENCIAS[Math.floor(rnd() * REFERENCIAS.length)],
      area_id: area.id,
      estado: ESTADOS[0],
      archivos,
      creado_en: creado.toISOString(),
      actualizado_en: creado.toISOString(),
    };
    const r = rnd();
    const ia = generarIA({ ...rep, categoria: cat }, rnd);
    rep._ia = r < 0.06 ? { estado_analisis: 'pendiente' }
      : r < 0.14 ? { estado_analisis: 'fallido', version_modelo: ia.version_modelo }
      : { ...ia, estado_analisis: 'completado', analizado_en: new Date(creado.getTime() + 45000).toISOString() };
    lista.push(rep);
  }
  return lista;
}

const blobs = new Map(); // vistas previas de archivos subidos en esta sesión
let REPORTES = null;
function db() {
  if (!REPORTES) {
    const propios = leerLS(K_REP).map((r) => ({
      ...r, archivos: r.archivos.map((a) => ({ ...a, url: blobs.get(a.id) || null })),
    }));
    REPORTES = [...semilla(), ...propios];
  }
  return REPORTES;
}
function persistir() {
  guardarLS(K_REP, db().filter((r) => r.id > 1000).map((r) => ({ ...r, archivos: r.archivos.map((a) => ({ ...a, url: null })) })));
}

// ---------- salida ----------
function iaVisible(r) {
  // Un reporte recién creado pasa de "pendiente" a "completado" a los 6 s, para ver el cambio.
  if (r._ia.estado_analisis === 'pendiente' && r.id > 1000 && Date.now() - new Date(r.creado_en).getTime() > 6000) {
    const rnd = mulberry32(r.id);
    const cat = CATEGORIAS.find((c) => c.id === r.categoria.id);
    r._ia = { ...generarIA({ categoria: cat }, rnd), estado_analisis: 'completado', analizado_en: new Date().toISOString() };
  }
  return r._ia;
}

function serializar(r, usuario) {
  const interno = usuario.roles.includes('personal') || usuario.roles.includes('admin');
  const { ciudadano_id, area_id, _ia, ...base } = r; // ciudadano_id nunca sale hacia el navegador
  return {
    ...base,
    area: interno ? AREAS.filter((a) => a.id === area_id).map(({ id, nombre }) => ({ id, nombre }))[0] || null : null,
    analisis_ia: iaVisible(r),
  };
}

function exigirUsuario() {
  const u = getUsuario();
  if (!u) throw new ApiError(401, 'No autenticado.');
  return u;
}
const esInterno = (u) => u.roles.includes('personal') || u.roles.includes('admin');
const puedeVer = (r, u) => esInterno(u) || r.ciudadano_id === u.id;

// ---------- API falsa ----------
export const servidor = {
  async login({ correo, clave }) {
    await espera();
    const u = todosUsuarios().find((x) => x.correo.toLowerCase() === String(correo).trim().toLowerCase());
    if (!u || u.clave !== clave) {
      throw new ApiError(422, 'Revisa los datos ingresados.', { correo: ['Correo o contraseña incorrectos.'] });
    }
    return { token: `mock-${u.id}`, usuario: sinClave(u) };
  },

  async registro({ nombre, correo, clave, clave_confirmation }) {
    await espera();
    const errores = {};
    if (!String(nombre || '').trim()) errores.nombre = ['El nombre es obligatorio.'];
    if (!/^\S+@\S+\.\S+$/.test(correo || '')) errores.correo = ['Escribe un correo válido.'];
    else if (todosUsuarios().some((x) => x.correo.toLowerCase() === correo.toLowerCase())) errores.correo = ['Ese correo ya está registrado.'];
    if (!clave || clave.length < 8) errores.clave = ['La contraseña debe tener al menos 8 caracteres.'];
    else if (clave !== clave_confirmation) errores.clave = ['Las contraseñas no coinciden.'];
    if (Object.keys(errores).length) throw new ApiError(422, 'Revisa los datos ingresados.', errores);
    const nuevo = { id: 100 + leerLS(K_USU).length, nombre: nombre.trim(), correo, clave, roles: ['ciudadano'] };
    guardarLS(K_USU, [...leerLS(K_USU), nuevo]);
    return { token: `mock-${nuevo.id}`, usuario: sinClave(nuevo) };
  },

  async usuarioActual() {
    await espera(100);
    return exigirUsuario();
  },

  async categorias() {
    await espera(150);
    return { datos: CATEGORIAS };
  },

  async catalogos() {
    await espera(100);
    return { areas: AREAS.map(({ id, nombre }) => ({ id, nombre })), estados: ESTADOS, prioridades: PRIORIDADES };
  },

  async listarReportes(p = {}) {
    await espera();
    const u = exigirUsuario();
    let filas = db().filter((r) => puedeVer(r, u));
    if (p.estado_id) filas = filas.filter((r) => r.estado.id === Number(p.estado_id));
    if (p.categoria_id) filas = filas.filter((r) => r.categoria.id === Number(p.categoria_id));
    if (p.area_id) {
      if (!esInterno(u)) throw new ApiError(403, 'No tienes permiso para esto.');
      filas = filas.filter((r) => r.area_id === Number(p.area_id));
    }
    if (p.desde) filas = filas.filter((r) => new Date(r.creado_en) >= new Date(p.desde));
    if (p.hasta) filas = filas.filter((r) => new Date(r.creado_en) <= new Date(p.hasta));
    filas.sort((a, b) => new Date(b.creado_en) - new Date(a.creado_en));
    const porPagina = Math.min(Math.max(Number(p.por_pagina) || 15, 1), 50);
    const total = filas.length;
    const ultima = Math.max(1, Math.ceil(total / porPagina));
    const pagina = Math.min(Math.max(Number(p.pagina) || 1, 1), ultima);
    return {
      datos: filas.slice((pagina - 1) * porPagina, pagina * porPagina).map((r) => serializar(r, u)),
      paginacion: { pagina_actual: pagina, por_pagina: porPagina, ultima_pagina: ultima, total },
    };
  },

  async verReporte(id) {
    await espera();
    const u = exigirUsuario();
    const r = db().find((x) => x.id === Number(id));
    // 404 también cuando existe pero no es tuyo: así no se revela su existencia.
    if (!r || !puedeVer(r, u)) throw new ApiError(404, 'No encontramos ese reporte.');
    return { datos: serializar(r, u) };
  },

  async crearReporte(valores, archivos, onProgreso) {
    const u = exigirUsuario();
    if (!u.roles.includes('ciudadano')) throw new ApiError(403, 'Solo la ciudadanía puede crear reportes.');
    for (let p = 0; p <= 100; p += 20) { onProgreso?.(p); await espera(archivos.length ? 120 : 30); }

    const errores = validarReporte(valores);
    if (valores.categoria_id && !CATEGORIAS.some((c) => c.id === Number(valores.categoria_id))) {
      errores.categoria_id = ['La categoría elegida no existe o no está activa.'];
    }
    archivos.forEach((a, i) => {
      if (a.file.size > LIMITES.maxTamanoMB * 1024 * 1024) errores[`archivos.${i}`] = [`El archivo ${i + 1} es demasiado grande.`];
    });
    if (tieneErrores(errores)) throw new ApiError(422, 'Revisa los datos ingresados.', errores);

    const id = 1000 + db().filter((r) => r.id > 1000).length + 1;
    const ahora = new Date();
    const cat = CATEGORIAS.find((c) => c.id === Number(valores.categoria_id));
    const usaCoord = valores.metodo_ubicacion !== 'direccion';
    const metas = archivos.map((a, i) => {
      const aid = id * 10 + i;
      blobs.set(aid, a.url);
      return {
        id: aid, tipo_archivo: a.tipo, tipo_mime: a.file.type, tamano_bytes: a.file.size,
        duracion_segundos: a.duracion ?? null, url: a.url,
      };
    });
    const rep = {
      id,
      codigo_publico: `AGUA-${ahora.getFullYear()}-${String(id - 1000 + 42).padStart(4, '0')}`,
      ciudadano_id: u.id,
      descripcion: valores.descripcion.trim(),
      categoria: { id: cat.id, nombre: cat.nombre },
      metodo_ubicacion: valores.metodo_ubicacion,
      latitud: usaCoord ? Number(valores.latitud) : null,
      longitud: usaCoord ? Number(valores.longitud) : null,
      direccion: (valores.direccion || '').trim() || null,
      referencia_ubicacion: (valores.referencia_ubicacion || '').trim() || null,
      area_id: AREAS[id % AREAS.length].id,
      estado: ESTADOS[0],
      archivos: metas,
      creado_en: ahora.toISOString(),
      actualizado_en: ahora.toISOString(),
      _ia: { estado_analisis: 'pendiente' },
    };
    db().push(rep);
    persistir();
    return {
      mensaje: 'Reporte enviado correctamente',
      reporte: { id, codigo_publico: rep.codigo_publico, estado: rep.estado, creado_en: rep.creado_en, analisis_ia: { estado_analisis: 'pendiente' } },
    };
  },

  async tableroInterno() {
    await espera();
    const u = exigirUsuario();
    if (!esInterno(u)) throw new ApiError(403, 'No tienes permiso para esto.');
    const filas = db();
    const hace7 = Date.now() - 7 * 86400000;
    const cuenta = (arr, f) => arr.reduce((m, x) => { const k = f(x); m[k] = (m[k] || 0) + 1; return m; }, {});
    const ias = filas.map((r) => iaVisible(r));
    const porCat = cuenta(filas, (r) => r.categoria.id);
    const porArea = cuenta(filas, (r) => r.area_id);
    const porPrio = cuenta(ias.filter((i) => i.prioridad_sugerida), (i) => i.prioridad_sugerida.id);
    const meses = {};
    filas.forEach((r) => { const k = r.creado_en.slice(0, 7); meses[k] = (meses[k] || 0) + 1; });
    const discrepancias = filas.filter((r, i) => ias[i].categoria_sugerida && ias[i].categoria_sugerida.id !== r.categoria.id).length;
    return {
      totales: {
        total: filas.length,
        reportados: filas.filter((r) => r.estado.id === 1).length,
        ultimos_7_dias: filas.filter((r) => new Date(r.creado_en).getTime() >= hace7).length,
        analisis_pendientes: ias.filter((i) => i.estado_analisis === 'pendiente').length,
        prioridad_alta: ias.filter((i) => i.prioridad_sugerida && i.prioridad_sugerida.id >= 3).length,
        discrepancias_ia: discrepancias,
      },
      por_categoria: CATEGORIAS.map((c) => ({ categoria: { id: c.id, nombre: c.nombre }, total: porCat[c.id] || 0 })),
      por_area: AREAS.map((a) => ({ area: { id: a.id, nombre: a.nombre }, total: porArea[a.id] || 0 })),
      por_prioridad_ia: PRIORIDADES.map((p) => ({ prioridad: p, total: porPrio[p.id] || 0 })),
      por_periodo: Object.keys(meses).sort().map((k) => ({ periodo: k, total: meses[k] })),
    };
  },

  async publicoResumen(p = {}) {
    await espera();
    const desde = p.desde ? new Date(p.desde) : new Date(0);
    const hasta = p.hasta ? new Date(p.hasta) : new Date();
    const filas = db().filter((r) => { const d = new Date(r.creado_en); return d >= desde && d <= hasta; });
    const meses = {};
    filas.forEach((r) => { const k = r.creado_en.slice(0, 7); meses[k] = (meses[k] || 0) + 1; });
    return {
      total: filas.length,
      por_categoria: CATEGORIAS.map((c) => {
        const n = filas.filter((r) => r.categoria.id === c.id).length;
        return { categoria: { id: c.id, nombre: c.nombre }, total: n < UMBRAL_PUBLICO ? null : n, suprimido: n < UMBRAL_PUBLICO };
      }),
      por_periodo: Object.keys(meses).sort().map((k) => ({ periodo: k, total: meses[k] < UMBRAL_PUBLICO ? null : meses[k], suprimido: meses[k] < UMBRAL_PUBLICO })),
    };
  },

  async publicoAreas(p = {}) {
    await espera();
    const desde = p.desde ? new Date(p.desde) : new Date(0);
    const hasta = p.hasta ? new Date(p.hasta) : new Date();
    const filas = db().filter((r) => { const d = new Date(r.creado_en); return d >= desde && d <= hasta; });
    return {
      datos: AREAS.map((a) => {
        const n = filas.filter((r) => r.area_id === a.id).length;
        return { area: { id: a.id, nombre: a.nombre }, centro: a.centro, total: n < UMBRAL_PUBLICO ? null : n, suprimido: n < UMBRAL_PUBLICO };
      }),
    };
  },
};
