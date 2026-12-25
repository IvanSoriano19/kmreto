import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AppUIProvider } from './context/AppUIContext'
import { SesionProvider, useSesion } from './context/SesionContext'
import { useRecuperacion } from './lib/recuperacion'
import Login from './pages/Login'
import Register from './pages/Register'
import Inicio from './pages/Inicio'
import Grupos from './pages/Grupos'
import Grupo from './pages/Grupo'
import NuevoGrupo from './pages/NuevoGrupo'
import Historial from './pages/Historial'
import Perfil from './pages/Perfil'
import RestablecerContrasena from './pages/RestablecerContrasena'
import BarraSuperior from './components/BarraSuperior'
import Desplazable from './components/Desplazable'
import DesktopSidebar from './components/DesktopSidebar'
import NavBar from './components/NavBar'
import NuevaActividadSheet from './components/NuevaActividadSheet'
import Toast from './components/Toast'
import { PantallaCargando } from './components/km/Pantalla'

// Cada grupo de rutas tiene su guardián. Deciden solo con la sesión y el estado
// de recuperación, así que da igual si se llega escribiendo la URL a mano.

// Login y registro: solo sin sesión.
function RutasInvitado() {
  const session = useSesion()
  const recuperando = useRecuperacion()
  if (session) return <Navigate to={recuperando ? '/restablecer-contrasena' : '/'} replace />
  return <Outlet />
}

// Pantalla de nueva contraseña: solo con la sesión que abre el enlace del correo.
function RutaRecuperacion() {
  const session = useSesion()
  const recuperando = useRecuperacion()
  if (!session) return <Navigate to="/login" replace />
  if (!recuperando) return <Navigate to="/" replace />
  return <Outlet />
}

// La app: sesión normal. Una sesión de recuperación no entra hasta que se
// elige la nueva contraseña. La barra lateral y la hoja de nueva actividad
// viven aquí para que nunca aparezcan fuera de la app. Ocupa la ventana justa y
// solo se desliza la zona central (ver Desplazable), como en una app nativa.
function RutasPrivadas() {
  const session = useSesion()
  const recuperando = useRecuperacion()
  if (!session) return <Navigate to="/login" replace />
  if (recuperando) return <Navigate to="/restablecer-contrasena" replace />
  return (
    <div className="fixed inset-0 bg-k-bg">
      <DesktopSidebar />
      <main className="flex h-full min-w-0 flex-col pt-[env(safe-area-inset-top,0px)] md:ml-56">
        <Outlet />
      </main>
      <NuevaActividadSheet />
    </div>
  )
}

// Pantallas con la barra superior y la de pestañas de móvil.
function ConPestanas() {
  return (
    <>
      <BarraSuperior />
      <Desplazable><Outlet /></Desplazable>
      <NavBar />
    </>
  )
}

function SinBarras() {
  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <Outlet />
    </main>
  )
}

function Rutas() {
  const session = useSesion()
  if (session === undefined) return <PantallaCargando />

  return (
    <Routes>
      <Route element={<SinBarras />}>
        <Route element={<RutasInvitado />}>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<RutaRecuperacion />}>
          <Route path="/restablecer-contrasena" element={<RestablecerContrasena />} />
        </Route>
      </Route>

      <Route element={<RutasPrivadas />}>
        <Route element={<ConPestanas />}>
          <Route path="/"                   element={<Inicio />} />
          <Route path="/grupos"             element={<Grupos />} />
          <Route path="/grupos/:id"         element={<Grupo />} />
          <Route path="/historial/:userId?" element={<Historial />} />
          <Route path="/perfil"             element={<Perfil />} />
        </Route>
        <Route path="/grupos/nuevo"       element={<Desplazable><NuevoGrupo /></Desplazable>} />
        {/* Direcciones antiguas */}
        <Route path="/ranking"            element={<Navigate to="/grupos" replace />} />
        <Route path="/onboarding"         element={<Navigate to="/grupos/nuevo" replace />} />
        <Route path="/nueva-actividad"    element={<Navigate to="/" replace />} />
      </Route>

      {/* Cualquier otra URL vuelve al inicio, y desde ahí los guardianes deciden */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <SesionProvider>
      <AppUIProvider>
        <div className="flex flex-1 flex-col bg-k-bg">
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <div className="flex min-h-dvh flex-1">
              <Rutas />
            </div>
          </BrowserRouter>
          <Toast />
        </div>
      </AppUIProvider>
    </SesionProvider>
  )
}
