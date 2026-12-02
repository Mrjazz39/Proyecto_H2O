
import { useMemo, useState } from 'react';
import {
  ClipboardList,
  Trophy,
  MapPinned
} from 'lucide-react';

import Icono from '../components/Icono';
import { BarrasH, LineaMensual } from '../components/Graficos';
import { MapaZonas } from '../components/Mapa';
import { Cargando, EncabezadoPagina, ErrorCaja } from '../components/Piezas';
import { publicoApi } from '../services/api';
import { useCargar } from '../utils/hooks';
import { inicioDelDiaISO } from '../utils/formato';

const PERIODOS = [
  { id: '30', t: '30 días', dias: 30 },
  { id: '90', t: '3 meses', dias: 90 },
  { id: '180', t: '6 meses', dias: 180 },
  { id: 'todo', t: 'Todo', dias: null },
];

const COLORES = [
  '#078bc4',
  '#08b6c9',
  '#16b4a2',
  '#6865ed',
  '#94a3b8',
];

export default function Portal() {
  const [periodo, setPeriodo] = useState('90');

  const params = useMemo(() => {
    const p = PERIODOS.find((x) => x.id === periodo);

    return p.dias
      ? {
          desde: inicioDelDiaISO(
            new Date(Date.now() - p.dias * 86400000)
              .toISOString()
              .slice(0, 10)
          )
        }
      : {};
  }, [periodo]);

  const resumen = useCargar(
    () => publicoApi.resumen(params),
    [params]
  );

  const areas = useCargar(
    () => publicoApi.areas(params),
    [params]
  );

  const datos = resumen.datos;
  const zonas = areas.datos?.datos || [];

  const categorias = datos?.por_categoria || [];
  const periodos = datos?.por_periodo || [];

  const catTop = [...categorias]
    .filter((c) => c.total != null)
    .sort((a, b) => b.total - a.total)[0];

  const zonasOrdenadas = [...zonas].sort(
    (a, b) => (b.total ?? -1) - (a.total ?? -1)
  );

  const zonaTop = zonasOrdenadas.find(
    (z) => z.total != null
  );

  const maxZona = Math.max(
    1,
    ...zonas.map((z) => z.total || 0)
  );

  return (
    <div className="pagina pagina--ancha portal-dashboard">

      <EncabezadoPagina
        titulo="Portal público"
        texto="Cómo están los reportes de agua en la ciudad. Totales por zona amplia, sin datos personales."
        acciones={
          <div
            className="segmentos segmentos--chico"
            role="group"
            aria-label="Periodo"
          >
            {PERIODOS.map((p) => (
              <button
                key={p.id}
                className={periodo === p.id ? 'segmentos--on' : ''}
                aria-pressed={periodo === p.id}
                onClick={() => setPeriodo(p.id)}
              >
                {p.t}
              </button>
            ))}
          </div>
        }
      />

      {(resumen.error || areas.error) && (
        <ErrorCaja
          mensaje={resumen.error || areas.error}
          onReintentar={() => {
            resumen.recargar();
            areas.recargar();
          }}
        />
      )}

      {resumen.cargando && !datos && (
        <Cargando texto="Cargando datos públicos…" />
      )}

      {datos && (
        <>
          {/* TARJETAS SUPERIORES */}

          <div className="portal-metricas">

            <article className="portal-metrica">
              <div className="portal-metrica__icono portal-metrica__icono--azul">
                <ClipboardList size={21} />
              </div>

              <div>
                <strong>{datos.total}</strong>
                <span>Reportes registrados</span>
              </div>
            </article>

            <article className="portal-metrica">
              <div className="portal-metrica__icono portal-metrica__icono--verde">
                <Trophy size={21} />
              </div>

              <div>
                <strong className="portal-metrica__texto">
                  {catTop?.categoria.nombre || '—'}
                </strong>
                <span>Categoría más frecuente</span>
              </div>
            </article>

            <article className="portal-metrica">
              <div className="portal-metrica__icono portal-metrica__icono--violeta">
                <MapPinned size={21} />
              </div>

              <div>
                <strong className="portal-metrica__texto">
                  {zonaTop?.area.nombre || '—'}
                </strong>
                <span>Zona con más reportes</span>
              </div>
            </article>

          </div>

          {/* GRAFICAS CENTRALES */}

          <div className="portal-graficas">

            <section className="tarjeta portal-panel">
              <h2>Reportes por categoría</h2>

              <BarrasH
                items={categorias.map((c, i) => ({
                  etiqueta: c.categoria.nombre,
                  valor: c.total,
                  color: COLORES[i % COLORES.length]
                }))}
              />
            </section>

            <section className="tarjeta portal-panel">
              <h2>Evolución por mes</h2>

              <LineaMensual items={periodos} />
            </section>

          </div>

          {/* MAPA Y RANKING */}

          {areas.datos && (
            <section className="tarjeta portal-panel portal-zonas">

              <h2>Reportes por zona</h2>

              <div className="portal-zonas__contenido">

                {/* MAPA ORIGINAL: NO MODIFICAR */}

                <div className="portal-zonas__mapa">
                  <MapaZonas zonas={zonas} alto={315} />
                </div>

                {/* RANKING DE ZONAS */}

                <ol className="portal-ranking">
                  {zonasOrdenadas.map((z) => (
                    <li key={z.id}>

                      <div className="portal-ranking__fila">
                        <span>{z.area.nombre}</span>

                        <strong>
                          {z.total == null ? 'pocos' : z.total}
                        </strong>
                      </div>

                      <div className="portal-ranking__pista">
                        {z.total == null ? (
                          <i className="portal-ranking__oculta" />
                        ) : (
                          <i
                            style={{
                              width: `${(z.total / maxZona) * 100}%`
                            }}
                          />
                        )}
                      </div>

                    </li>
                  ))}
                </ol>

              </div>

            </section>
          )}

        </>
      )}

      <p className="nota-privacidad">
        <Icono n="escudo" size={16} />
        Cuando una zona o categoría tiene muy pocos casos,
        se muestra “pocos” en lugar del número. Los círculos
        del mapa son zonas amplias, nunca ubicaciones exactas.
      </p>

    </div>
  );
}
