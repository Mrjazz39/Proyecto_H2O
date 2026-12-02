export const APP_NOMBRE = 'H2OReport';
export const API_URL = import.meta.env.VITE_API_URL || '/api/v1';
// El mock queda disponible solo si se activa expresamente en .env.local.
export const USAR_MOCK = (import.meta.env.VITE_USAR_MOCK ?? 'false') === 'true';

export const LIMITES = {
  maxArchivos: 5,
  maxTamanoMB: 5,
  maxVideoSegundos: 0,
  maxDescripcion: 1000,
  maxDireccion: 255,
  maxReferencia: 255,
  formatosImagen: ['image/jpeg', 'image/png', 'image/webp'],
  formatosVideo: [],
};

export const UMBRAL_PUBLICO = 3;
export const PERMITIR_EDITAR_REPORTE = false;
export const CENTRO_MAPA = [8.9824, -79.5199];
export const ZOOM_MAPA = 12;
export const ROLES = { ciudadano: 'ciudadano', personal: 'personal', admin: 'admin' };
