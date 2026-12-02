import { API_URL } from '../config';
import { ApiError, mensajePorEstado } from './errores';
import { getToken, limpiarSesion, EVENTO_SESION_EXPIRADA } from './sesion';

function construirUrl(ruta, params) {
  const url = new URL(API_URL + ruta, window.location.origin);
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });
  return url.toString();
}

function cabeceras(extra = {}) {
  const h = { Accept: 'application/json', ...extra };
  const token = getToken();
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

function procesarRespuesta(status, texto) {
  let cuerpo = null;
  try { cuerpo = texto ? JSON.parse(texto) : null; } catch { /* respuesta no JSON */ }
  if (status >= 200 && status < 300) return cuerpo;
  if (status === 401) {
    limpiarSesion();
    window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
  }
  // Nunca mostramos trazas ni SQL: solo el mensaje estable de la API o uno genérico.
  const mensaje = status === 422
    ? (cuerpo?.mensaje || cuerpo?.message)
    : (cuerpo?.mensaje || mensajePorEstado(status));
  const errores = cuerpo?.errores || cuerpo?.errors || null;
  throw new ApiError(status, mensaje || mensajePorEstado(status), errores);
}

// JSON normal (GET, POST sin archivos).
export async function http(ruta, { method = 'GET', params, body } = {}) {
  let resp;
  try {
    resp = await fetch(construirUrl(ruta, params), {
      method,
      headers: cabeceras(body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined,
      // credentials: 'include', // ← activar si se elige sesión por cookie (Sanctum SPA)
    });
  } catch {
    throw new ApiError(0, mensajePorEstado(0));
  }
  return procesarRespuesta(resp.status, await resp.text());
}

// multipart/form-data con progreso de subida (fetch no lo ofrece, XHR sí).
export function subirFormulario(ruta, formData, onProgreso) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', construirUrl(ruta));
    const h = cabeceras();
    Object.entries(h).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    // xhr.withCredentials = true; // ← activar si se elige sesión por cookie
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgreso) onProgreso(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try { resolve(procesarRespuesta(xhr.status, xhr.responseText)); } catch (err) { reject(err); }
    };
    xhr.onerror = () => reject(new ApiError(0, mensajePorEstado(0)));
    xhr.send(formData);
  });
}

// Descarga protegida de fotos: los elementos img no pueden enviar Authorization por sí solos.
export async function descargarArchivo(url) {
  let respuesta;
  try {
    const token = getToken();
    respuesta = await fetch(url, {
      headers: { Accept: '*/*', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
  } catch {
    throw new ApiError(0, mensajePorEstado(0));
  }
  if (!respuesta.ok) throw new ApiError(respuesta.status, mensajePorEstado(respuesta.status));
  return URL.createObjectURL(await respuesta.blob());
}
