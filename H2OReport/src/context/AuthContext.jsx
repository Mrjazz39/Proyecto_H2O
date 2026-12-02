import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api';
import { EVENTO_SESION_EXPIRADA, getToken, getUsuario, guardarSesion, limpiarSesion } from '../services/sesion';
import { USAR_MOCK } from '../config';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export const esInterno = (u) => !!u && (u.roles.includes('personal') || u.roles.includes('admin'));
export const esAdmin = (u) => !!u && u.roles.includes('admin');
export const esCiudadano = (u) => !!u && u.roles.includes('ciudadano');

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => getUsuario());

  const entrar = useCallback(async (datos, modo = 'login') => {
    const r = await (modo === 'registro' ? authApi.registro(datos) : authApi.login(datos));
    guardarSesion(r);
    setUsuario(r.usuario);
    return r.usuario;
  }, []);

  const salir = useCallback(async () => {
    await authApi.salir();
    limpiarSesion();
    setUsuario(null);
  }, []);

  // Si el servidor responde 401 en cualquier llamada, cerramos la sesión local.
  useEffect(() => {
    const alExpirar = () => setUsuario(null);
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, []);

  // Con la API real, refresca el perfil al abrir la app para no confiar en datos viejos.
  useEffect(() => {
    if (USAR_MOCK || !getToken()) return;
    authApi.usuarioActual().then((u) => { guardarSesion({ usuario: u }); setUsuario(u); }).catch(() => {});
  }, []);

  const valor = useMemo(() => ({ usuario, entrar, salir }), [usuario, entrar, salir]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
