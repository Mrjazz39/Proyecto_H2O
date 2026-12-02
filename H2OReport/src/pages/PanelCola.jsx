import ListadoReportes from '../components/ListadoReportes';
import { EncabezadoPagina, Vacio } from '../components/Piezas';

export default function PanelCola() {
  return (
    <div className="pagina pagina--ancha">
      <EncabezadoPagina
        titulo="Cola de reportes"
        texto="Todos los reportes, del más reciente al más antiguo. La sugerencia de la IA es una ayuda: la decisión es tuya."
      />
      <ListadoReportes modo="interno" vacio={<Vacio titulo="No hay reportes todavía" texto="Cuando la ciudadanía envíe avisos, aparecerán aquí." />} />
    </div>
  );
}
