import { Plus } from 'lucide-react'
import { useAppUI } from '@/context/AppUIContext'
import { usePestanas } from '@/components/navegacion'
import { Button } from '@/components/ui/button'
import { LogoIcono } from '@/components/brand/Logo'
import { NOMBRE_APP } from '@/lib/marca'
import { cn } from '@/lib/utils'

// Mismos destinos que la barra de pestañas móvil, en una navegación lateral
// fija para tablet en horizontal y ordenador (ver `lateral` en tailwind.config.js).
export default function DesktopSidebar() {
  const { openSheet } = useAppUI()
  const pestanas = usePestanas()

  return (
    <aside className="absolute inset-y-0 left-0 z-50 hidden w-56 flex-col border-r border-k-sep bg-k-surface pt-[var(--hueco-arriba)] lateral:flex">
      <div className="flex h-16 flex-none items-center gap-2.5 px-5">
        <LogoIcono className="h-9 w-9" />
        <span className="text-[15px] font-bold tracking-[-0.02em] text-k-brand-ink">{NOMBRE_APP}</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-2">
        {pestanas.map(({ path, icon: Icon, label, activa, abrir }) => (
          <button
            key={path}
            onClick={abrir}
            className={cn(
              'flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
              activa ? 'bg-k-accent-soft text-k-accent-ink' : 'text-k-text2 hover:bg-k-fill'
            )}
          >
            <Icon className="h-[19px] w-[19px]" strokeWidth={activa ? 2 : 1.7} />
            {label}
          </button>
        ))}
        <Button onClick={openSheet} className="mt-3 w-full flex-none gap-2 px-3">
          <Plus className="h-5 w-5" strokeWidth={2.4} />
          Añadir actividad
        </Button>
      </nav>
    </aside>
  )
}
