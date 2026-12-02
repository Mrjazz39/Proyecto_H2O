const fFechaHora = new Intl.DateTimeFormat('es', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});
const fFecha = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric' });
const fMes = new Intl.DateTimeFormat('es', { month: 'short', year: '2-digit' });

export const fechaHora = (iso) => (iso ? fFechaHora.format(new Date(iso)) : '—');
export const fecha = (iso) => (iso ? fFecha.format(new Date(iso)) : '—');

export function mesCorto(periodo) {
  // periodo llega como "2026-08"
  const [y, m] = String(periodo).split('-').map(Number);
  return fMes.format(new Date(y, (m || 1) - 1, 1)).replace('.', '');
}

export function hace(iso) {
  const seg = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seg < 60) return 'hace un momento';
  if (seg < 3600) return `hace ${Math.floor(seg / 60)} min`;
  if (seg < 86400) return `hace ${Math.floor(seg / 3600)} h`;
  const d = Math.floor(seg / 86400);
  if (d < 30) return d === 1 ? 'ayer' : `hace ${d} días`;
  return fecha(iso);
}

export function bytes(n) {
  if (n == null) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export const porcentaje = (n) => (n == null ? '—' : `${Math.round(n * 100)}%`);

// Filtros de fecha: la API pide ISO 8601 con zona horaria.
export const inicioDelDiaISO = (yyyyMmDd) => (yyyyMmDd ? new Date(`${yyyyMmDd}T00:00:00`).toISOString() : '');
export const finDelDiaISO = (yyyyMmDd) => (yyyyMmDd ? new Date(`${yyyyMmDd}T23:59:59`).toISOString() : '');

export const nombreRol = (roles = []) =>
  roles.includes('admin') ? 'Administración' : roles.includes('personal') ? 'Personal' : 'Ciudadanía';
