import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import RutaProtegida from './components/RutaProtegida';
import { esAdmin, esCiudadano, esInterno } from './context/AuthContext';
import Inicio from './pages/Inicio'
import Ingresar from './pages/Ingresar';
import Registro from './pages/Registro';
import NuevoReporte from './pages/NuevoReporte';
import MisReportes from './pages/MisReportes';
import DetalleReporte from './pages/DetalleReporte';
import PanelResumen from './pages/PanelResumen';
import PanelCola from './pages/PanelCola';
import Portal from './pages/Portal';
import Admin from './pages/Admin';
import NoEncontrado from './pages/NoEncontrado';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="portal" element={<Portal />} />
        <Route path="ingresar" element={<Ingresar />} />
        <Route path="registro" element={<Registro />} />

        <Route path="reportes/nuevo" element={<RutaProtegida permitido={esCiudadano}><NuevoReporte /></RutaProtegida>} />
        <Route path="mis-reportes" element={<RutaProtegida permitido={esCiudadano}><MisReportes /></RutaProtegida>} />
        {/* Propietario o personal: el backend decide con 403/404 */}
        <Route path="reportes/:id" element={<RutaProtegida><DetalleReporte /></RutaProtegida>} />

        <Route path="panel" element={<RutaProtegida permitido={esInterno}><PanelResumen /></RutaProtegida>} />
        <Route path="panel/cola" element={<RutaProtegida permitido={esInterno}><PanelCola /></RutaProtegida>} />
        <Route path="admin" element={<RutaProtegida permitido={esAdmin}><Admin /></RutaProtegida>} />

        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
