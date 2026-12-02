import { useCallback, useEffect, useRef, useState } from 'react';
import { mensajeDeError } from '../services/errores';

// Carga datos al montar o cuando cambian las dependencias. Ignora respuestas viejas.
export function useCargar(fn, deps = []) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: null });
  const seq = useRef(0);

  const cargar = useCallback(() => {
    const mi = ++seq.current;
    setEstado((s) => ({ ...s, cargando: true, error: null }));
    Promise.resolve()
      .then(fn)
      .then((datos) => { if (mi === seq.current) setEstado({ datos, cargando: false, error: null }); })
      .catch((e) => { if (mi === seq.current) setEstado({ datos: null, cargando: false, error: mensajeDeError(e) }); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { cargar(); }, [cargar]);
  return { ...estado, recargar: cargar };
}
