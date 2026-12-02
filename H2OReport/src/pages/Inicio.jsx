import { Link } from 'react-router-dom';
import {
  ArrowRight, Camera, ChartColumn, Droplets, Gauge, Info, MapPin,
  Send, ShieldCheck, Sparkles, Waves, Wrench,
} from 'lucide-react';

const PASOS = [
  { Icono: MapPin, titulo: 'Cuéntanos dónde', texto: 'Usa tu GPS, marca el punto en el mapa o escribe la dirección.' },
  { Icono: Camera, titulo: 'Adjunta evidencia', texto: 'Sube varias fotos o un video corto para que se entienda el problema.' },
  { Icono: Send, titulo: 'Revisa y envía', texto: 'Confirma la información y recibe un código para dar seguimiento.' },
];

const CATEGORIAS = [
  { Icono: Droplets, nombre: 'Fuga de agua' },
  { Icono: Wrench, nombre: 'Tubería dañada' },
  { Icono: Gauge, nombre: 'Baja presión' },
  { Icono: Waves, nombre: 'Inundación' },
  { Icono: Info, nombre: 'Otro' },
];

export default function Inicio() {
  return (
    <div className="ini">
      {/* ---------- Hero ---------- */}
      <section className="ini-hero">
        <div className="ini-hero__burbujas" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </div>

        <div className="ini-contenedor ini-hero__in">
          <div className="ini-hero__texto">
            <h1>
              Cuando el agua falla, <em>tu aviso cuenta.</em>
            </h1>

            <p>
              Reporta fugas, tuberías dañadas, baja presión o inundaciones en tu comunidad en
              menos de dos minutos. Cada reporte llega a personal autorizado para su revisión.
            </p>

            <div className="ini-hero__acciones">
              <Link to="/registro" className="ini-btn ini-btn--claro">
                Crear cuenta y reportar <ArrowRight size={18} />
              </Link>
              <Link to="/portal" className="ini-btn ini-btn--contorno">
                <ChartColumn size={18} /> Ver el portal público
              </Link>
            </div>

            <p className="ini-hero__nota">
              ¿Ya tienes cuenta? <Link to="/ingresar">Ingresa aquí</Link>
            </p>
          </div>



          <div className="hero-mascota">
            <img
              src="/images/mascota-h2oreport.png"
              alt="Mascota de H2OReport"
              className="hero-mascota__imagen"
            />

            <div className="hero-mascota__mensaje">
              <Sparkles size={16} />
              <span>¡Pequeños reportes, grandes cambios!</span>
            </div>
          </div>
          </div>
          
          <svg
            className="hero-ola"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            aria-hidden="true">
            <path d="M0 20 C240 100 480 100 720 55 C960 10 1200 0 1440 40 L1440 100 L0 100 Z" />
          </svg>
         
      </section>


      {/* ---------- Así de simple ---------- */}
      <section className="ini-contenedor ini-seccion">
        <h2 className="ini-titulo">Así de simple</h2>
        <p className="ini-sub">Tres pasos para que el problema llegue a quien puede revisarlo.</p>
        <div className="ini-pasos">
          {PASOS.map(({ Icono, titulo, texto }, n) => (
            <div className="ini-paso" key={titulo}>
              <span className="ini-paso__num">{n + 1}</span>
              <div className="ini-paso__icono"><Icono size={26} /></div>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Qué puedes reportar ---------- */}
      <section className="ini-contenedor ini-seccion">
        <h2 className="ini-titulo">¿Qué puedes reportar?</h2>
        <div className="ini-categorias">
          {CATEGORIAS.map(({ Icono, nombre }) => (
            <div className="ini-categoria" key={nombre}>
              <Icono size={26} />
              <span>{nombre}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Confianza ---------- */}
      <section className="ini-contenedor ini-seccion">
        <div className="ini-garantias">
          <div className="ini-garantia">
            <ShieldCheck size={28} />
            <div>
              <h3>Tu privacidad primero</h3>
              <p>
                El portal público solo muestra totales por zona, categoría y periodo. Jamás tu
                identidad, tus fotos ni ubicaciones exactas.
              </p>
            </div>
          </div>
          <div className="ini-garantia">
            <Sparkles size={28} />
            <div>
              <h3>La IA apoya, las personas deciden</h3>
              <p>
                El sistema sugiere una categoría y prioridad, pero siempre queda guardada la que
                tú elegiste y una persona revisa cada reporte.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}