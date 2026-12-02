import { Link } from 'react-router-dom';
import { BarrasH, Columnas } from '../components/Graficos';
import { Cargando, Cifra, EncabezadoPagina, ErrorCaja } from '../components/Piezas';
import { tableroApi } from '../services/api';
import { useCargar } from '../utils/hooks';

const COLOR_PRIO = { Baja: '#5fb3a7', Media: '#4a90c2', Alta: '#f0a02c', Urgente: '#e5484d' };

export default function PanelResumen() {
  const { datos: d, cargando, error, recargar } = useCargar(() => tableroApi.resumen(), []);

  return (
    <div className="pagina pagina--ancha">
      <EncabezadoPagina
        titulo="Resumen del panel"
        texto="Lo que ha entrado y cómo lo clasifica la IA."
        acciones={<Link to="/panel/cola" className="btn btn--primario">Abrir la cola</Link>}
      />
      {cargando && <Cargando texto="Calculando el resumen…" />}
      {error && <ErrorCaja mensaje={error} onReintentar={recargar} />}
      {d && (
        <>
          <div className="cifras">
            <Cifra valor={d.totales.total} etiqueta="reportes en total" />
            <Cifra valor={d.totales.ultimos_7_dias} etiqueta="en los últimos 7 días" />
            <Cifra valor={d.totales.prioridad_alta} etiqueta="con prioridad alta o urgente (IA)" tono="alerta" />
            <Cifra valor={d.totales.discrepancias_ia} etiqueta="donde la IA sugiere otra categoría" nota="Conviene revisarlos" />
            <Cifra valor={d.totales.analisis_pendientes} etiqueta="análisis de IA pendientes" />
          </div>

          <div className="rejilla-2">
            <section className="tarjeta">
              <h2>Reportes por mes</h2>
              <Columnas items={d.por_periodo} />
            </section>
            <section className="tarjeta">
              <h2>Por categoría</h2>
              <BarrasH items={d.por_categoria.map((c) => ({ etiqueta: c.categoria.nombre, valor: c.total }))} />
            </section>
            <section className="tarjeta">
              <h2>Prioridad sugerida por la IA</h2>
              <BarrasH items={d.por_prioridad_ia.map((p) => ({ etiqueta: p.prioridad.nombre, valor: p.total, color: COLOR_PRIO[p.prioridad.nombre] }))} />
            </section>
            <section className="tarjeta">
              <h2>Por área</h2>
              <BarrasH items={d.por_area.map((a) => ({ etiqueta: a.area.nombre, valor: a.total }))} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
