import { usePestanas } from '@/components/navegacion'
import { LogoIcono } from '@/components/brand/Logo'
import { NOMBRE_APP } from '@/lib/marca'
import { cn } from '@/lib/utils'

// Mismos destinos que la barra de pestañas móvil, en una navegación lateral
// fija para pantallas de escritorio.
export default function DesktopSidebar() {
  const pestanas = usePestanas()

  return (
    <aside className="absolute inset-y-0 left-0 z-50 hidden w-56 flex-col border-r border-k-sep bg-k-surface pt-[var(--hueco-arriba)] md:flex">
      <div className="flex items-center gap-2.5 border-b border-k-sep px-5 py-5">
        <LogoIcono className="h-9 w-9" />
        <span className="text-[15px] font-bold tracking-[-0.02em] text-k-brand-ink">{NOMBRE_APP}</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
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
      </nav>
    </aside>
  )
}
