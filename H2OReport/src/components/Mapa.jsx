import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CENTRO_MAPA, ZOOM_MAPA } from '../config';

const OSM = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATRIB = '&copy; Colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const pin = L.divIcon({
  className: 'pin-mapa',
  html: '<span></span>',
  iconSize: [34, 42],
  iconAnchor: [17, 40],
});

function crearMapa(el, centro, zoom, interactivo = true) {
  const m = L.map(el, { zoomControl: interactivo, scrollWheelZoom: interactivo, dragging: interactivo, attributionControl: true })
    .setView(centro, zoom);
  L.tileLayer(OSM, { maxZoom: 19, attribution: ATRIB }).addTo(m);
  return m;
}

// Mapa donde la persona toca para marcar el punto (o solo muestra el punto si soloLectura).
export function MapaPunto({ valor, onChange, soloLectura = false, alto = 320 }) {
  const el = useRef(null);
  const mapa = useRef(null);
  const marca = useRef(null);
  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    const centro = valor ? [valor.lat, valor.lng] : CENTRO_MAPA;
    mapa.current = crearMapa(el.current, centro, valor ? 16 : ZOOM_MAPA, true);
    if (!soloLectura) {
      mapa.current.on('click', (e) => cb.current?.({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }));
    }
    const t = setTimeout(() => mapa.current?.invalidateSize(), 80);
    return () => { clearTimeout(t); mapa.current.remove(); mapa.current = null; marca.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    if (valor) {
      if (!marca.current) marca.current = L.marker([valor.lat, valor.lng], { icon: pin }).addTo(m);
      else marca.current.setLatLng([valor.lat, valor.lng]);
      m.setView([valor.lat, valor.lng], Math.max(m.getZoom(), 16), { animate: true });
    } else if (marca.current) {
      marca.current.remove();
      marca.current = null;
    }
  }, [valor?.lat, valor?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={el} className="mapa" style={{ height: alto }} role="application" aria-label="Mapa para marcar la ubicación" />;
}

// Mapa público: círculos amplios por zona. Nunca puntos exactos.
export function MapaZonas({ zonas, alto = 340 }) {
  const el = useRef(null);
  const mapa = useRef(null);
  const capa = useRef(null);

  useEffect(() => {
    mapa.current = crearMapa(el.current, CENTRO_MAPA, 11, true);
    capa.current = L.layerGroup().addTo(mapa.current);
    const t = setTimeout(() => mapa.current?.invalidateSize(), 80);
    return () => { clearTimeout(t); mapa.current.remove(); mapa.current = null; };
  }, []);

  useEffect(() => {
    if (!capa.current) return;
    capa.current.clearLayers();
    const max = Math.max(1, ...zonas.map((z) => z.total || 0));
    const pts = [];
    zonas.forEach((z) => {
      if (!z.centro) return;
      const ll = [z.centro.latitud, z.centro.longitud];
      pts.push(ll);
      const r = z.total == null ? 1500 : 1800 + (z.total / max) * 3400;
      L.circle(ll, {
        radius: r, color: z.total == null ? '#7b93a4' : '#06283d', weight: 1.5,
        fillColor: z.total == null ? '#b9c9d3' : '#ffc533', fillOpacity: z.total == null ? 0.35 : 0.55,
        dashArray: z.total == null ? '5 6' : null,
      }).bindTooltip(`${z.area.nombre}: ${z.total == null ? 'pocos reportes' : z.total}`, { direction: 'top' }).addTo(capa.current);
    });
    if (pts.length) mapa.current.fitBounds(L.latLngBounds(pts).pad(0.5));
  }, [zonas]);

  return <div ref={el} className="mapa" style={{ height: alto }} role="img" aria-label="Mapa de reportes por zona" />;
}
