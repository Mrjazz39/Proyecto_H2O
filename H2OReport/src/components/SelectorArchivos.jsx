import { useRef, useState } from 'react';
import Icono from './Icono';
import { LIMITES } from '../config';
import { bytes } from '../utils/formato';
import { duracionVideo, revisarArchivo } from '../utils/validacion';

let contador = 0;

// archivos: [{ id, file, url (vista previa), tipo: 'imagen'|'video', duracion }]
export default function SelectorArchivos({ archivos, onChange, errores = [], deshabilitado }) {
  const input = useRef(null);
  const [aviso, setAviso] = useState([]);
  const [arrastrando, setArrastrando] = useState(false);

  async function agregar(lista) {
    const nuevos = [];
    const avisos = [];
    for (const file of Array.from(lista)) {
      const err = revisarArchivo(file, archivos.length + nuevos.length);
      if (err) { avisos.push(err); continue; }
      const url = URL.createObjectURL(file);
      const tipo = file.type.startsWith('video/') ? 'video' : 'imagen';
      let duracion = null;
      if (tipo === 'video') {
        duracion = await duracionVideo(url);
        if (duracion != null && duracion > LIMITES.maxVideoSegundos) {
          URL.revokeObjectURL(url);
          avisos.push(`“${file.name}” dura ${duracion} s y el máximo es ${LIMITES.maxVideoSegundos} s.`);
          continue;
        }
      }
      nuevos.push({ id: `a${++contador}`, file, url, tipo, duracion });
    }
    setAviso(avisos);
    if (nuevos.length) onChange([...archivos, ...nuevos]);
  }

  function quitar(id) {
    const a = archivos.find((x) => x.id === id);
    if (a) URL.revokeObjectURL(a.url);
    onChange(archivos.filter((x) => x.id !== id));
    setAviso([]);
  }

  return (
    <div>
      <div
        className={`dropzone ${arrastrando ? 'dropzone--activa' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(e) => { e.preventDefault(); setArrastrando(false); if (!deshabilitado) agregar(e.dataTransfer.files); }}
      >
        <Icono n="subir" size={26} />
        <p><strong>Arrastra fotos o un video aquí</strong> o</p>
        <button type="button" className="btn btn--fantasma btn--sm" disabled={deshabilitado} onClick={() => input.current?.click()}>
          Elegir archivos
        </button>
        <small>
          Hasta {LIMITES.maxArchivos} archivos de {LIMITES.maxTamanoMB} MB. Fotos JPG, PNG o WebP. Video de máximo {LIMITES.maxVideoSegundos} segundos.
        </small>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          accept={[...LIMITES.formatosImagen, ...LIMITES.formatosVideo].join(',')}
          onChange={(e) => { agregar(e.target.files); e.target.value = ''; }}
        />
      </div>

      {[...aviso, ...errores].map((m, i) => (
        <p key={i} className="campo__error" role="alert">{m}</p>
      ))}

      {archivos.length > 0 && (
        <ul className="miniaturas">
          {archivos.map((a) => (
            <li key={a.id}>
              {a.tipo === 'imagen'
                ? <img src={a.url} alt={`Vista previa de ${a.file.name}`} />
                : <div className="miniaturas__video"><Icono n="video" size={28} /><span>{a.duracion != null ? `${a.duracion} s` : 'Video'}</span></div>}
              <span className="miniaturas__peso">{bytes(a.file.size)}</span>
              <button type="button" className="miniaturas__quitar" onClick={() => quitar(a.id)} disabled={deshabilitado} aria-label={`Quitar ${a.file.name}`}>
                <Icono n="x" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
