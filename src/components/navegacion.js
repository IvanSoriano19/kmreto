import { useLocation, useNavigate } from 'react-router-dom'
import { IconGrupos, IconHistorial, IconHome, IconPerfil } from '@/components/icons'

// Destinos de la navegación principal, compartidos por la barra de pestañas
// (móvil) y la barra lateral (escritorio).
const PESTANAS = [
  { path: '/',          icon: IconHome,      label: 'Inicio'    },
  { path: '/grupos',    icon: IconGrupos,    label: 'Grupos'    },
  { path: '/historial', icon: IconHistorial, label: 'Historial' },
  { path: '/perfil',    icon: IconPerfil,    label: 'Perfil'    },
]

export function usePestanas() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return PESTANAS.map(p => ({
    ...p,
    activa: p.path === '/' ? pathname === '/' : pathname.startsWith(p.path),
    // Tocar la pestaña en la que ya se está solo sube arriba del todo.
    abrir: () => navigate(p.path, { replace: pathname === p.path }),
  }))
}
