import { Plus } from 'lucide-react'
import { useAppUI } from '@/context/AppUIContext'
import { usePestanas } from '@/components/navegacion'
import { cn } from '@/lib/utils'

// Barra de pestañas de móvil — fondo con blur, 4 destinos y un botón + central
// que abre la hoja modal de "Añadir actividad" en vez de navegar a una pantalla.
export default function NavBar() {
  const { openSheet } = useAppUI()
  const pestanas = usePestanas()
  const mitad = pestanas.length / 2

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex items-end justify-around border-t border-k-sep bg-k-nav px-1.5 pt-2 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: 'calc(1.6rem + env(safe-area-inset-bottom, 0px))' }}
    >
      {pestanas.slice(0, mitad).map(p => <Pestana key={p.path} {...p} />)}
      <button
        onClick={openSheet}
        aria-label="Añadir actividad"
        className="-mt-6 flex flex-1 flex-col items-center gap-[3px] pb-1 text-[11px] font-semibold text-k-accent-ink"
      >
        <span className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-k-accent shadow-[0_6px_16px_rgba(15,59,46,.28)]">
          <Plus className="h-7 w-7 text-k-accent-foreground" strokeWidth={2.4} />
        </span>
        Añadir
      </button>
      {pestanas.slice(mitad).map(p => <Pestana key={p.path} {...p} />)}
    </nav>
  )
}

function Pestana({ icon: Icon, label, activa, abrir }) {
  return (
    <button
      onClick={abrir}
      className={cn(
        'flex flex-1 flex-col items-center gap-[3px] px-0.5 py-1 text-[11px] font-medium',
        activa ? 'font-semibold text-k-accent-ink' : 'text-k-text3'
      )}
    >
      <Icon className="h-[25px] w-[25px]" />
      {label}
    </button>
  )
}
