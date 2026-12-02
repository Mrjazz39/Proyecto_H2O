const D = {
  gota: <path d="M12 3s6.5 6.6 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 9.6 12 3 12 3z" />,
  pin: <><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  camara: <><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alerta: <><path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17h.01" /></>,
  flecha: <path d="M5 12h14M13 6l6 6-6 6" />,
  lista: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  grafica: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  escudo: <><path d="M12 3l8 3v6c0 4.5-3.3 8-8 9-4.7-1-8-4.5-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  usuario: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
  salir: <path d="M10 4H5v16h5M15 8l5 4-5 4M20 12H9" />,
  chispas: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
  mapa: <><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  subir: <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  editar: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  gps: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  candado: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  reloj: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  direccion: <><path d="M3 11l9-7 9 7v9H3z" /><path d="M10 20v-6h4v6" /></>,
};

export default function Icono({ n, size = 20, className = '' }) {
  return (
    <svg
      className={`icono ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {D[n]}
    </svg>
  );
}
