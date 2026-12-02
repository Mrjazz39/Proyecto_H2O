import { API_URL, USAR_MOCK } from '../config';
import { http, subirFormulario, descargarArchivo } from './http';
import { getUsuario } from './sesion';
import { servidor as mock } from '../mocks/servidor';

const real = !USAR_MOCK;
const usuarioNormalizado = (u) => {
  if (!u) return u;
  const roles = (u.roles || []).map((r) => {
    if (r === 'personal_autorizado') return 'personal';
    if (r === 'admin_sistema') return 'admin';
    return r;
  });
  return { ...u, roles };
};
const normalizarSesion = (r) => ({
  token: r?.token,
  usuario: usuarioNormalizado(r?.usuario || r?.datos),
});

export const authApi = {
  login: async ({ correo, clave }) => real
    ? normalizarSesion(await http('/auth/login', { method: 'POST', body: { correo, contrasena: clave } }))
    : mock.login({ correo, clave }),
  registro: async ({ nombre, correo, clave, clave_confirmation }) => {
    if (!real) return mock.registro({ nombre, correo, clave, clave_confirmation });
    try {
      return normalizarSesion(await http('/auth/registro', {
        method: 'POST',
        body: { nombre, correo, contrasena: clave, confirmacion_contrasena: clave_confirmation },
      }));
    } catch (e) {
      if (e.errores) {
        e.errores.clave = e.errores.contrasena || e.errores.clave;
        e.errores.clave_confirmation = e.errores.confirmacion_contrasena || e.errores.clave_confirmation;
      }
      throw e;
    }
  },
  usuarioActual: async () => real
    ? usuarioNormalizado((await http('/usuario')).datos)
    : mock.usuarioActual(),
  salir: () => real ? http('/auth/salir', { method: 'POST' }).catch(() => null) : Promise.resolve(),
};

export const categoriasApi = {
  listar: () => real ? http('/categorias') : mock.categorias(),
};

export const catalogosApi = {
  obtener: async () => {
    if (!real) return mock.catalogos();
    const [areas, estados] = await Promise.all([http('/areas'), http('/estados')]);
    return { areas: areas.datos || [], estados: estados.datos || [] };
  },
};

function parametrosPaginacion(params = {}) {
  const { pagina, ...resto } = params;
  return { ...resto, page: pagina || params.page || 1 };
}
function esInterno() {
  const roles = getUsuario()?.roles || [];
  return roles.includes('personal') || roles.includes('admin') ||
    roles.includes('personal_autorizado') || roles.includes('admin_sistema');
}
async function cargarUrlsArchivos(reporte) {
  if (!reporte?.archivos?.length) return reporte;
  const archivos = await Promise.all(reporte.archivos.map(async (a) => {
    const enlace = a.enlace || a.url;
    if (!enlace || a.url?.startsWith('blob:') || a.url?.startsWith('data:')) return a;
    try {
      const url = new URL(enlace, window.location.origin).toString();
      const blobUrl = await descargarArchivo(url);
      return { ...a, url: blobUrl };
    } catch {
      return { ...a, url: null };
    }
  }));
  return { ...reporte, archivos };
}

export const reportesApi = {
  listar: (params) => {
    if (!real) return mock.listarReportes(params);
    const ruta = esInterno() ? '/reportes/internos' : '/reportes';
    return http(ruta, { params: parametrosPaginacion(params) });
  },
  ver: async (id) => {
    if (!real) return mock.verReporte(id).then((r) => r?.datos ?? r);
    const r = await http(`/reportes/${id}`);
    return cargarUrlsArchivos(r?.datos ?? r);
  },
  crear: (valores, archivos, onProgreso) => {
    if (!real) return mock.crearReporte(valores, archivos, onProgreso);
    const fd = new FormData();
    fd.append('descripcion', valores.descripcion.trim());
    fd.append('categoria_id', valores.categoria_id);
    // Laravel acepta mapa/direccion. La opción GPS del formulario también es una ubicación en mapa.
    fd.append('metodo_ubicacion', valores.metodo_ubicacion === 'direccion' ? 'direccion' : 'mapa');
    if (valores.metodo_ubicacion !== 'direccion') {
      fd.append('latitud', valores.latitud);
      fd.append('longitud', valores.longitud);
    }
    if ((valores.direccion || '').trim() && valores.metodo_ubicacion === 'direccion') fd.append('direccion', valores.direccion.trim());
    if ((valores.referencia_ubicacion || '').trim()) fd.append('referencia_ubicacion', valores.referencia_ubicacion.trim());
    archivos.forEach((a) => fd.append('archivos[]', a.file));
    return subirFormulario('/reportes', fd, onProgreso);
  },
};

export const tableroApi = {
  resumen: () => real ? http('/tablero/resumen') : mock.tableroInterno(),
};

export const publicoApi = {
  resumen: (params) => real ? http('/publico/tablero/resumen', { params }) : mock.publicoResumen(params),
  areas: (params) => real ? http('/publico/tablero/areas', { params }) : mock.publicoAreas(params),
};
