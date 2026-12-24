import { Plus } from 'lucide-react'
import { useAppUI } from '@/context/AppUIContext'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/brand/Logo'

// Barra pegada arriba en todas las pantallas con pestañas, para que "Añadir
// actividad" se vea siempre, se deslice lo que se deslice. Va arriba y no abajo
// porque en Safari (iPad y iPhone) lo fijado abajo puede quedar tapado o
// descolocado por las barras del navegador y el teclado.
export default function BarraSuperior() {
  const { openSheet } = useAppUI()

  return (
    <header className="sticky top-0 z-30 border-b border-k-sep bg-k-bg pt-[env(safe-area-inset-top,0px)]">
      <div className="flex items-center justify-between gap-3 px-4 py-2 md:mx-auto md:max-w-2xl md:px-6">
        {/* En pantallas grandes el logo ya está en la barra lateral */}
        <Logo className="gap-2 md:invisible" simboloClassName="h-6" textoClassName="hidden text-[15px] leading-none min-[360px]:inline" />
        <Button onClick={openSheet} className="h-11 flex-none gap-1.5 px-4">
          <Plus className="h-5 w-5" strokeWidth={2.4} />
          Añadir actividad
        </Button>
      </div>
    </header>
  )
}
