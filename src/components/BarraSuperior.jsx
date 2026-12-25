import { Plus } from 'lucide-react'
import { useAppUI } from '@/context/AppUIContext'
import { Button } from '@/components/ui/button'

// Barra fija arriba con "Añadir actividad", solo en tablet y escritorio. En
// móvil ese botón es el + de la barra de pestañas (NavBar). Mide lo mismo que la
// cabecera de DesktopSidebar (h-16) para que logo y botón queden alineados.
export default function BarraSuperior() {
  const { openSheet } = useAppUI()

  return (
    <header className="z-30 hidden flex-none bg-k-bg md:block">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-end px-6">
        <Button onClick={openSheet} className="h-11 flex-none gap-1.5 px-4">
          <Plus className="h-5 w-5" strokeWidth={2.4} />
          Añadir actividad
        </Button>
      </div>
    </header>
  )
}
