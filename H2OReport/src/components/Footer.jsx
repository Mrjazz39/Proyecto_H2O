import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="contenedor footer-in">
        <div>
          <Logo claro />
          <p className="footer-texto">Plataforma web inteligente para reportar problemas de agua en tu comunidad.</p>
        </div>
        <div className="footer-col">
          <b>Navegar</b>
          <Link to="/">Inicio</Link>
          <Link to="/portal">Portal público</Link>
          <Link to="/reportes/nuevo">Reportar un problema</Link>
        </div>
        <div className="footer-col">
          <b>Privacidad</b>
          <p className="footer-priv"><ShieldCheck size={16} /> El portal público solo muestra datos agregados. Nunca datos personales, archivos ni ubicaciones exactas.</p>
        </div>
      </div>
      {/* <div className="footer-base">Proyecto académico · </div> */}    
</footer>
  )
}
