// Guarda la sesión del lado del navegador.
const K_TOKEN = 'aquareporta_token';
const K_USUARIO = 'aquareporta_usuario';

const seguro = (fn, def = null) => {
  try { return fn(); } catch { return def; }
};

export const getToken = () => seguro(() => sessionStorage.getItem(K_TOKEN));
export const getUsuario = () => seguro(() => JSON.parse(sessionStorage.getItem(K_USUARIO)));

export function guardarSesion({ token, usuario }) {
  seguro(() => {
    if (token) sessionStorage.setItem(K_TOKEN, token);
    sessionStorage.setItem(K_USUARIO, JSON.stringify(usuario));
  });
}

export function limpiarSesion() {
  seguro(() => {
    sessionStorage.removeItem(K_TOKEN);
    sessionStorage.removeItem(K_USUARIO);
  });
}

export const EVENTO_SESION_EXPIRADA = 'aquareporta:sesion-expirada';
