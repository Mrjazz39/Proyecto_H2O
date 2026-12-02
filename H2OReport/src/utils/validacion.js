import { LIMITES } from '../config';

// Ayudas de validación para el formulario. NO son la autoridad: axel debe validar de verdad
// y sus mensajes 422 siempre se muestran por campo. Estas reglas solo evitan viajes
// innecesarios al servidor. El mock del backend las reutiliza para imitar el 422.
export function validarReporte(v) {
  const e = {};
  const desc = (v.descripcion || '').trim();
  if (!desc) e.descripcion = ['La descripción es obligatoria.'];
  else if (desc.length > LIMITES.maxDescripcion)
    e.descripcion = [`La descripción no puede superar ${LIMITES.maxDescripcion} caracteres.`];

  if (!v.categoria_id) e.categoria_id = ['Elige una categoría.'];

  if (!['gps', 'mapa', 'direccion'].includes(v.metodo_ubicacion)) {
    e.metodo_ubicacion = ['Elige cómo indicar la ubicación.'];
  } else if (v.metodo_ubicacion === 'direccion') {
    if (!(v.direccion || '').trim()) e.direccion = ['Escribe la dirección.'];
  } else {
    const lat = Number(v.latitud);
    const lng = Number(v.longitud);
    const hay = v.latitud !== '' && v.latitud != null && v.longitud !== '' && v.longitud != null;
    if (!hay) {
      e.latitud = [v.metodo_ubicacion === 'gps' ? 'Usa tu ubicación actual para continuar.' : 'Marca el punto en el mapa.'];
    } else {
      if (!(lat >= -90 && lat <= 90)) e.latitud = ['La latitud debe estar entre -90 y 90.'];
      if (!(lng >= -180 && lng <= 180)) e.longitud = ['La longitud debe estar entre -180 y 180.'];
    }
  }
  if ((v.direccion || '').length > LIMITES.maxDireccion) e.direccion = [`Máximo ${LIMITES.maxDireccion} caracteres.`];
  if ((v.referencia_ubicacion || '').length > LIMITES.maxReferencia)
    e.referencia_ubicacion = [`Máximo ${LIMITES.maxReferencia} caracteres.`];
  return e;
}

export const tieneErrores = (e) => Object.keys(e || {}).length > 0;

// Une errores de varios nombres de campo (p. ej. archivos, archivos.0, archivos.1).
export function erroresDe(errores, prefijo) {
  return Object.entries(errores || {})
    .filter(([k]) => k === prefijo || k.startsWith(`${prefijo}.`))
    .flatMap(([, m]) => m);
}

// Revisa un archivo antes de añadirlo a la lista. Devuelve texto de error o null.
export function revisarArchivo(file, cantidadActual) {
  const esImg = LIMITES.formatosImagen.includes(file.type);
  const esVid = LIMITES.formatosVideo.includes(file.type);
  if (!esImg && !esVid) return `“${file.name}”: formato no permitido. Usa fotos JPG, PNG o WebP, o video MP4, MOV o WebM.`;
  if (cantidadActual >= LIMITES.maxArchivos) return `Puedes adjuntar hasta ${LIMITES.maxArchivos} archivos.`;
  if (file.size > LIMITES.maxTamanoMB * 1024 * 1024) return `“${file.name}”: supera ${LIMITES.maxTamanoMB} MB.`;
  return null;
}

// Lee la duración de un video en el navegador (solo orientativa; el backend la verifica).
export function duracionVideo(url) {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.onloadedmetadata = () => resolve(Number.isFinite(v.duration) ? Math.round(v.duration) : null);
    v.onerror = () => resolve(null);
    v.src = url;
  });
}
