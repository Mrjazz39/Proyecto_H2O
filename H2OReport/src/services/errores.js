export class ApiError extends Error {
  constructor(status, mensaje, errores = {}) {
    super(mensaje || 'No se pudo completar la solicitud.');
    this.name = 'ApiError';
    this.status = status;
    this.errores = errores || {};
  }
}

const MENSAJES = {
  0: 'No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez.',
  401: 'Tu sesión terminó. Ingresa de nuevo para continuar.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No encontramos lo que buscas.',
  413: 'Los archivos superan el tamaño permitido. Quita alguno e inténtalo otra vez.',
  429: 'Hiciste muchas solicitudes seguidas. Espera un momento y reintenta.',
  500: 'Algo falló de nuestro lado. Inténtalo de nuevo en unos minutos.',
};

export function mensajeDeError(e) {
  if (e instanceof ApiError) return e.message || MENSAJES[e.status] || MENSAJES[500];
  return MENSAJES[500];
}

export function mensajePorEstado(status) {
  return MENSAJES[status] || MENSAJES[500];
}
