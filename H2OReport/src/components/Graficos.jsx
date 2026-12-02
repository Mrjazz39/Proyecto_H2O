import { mesCorto } from '../utils/formato';
import {Bar,BarChart,CartesianGrid,Cell,ResponsiveContainer,Tooltip,XAxis,YAxis,Area,AreaChart} from 'recharts';

// Barras horizontales. `valor: null` = conteo oculto por privacidad (suprimido).
export function BarrasH({ items, vacio = 'Sin datos para este periodo.' }) {
  const max = Math.max(1, ...items.map((i) => i.valor || 0));
  if (!items.length) return <p className="grafico-vacio">{vacio}</p>;
  return (
    <ul className="barras" role="list">
      {items.map((i) => (
        <li key={i.etiqueta}>
          <span className="barras__nombre">{i.etiqueta}</span>
          <span className="barras__pista" aria-hidden="true">
            {i.valor == null
              ? <span className="barras__oculta" />
              : <span className="barras__barra" style={{ width: `${Math.max(3, (i.valor / max) * 100)}%`, background: i.color }} />}
          </span>
          <span className="barras__valor">
            {i.valor == null ? <abbr title="Pocos casos: se oculta el número para proteger la privacidad">pocos</abbr> : i.valor}
          </span>
        </li>
      ))}
    </ul>
  );
}

// Columnas por mes (SVG, sin librerías).
export function Columnas({ items }) {
  if (!items.length) return <p className="grafico-vacio">Sin datos para este periodo.</p>;
  const W = 640, H = 230, base = 190, pad = 24;
  const max = Math.max(1, ...items.map((i) => i.total || 0));
  const ancho = (W - pad * 2) / items.length;
  const bw = Math.min(46, ancho * 0.62);
  return (
    <svg className="columnas" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Reportes por mes">
      <defs>
        <linearGradient id="gCol" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--cauce-claro)" />
          <stop offset="1" stopColor="var(--cauce)" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1={pad} x2={W - pad} y1={base - f * 150} y2={base - f * 150} className="columnas__guia" />
      ))}
      {items.map((it, k) => {
        const x = pad + k * ancho + (ancho - bw) / 2;
        const h = it.total == null ? 0 : Math.max(4, (it.total / max) * 150);
        return (
          <g key={it.periodo}>
            {it.total == null
              ? <rect x={x} y={base - 22} width={bw} height={22} rx="5" className="columnas__oculta" />
              : <rect x={x} y={base - h} width={bw} height={h} rx="5" fill="url(#gCol)"><title>{`${mesCorto(it.periodo)}: ${it.total}`}</title></rect>}
            <text x={x + bw / 2} y={it.total == null ? base - 28 : base - h - 7} textAnchor="middle" className="columnas__num">
              {it.total == null ? 'pocos' : it.total}
            </text>
            <text x={x + bw / 2} y={base + 22} textAnchor="middle" className="columnas__mes">{mesCorto(it.periodo)}</text>
          </g>
        );
      })}
    </svg>
  );

}




function TooltipMensual({ active, payload }) {
  if (!active || !payload || !payload.length) return null;

  const dato = payload[0].payload;

  return (
    <div className="portal-tooltip">
      <strong>{mesCorto(dato.periodo)}</strong>
      <span>
        {dato.total == null
          ? 'Pocos reportes'
          : `${dato.total} reportes`}
      </span>
    </div>
  );
}

export function LineaMensual({ items }) {
  if (!items.length) {
    return <p className="grafico-vacio">Sin datos para este periodo.</p>;
  }

  return (
    <div style={{ width: '100%', height: 250 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={items}
          margin={{ top: 15, right: 12, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient
              id="colorReportes"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#08a6ca" stopOpacity={0.30} />
              <stop offset="100%" stopColor="#08a6ca" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="#e1ebf0"
            vertical={false}
          />

          <XAxis
            dataKey="periodo"
            tickFormatter={mesCorto}
            tick={{ fill: '#718797', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            allowDecimals={false}
            tick={{ fill: '#718797', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={35}
          />

          <Tooltip
            content={<TooltipMensual />}
            cursor={{ stroke: '#078bc4', strokeDasharray: '4 4' }}
          />

          <Area
            type="monotone"
            dataKey="total"
            stroke="#078bc4"
            strokeWidth={3}
            fill="url(#colorReportes)"
            connectNulls={false}
            activeDot={{
              r: 6,
              fill: '#078bc4',
              stroke: '#ffffff',
              strokeWidth: 3
            }}
            isAnimationActive={true}
            animationDuration={900}
            animationEasing="ease-out"
          />

        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
